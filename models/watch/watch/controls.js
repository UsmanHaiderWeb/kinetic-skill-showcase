import * as T from 'three'; import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export const controls = ({ camera, el, zUp, wake, pause = () => false }) => {
  const o = new OrbitControls(camera, el), P = new T.Vector3().copy(camera.position), Q = new T.Vector3(); let held = false; Object.assign(o, { enableDamping: true, dampingFactor: .07, minDistance: 90, maxDistance: 1500, zoomToCursor: true });
  const hand = () => { el.style.cursor = pause() ? 'crosshair' : held ? 'grabbing' : 'grab'; }; hand(); o.addEventListener('start', () => { held = true; hand(); wake(); }); o.addEventListener('end', () => { held = false; hand(); wake(); }); o.addEventListener('change', () => wake());
  const now = { t: o.target, get d() { return camera.position.distanceTo(o.target); } }, jump = (e, t) => { o.enableDamping = false; camera.position.set(...e); o.target.set(...t); o.update(); o.enableDamping = true; camera.updateMatrixWorld(); };
  return { orbit: o, now, goal: now, held: () => held, jump, glide: jump, angle: () => { const v = new T.Vector3().subVectors(camera.position, o.target).normalize(), [e, n, u] = zUp ? [v.x, v.y, v.z] : [v.x, -v.z, v.y]; return [Math.asin(u) * 180 / Math.PI, (Math.atan2(n, e) * 180 / Math.PI + 360) % 360]; },
    step: () => { P.copy(camera.position); Q.copy(o.target); o.update(); camera.updateMatrixWorld(); return P.distanceTo(camera.position) + Q.distanceTo(o.target) > 1e-4 * now.d; } };
};
