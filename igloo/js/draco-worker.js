let ready = null;
const NAMES = ['Int8Array', 'Uint8Array', 'Uint8ClampedArray', 'Int16Array', 'Uint16Array', 'Int32Array', 'Uint32Array', 'Float32Array', 'Float64Array'];
const td = new TextDecoder();

function dtype(d, T) {
  if (T === Float32Array) return d.DT_FLOAT32;
  if (T === Int8Array) return d.DT_INT8;
  if (T === Int16Array) return d.DT_INT16;
  if (T === Int32Array) return d.DT_INT32;
  if (T === Uint8Array || T === Uint8ClampedArray) return d.DT_UINT8;
  if (T === Uint16Array) return d.DT_UINT16;
  if (T === Uint32Array) return d.DT_UINT32;
  return d.DT_FLOAT32;
}

function decode(d, dec, buf) {
  let data, info = null;
  const raw = td.decode(new Uint8Array(buf.slice(0, 5))) === 'DRACO';
  if (raw) data = new Int8Array(buf);
  else {
    const len = new Uint32Array(buf.slice(0, 4))[0];
    info = JSON.parse(td.decode(buf.slice(4, 4 + len)));
    data = new Int8Array(buf.slice(4 + len));
  }
  const type = dec.GetEncodedGeometryType(data);
  let obj, st;
  if (type === d.TRIANGULAR_MESH) { obj = new d.Mesh(); st = dec.DecodeArrayToMesh(data, data.byteLength, obj); }
  else { obj = new d.PointCloud(); st = dec.DecodeArrayToPointCloud(data, data.byteLength, obj); }
  if (!st.ok() || obj.ptr === 0) throw new Error('decode failed ' + st.error_msg());
  if (raw) {
    const q = new d.MetadataQuerier();
    const md = dec.GetMetadata(obj);
    if (q.HasEntry(md, 'info')) info = JSON.parse(q.GetStringEntry(md, 'info'));
    d.destroy(q);
  }
  const out = { index: null, attributes: [], userData: (info && info.userData) || {} };
  info.attributes.forEach((a, uid) => {
    const T = self[NAMES[a[1]]];
    const att = dec.GetAttributeByUniqueId(obj, uid);
    const comps = att.num_components();
    const n = obj.num_points() * comps;
    const bytes = n * T.BYTES_PER_ELEMENT;
    const ptr = d._malloc(bytes);
    dec.GetAttributeDataArrayForAllPoints(obj, att, dtype(d, T), bytes, ptr);
    const arr = new T(d.HEAPF32.buffer, ptr, n).slice();
    d._free(ptr);
    out.attributes.push({ name: a[0], array: arr, itemSize: comps });
  });
  if (type === d.TRIANGULAR_MESH) {
    const n = obj.num_faces() * 3, bytes = n * 4, ptr = d._malloc(bytes);
    dec.GetTrianglesUInt32Array(obj, bytes, ptr);
    out.index = new Uint32Array(d.HEAPF32.buffer, ptr, n).slice();
    d._free(ptr);
  }
  d.destroy(obj);
  return out;
}

onmessage = e => {
  const m = e.data;
  if (m.init) {
    ready = (async () => {
      importScripts(m.init + 'draco_wasm_wrapper.js');
      const wasm = await fetch(m.init + 'draco_decoder.wasm').then(r => r.arrayBuffer());
      return new Promise(res => { DracoDecoderModule({ wasmBinary: wasm, onModuleLoaded: mod => res(mod) }); });
    })();
    return;
  }
  ready.then(d => {
    const dec = new d.Decoder();
    try {
      const g = decode(d, dec, m.buffer);
      const tr = g.attributes.map(a => a.array.buffer);
      if (g.index) tr.push(g.index.buffer);
      postMessage({ id: m.id, geometry: g }, tr);
    } catch (err) { postMessage({ id: m.id, error: String(err) }); }
    finally { d.destroy(dec); }
  });
};
