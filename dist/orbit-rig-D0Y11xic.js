import { p as e, V as m, ae as u, M as n } from "./three-stage-B-6jpz4Z.js";
import { F as r } from "./index-CkQ5Jub8.js";
function d(h) {
  const t = h?.split(",").map((a) => a.trim());
  if (!t || t.length !== 3 || t.some((a) => a === "")) return;
  const [i, s, o] = t.map(Number);
  if ([i, s, o].every(Number.isFinite)) return new e(i, s, o);
}
class g {
  constructor(t, i) {
    this.camera = t, this.gestures = i, this.homePosition = t.position.clone(), this.unsubscribe = i.subscribe((s) => this.onGesture(s));
  }
  camera;
  gestures;
  focus = new e();
  homePosition;
  homeTarget = new e();
  rotation = new m();
  pan = new e();
  offset = new e();
  spherical = new u();
  unsubscribe;
  get target() {
    return this.focus;
  }
  setHome(t, i) {
    this.homePosition.copy(t), this.homeTarget.copy(i), this.reset();
  }
  reset() {
    this.rotation.set(0, 0), this.pan.set(0, 0, 0), this.target.copy(this.homeTarget), this.camera.position.copy(this.homePosition), this.camera.lookAt(this.target), this.camera.updateMatrixWorld();
  }
  /** Advance pending drag movement. dt is the elapsed time in seconds. */
  update(t) {
    if (t <= 0 || this.rotation.lengthSq() + this.pan.lengthSq() === 0) return;
    const i = r.dampingFactor ** (t * r.dampingReferenceHz), s = 1 - i;
    this.offset.subVectors(this.camera.position, this.target), this.rotation.lengthSq() > 0 && this.offset.lengthSq() > 0 && (this.spherical.setFromVector3(this.offset), this.spherical.theta += this.rotation.x * s, this.spherical.phi += this.rotation.y * s, this.spherical.makeSafe(), this.offset.setFromSpherical(this.spherical)), this.target.addScaledVector(this.pan, s), this.camera.position.copy(this.target).add(this.offset), this.camera.lookAt(this.target), this.rotation.multiplyScalar(i), this.pan.multiplyScalar(i), this.rotation.lengthSq() < Number.EPSILON ** 2 && this.rotation.set(0, 0), this.pan.lengthSq() < Number.EPSILON ** 2 && this.pan.set(0, 0, 0);
  }
  dispose() {
    this.unsubscribe(), this.rotation.set(0, 0), this.pan.set(0, 0, 0);
  }
  onGesture(t) {
    if (t.kind === "reset")
      this.reset();
    else if (t.kind === "zoom")
      this.zoom(t.factor);
    else if (t.kind === "rotate" || t.kind === "pan") {
      const i = this.gestures.viewportHeight;
      if (i <= 0) return;
      if (t.kind === "rotate") {
        const s = 2 * Math.PI * r.rotateSpeed / i;
        this.rotation.x -= t.dx * s, this.rotation.y -= t.dy * s;
      } else
        this.queuePan(t.dx, t.dy, i);
    }
  }
  zoom(t) {
    if (!Number.isFinite(t) || t <= 0 || t === 1) return;
    this.offset.subVectors(this.camera.position, this.target);
    const i = this.offset.length();
    if (i === 0) return;
    const s = n.clamp(i / t, this.camera.near, this.camera.far);
    this.camera.position.copy(this.target).addScaledVector(this.offset, s / i);
  }
  queuePan(t, i, s) {
    const o = this.camera.position.distanceTo(this.target), a = n.degToRad(this.camera.getEffectiveFOV() / 2), c = 2 * o * Math.tan(a) * r.panSpeed / s, p = new e(-t, i, 0).applyQuaternion(this.camera.quaternion);
    this.pan.addScaledVector(p, c);
  }
}
export {
  g as O,
  d as p
};
