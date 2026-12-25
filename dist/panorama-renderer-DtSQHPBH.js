import { V as w, M as n, T as b, a as D, S, b as y, c as v, d as I, B as M } from "./three-stage-B-6jpz4Z.js";
import { F as c, G as P, l as R } from "./index-CkQ5Jub8.js";
const u = { yawDeg: -90, pitchDeg: 0, fovDeg: 80 }, l = n.degToRad(c.panoramaMaxPitchDeg);
function f(r) {
  r.position.set(0, 0, 0), r.rotation.set(
    n.degToRad(u.pitchDeg),
    -n.degToRad(u.yawDeg),
    0,
    "YXZ"
  ), r.fov = u.fovDeg, r.updateProjectionMatrix(), r.updateMatrixWorld();
}
class x {
  constructor(e, t) {
    this.camera = e, this.gestures = t, this.reset(), this.unsubscribe = t.subscribe((a) => this.onGesture(a));
  }
  camera;
  gestures;
  rotation = new w();
  unsubscribe;
  get yawDeg() {
    return -n.radToDeg(this.camera.rotation.y);
  }
  get pitchDeg() {
    return n.radToDeg(this.camera.rotation.x);
  }
  get fovDeg() {
    return this.camera.fov;
  }
  reset() {
    this.rotation.set(0, 0), f(this.camera);
  }
  /** Advance pending drag rotation. dt is the elapsed time in seconds. */
  update(e) {
    if (e <= 0 || this.rotation.lengthSq() === 0) return;
    const t = c.dampingFactor ** (e * c.dampingReferenceHz), a = 1 - t, { x: o, y: i } = this.camera.rotation;
    this.camera.rotation.set(
      n.clamp(o + this.rotation.y * a, -l, l),
      i + this.rotation.x * a,
      0
    ), this.rotation.multiplyScalar(t), this.rotation.lengthSq() < Number.EPSILON ** 2 && this.rotation.set(0, 0);
  }
  dispose() {
    this.unsubscribe(), this.rotation.set(0, 0);
  }
  onGesture(e) {
    if (e.kind === "reset")
      this.reset();
    else if (e.kind === "zoom") {
      const { factor: t } = e;
      if (!Number.isFinite(t) || t <= 0 || t === 1) return;
      this.camera.fov = n.clamp(this.fovDeg / t, c.panoramaMinFovDeg, c.panoramaMaxFovDeg), this.camera.updateProjectionMatrix();
    } else if (e.kind === "rotate") {
      const t = this.gestures.viewportHeight;
      if (t <= 0) return;
      const a = 2 * Math.PI * c.rotateSpeed / t;
      this.rotation.x += e.dx * a;
      const o = this.camera.rotation.x, i = o + this.rotation.y + e.dy * a;
      this.rotation.y = n.clamp(i, -l, l) - o;
    }
  }
}
async function L(r, e, t, a) {
  if (t.throwIfAborted(), !e.url) throw new Error("No panorama URL provided");
  const o = a ?? await R(r.renderer.domElement.ownerDocument, e.url, t, "panorama");
  t.throwIfAborted();
  const i = new D(o);
  i.colorSpace = S, i.needsUpdate = !0;
  const s = new y(
    new v(500, 64, 32),
    new I({ map: i, side: M, toneMapped: !1 })
  );
  s.scale.x = -1, f(r.camera), r.scene.add(s);
}
class T {
  rig;
  cleanup;
  loadState = "Idle";
  async mount(e, t, a) {
    this.unmount(), a.signal.throwIfAborted();
    const o = new AbortController(), { signal: i } = o;
    let s, g, m;
    const h = () => {
      this.cleanup === h && (this.cleanup = void 0, a.signal.removeEventListener("abort", h), o.abort(a.signal.reason), m?.dispose(), g?.dispose(), this.rig = void 0, this.loadState = "Idle", s?.dispose());
    };
    this.cleanup = h, a.signal.addEventListener("abort", h, { once: !0 });
    try {
      this.loadState = "Loading", s = new b(e), a.requestDebugRefresh(), await L(s, t, i), i.throwIfAborted(), g = new P(e, (p) => {
        p.kind === "start" && a.reportInteraction();
      });
      const d = new x(s.camera, g);
      m = this.rig = d, s.onFrame((p) => d.update(p)), this.loadState = "Ready", a.requestDebugRefresh();
    } catch (d) {
      throw this.cleanup === h && (h(), this.loadState = "Error", a.requestDebugRefresh()), d;
    }
  }
  unmount() {
    this.cleanup?.();
  }
  resetView() {
    this.rig?.reset();
  }
  debugEntries() {
    const e = [];
    if (this.rig || this.loadState === "Loading") {
      const { yawDeg: t, pitchDeg: a, fovDeg: o } = this.rig ?? u;
      e.push(
        { label: "Camera Orientation", value: [t, a].join(",") },
        { label: "Field of View", value: String(o) }
      );
    }
    return [...e, { label: "Load State", value: this.loadState }];
  }
}
export {
  T as PanoramaRenderer,
  L as preparePanoramaScene
};
