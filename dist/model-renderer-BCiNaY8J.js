import { L as te, e as ne, F as se, f as ae, R as ie, C as U, g as V, S as C, h as G, V as q, D as ce, i as le, G as ue, j as N, k, l as P, m as W, P as O, n as $, o as z, b as R, p as y, T as he, q as re, r as de, M as fe, a as B, s as H, t as pe, u as me, v as ge, A as be } from "./three-stage-B-6jpz4Z.js";
import { G as we, f as oe, T as xe, a as ye } from "./index-CkQ5Jub8.js";
import { O as ve, p as J } from "./orbit-rig-D0Y11xic.js";
class Me extends te {
  constructor(t) {
    super(t);
  }
  /**
   * Starts loading from the given URL and passes the loaded MTL asset
   * to the `onLoad()` callback.
   *
   * @param {string} url - The path/URL of the file to be loaded. This can also be a data URI.
   * @param {function(MaterialCreator)} onLoad - Executed when the loading process has been finished.
   * @param {onProgressCallback} onProgress - Executed while the loading is in progress.
   * @param {onErrorCallback} onError - Executed when errors occur.
   */
  load(t, e, r, s) {
    const o = this, i = this.path === "" ? ne.extractUrlBase(t) : this.path, c = new se(this.manager);
    c.setPath(this.path), c.setRequestHeader(this.requestHeader), c.setWithCredentials(this.withCredentials), c.load(t, function(a) {
      try {
        e(o.parse(a, i));
      } catch (n) {
        s ? s(n) : console.error(n), o.manager.itemError(t);
      }
    }, r, s);
  }
  /**
   * Sets the material options.
   *
   * @param {MTLLoader~MaterialOptions} value - The material options.
   * @return {MTLLoader} A reference to this loader.
   */
  setMaterialOptions(t) {
    return this.materialOptions = t, this;
  }
  /**
   * Parses the given MTL data and returns the resulting material creator.
   *
   * @param {string} text - The raw MTL data as a string.
   * @param {string} path - The URL base path.
   * @return {MaterialCreator} The material creator.
   */
  parse(t, e) {
    const r = t.split(`
`);
    let s = {};
    const o = /\s+/, i = {};
    for (let a = 0; a < r.length; a++) {
      let n = r[a];
      if (n = n.trim(), n.length === 0 || n.charAt(0) === "#")
        continue;
      const u = n.indexOf(" ");
      let l = u >= 0 ? n.substring(0, u) : n;
      l = l.toLowerCase();
      let d = u >= 0 ? n.substring(u + 1) : "";
      if (d = d.trim(), l === "newmtl")
        s = { name: d }, i[d] = s;
      else if (l === "ka" || l === "kd" || l === "ks" || l === "ke") {
        const f = d.split(o, 3);
        s[l] = [parseFloat(f[0]), parseFloat(f[1]), parseFloat(f[2])];
      } else
        s[l] = d;
    }
    const c = new je(this.resourcePath || e, this.materialOptions);
    return c.setCrossOrigin(this.crossOrigin), c.setManager(this.manager), c.setMaterials(i), c;
  }
}
class je {
  constructor(t = "", e = {}) {
    this.baseUrl = t, this.options = e, this.materialsInfo = {}, this.materials = {}, this.materialsArray = [], this.nameLookup = {}, this.crossOrigin = "anonymous", this.side = this.options.side !== void 0 ? this.options.side : ae, this.wrap = this.options.wrap !== void 0 ? this.options.wrap : ie;
  }
  setCrossOrigin(t) {
    return this.crossOrigin = t, this;
  }
  setManager(t) {
    this.manager = t;
  }
  setMaterials(t) {
    this.materialsInfo = this.convert(t), this.materials = {}, this.materialsArray = [], this.nameLookup = {};
  }
  convert(t) {
    if (!this.options) return t;
    const e = {};
    for (const r in t) {
      const s = t[r], o = {};
      e[r] = o;
      for (const i in s) {
        let c = !0, a = s[i];
        const n = i.toLowerCase();
        switch (n) {
          case "kd":
          case "ka":
          case "ks":
            this.options && this.options.normalizeRGB && (a = [a[0] / 255, a[1] / 255, a[2] / 255]), this.options && this.options.ignoreZeroRGBs && a[0] === 0 && a[1] === 0 && a[2] === 0 && (c = !1);
            break;
        }
        c && (o[n] = a);
      }
    }
    return e;
  }
  preload() {
    for (const t in this.materialsInfo)
      this.create(t);
  }
  getIndex(t) {
    return this.nameLookup[t];
  }
  getAsArray() {
    let t = 0;
    for (const e in this.materialsInfo)
      this.materialsArray[t] = this.create(e), this.nameLookup[e] = t, t++;
    return this.materialsArray;
  }
  create(t) {
    return this.materials[t] === void 0 && this.createMaterial_(t), this.materials[t];
  }
  createMaterial_(t) {
    const e = this, r = this.materialsInfo[t], s = {
      name: t,
      side: this.side
    };
    function o(c, a) {
      return typeof a != "string" || a === "" ? "" : /^https?:\/\//i.test(a) ? a : c + a;
    }
    function i(c, a) {
      if (s[c]) return;
      const n = e.getTextureParams(a, s), u = e.loadTexture(o(e.baseUrl, n.url));
      u.repeat.copy(n.scale), u.offset.copy(n.offset), u.wrapS = e.wrap, u.wrapT = e.wrap, (c === "map" || c === "emissiveMap") && (u.colorSpace = C), s[c] = u;
    }
    for (const c in r) {
      const a = r[c];
      let n;
      if (a !== "")
        switch (c.toLowerCase()) {
          // Ns is material specular exponent
          case "kd":
            s.color = U.colorSpaceToWorking(new V().fromArray(a), C);
            break;
          case "ks":
            s.specular = U.colorSpaceToWorking(new V().fromArray(a), C);
            break;
          case "ke":
            s.emissive = U.colorSpaceToWorking(new V().fromArray(a), C);
            break;
          case "map_kd":
            i("map", a);
            break;
          case "map_ks":
            i("specularMap", a);
            break;
          case "map_ke":
            i("emissiveMap", a);
            break;
          case "norm":
            i("normalMap", a);
            break;
          case "map_bump":
          case "bump":
            i("bumpMap", a);
            break;
          case "disp":
            i("displacementMap", a);
            break;
          case "map_d":
            i("alphaMap", a), s.transparent = !0;
            break;
          case "ns":
            s.shininess = parseFloat(a);
            break;
          case "d":
            n = parseFloat(a), n < 1 && (s.opacity = n, s.transparent = !0);
            break;
          case "tr":
            n = parseFloat(a), this.options && this.options.invertTrProperty && (n = 1 - n), n > 0 && (s.opacity = 1 - n, s.transparent = !0);
            break;
        }
    }
    return this.materials[t] = new G(s), this.materials[t];
  }
  getTextureParams(t, e) {
    const r = {
      scale: new q(1, 1),
      offset: new q(0, 0)
    }, s = t.split(/\s+/);
    let o;
    return o = s.indexOf("-bm"), o >= 0 && (e.bumpScale = parseFloat(s[o + 1]), s.splice(o, 2)), o = s.indexOf("-mm"), o >= 0 && (e.displacementBias = parseFloat(s[o + 1]), e.displacementScale = parseFloat(s[o + 2]), s.splice(o, 3)), o = s.indexOf("-s"), o >= 0 && (r.scale.set(parseFloat(s[o + 1]), parseFloat(s[o + 2])), s.splice(o, 4)), o = s.indexOf("-o"), o >= 0 && (r.offset.set(parseFloat(s[o + 1]), parseFloat(s[o + 2])), s.splice(o, 4)), r.url = s.join(" ").trim(), r;
  }
  loadTexture(t, e, r, s, o) {
    const i = this.manager !== void 0 ? this.manager : ce;
    let c = i.getHandler(t);
    c === null && (c = new le(i)), c.setCrossOrigin && c.setCrossOrigin(this.crossOrigin);
    const a = c.load(t, r, s, o);
    return e !== void 0 && (a.mapping = e), a;
  }
}
const Le = /^[og]\s*(.+)?/, Te = /^mtllib /, Fe = /^usemtl /, Ae = /^usemap /, X = /\s+/, Z = new y(), E = new y(), K = new y(), Q = new y(), M = new y(), S = new V();
function Ie() {
  const h = {
    objects: [],
    object: {},
    vertices: [],
    normals: [],
    colors: [],
    uvs: [],
    materials: {},
    materialLibraries: [],
    startObject: function(t, e) {
      if (this.object && this.object.fromDeclaration === !1) {
        this.object.name = t, this.object.fromDeclaration = e !== !1;
        return;
      }
      const r = this.object && typeof this.object.currentMaterial == "function" ? this.object.currentMaterial() : void 0;
      if (this.object && typeof this.object._finalize == "function" && this.object._finalize(!0), this.object = {
        name: t || "",
        fromDeclaration: e !== !1,
        geometry: {
          vertices: [],
          normals: [],
          colors: [],
          uvs: [],
          hasUVIndices: !1
        },
        materials: [],
        smooth: !0,
        startMaterial: function(s, o) {
          const i = this._finalize(!1);
          i && (i.inherited || i.groupCount <= 0) && this.materials.splice(i.index, 1);
          const c = {
            index: this.materials.length,
            name: s || "",
            mtllib: Array.isArray(o) && o.length > 0 ? o[o.length - 1] : "",
            smooth: i !== void 0 ? i.smooth : this.smooth,
            groupStart: i !== void 0 ? i.groupEnd : 0,
            groupEnd: -1,
            groupCount: -1,
            inherited: !1,
            clone: function(a) {
              const n = {
                index: typeof a == "number" ? a : this.index,
                name: this.name,
                mtllib: this.mtllib,
                smooth: this.smooth,
                groupStart: 0,
                groupEnd: -1,
                groupCount: -1,
                inherited: !1
              };
              return n.clone = this.clone.bind(n), n;
            }
          };
          return this.materials.push(c), c;
        },
        currentMaterial: function() {
          if (this.materials.length > 0)
            return this.materials[this.materials.length - 1];
        },
        _finalize: function(s) {
          const o = this.currentMaterial();
          if (o && o.groupEnd === -1 && (o.groupEnd = this.geometry.vertices.length / 3, o.groupCount = o.groupEnd - o.groupStart, o.inherited = !1), s && this.materials.length > 1)
            for (let i = this.materials.length - 1; i >= 0; i--)
              this.materials[i].groupCount <= 0 && this.materials.splice(i, 1);
          return s && this.materials.length === 0 && this.materials.push({
            name: "",
            smooth: this.smooth
          }), o;
        }
      }, r && r.name && typeof r.clone == "function") {
        const s = r.clone(0);
        s.inherited = !0, this.object.materials.push(s);
      }
      this.objects.push(this.object);
    },
    finalize: function() {
      this.object && typeof this.object._finalize == "function" && this.object._finalize(!0);
    },
    parseVertexIndex: function(t, e) {
      const r = parseInt(t, 10);
      return (r >= 0 ? r - 1 : r + e / 3) * 3;
    },
    parseNormalIndex: function(t, e) {
      const r = parseInt(t, 10);
      return (r >= 0 ? r - 1 : r + e / 3) * 3;
    },
    parseUVIndex: function(t, e) {
      const r = parseInt(t, 10);
      return (r >= 0 ? r - 1 : r + e / 2) * 2;
    },
    addVertex: function(t, e, r) {
      const s = this.vertices, o = this.object.geometry.vertices;
      o.push(s[t + 0], s[t + 1], s[t + 2]), o.push(s[e + 0], s[e + 1], s[e + 2]), o.push(s[r + 0], s[r + 1], s[r + 2]);
    },
    addVertexPoint: function(t) {
      const e = this.vertices;
      this.object.geometry.vertices.push(e[t + 0], e[t + 1], e[t + 2]);
    },
    addVertexLine: function(t) {
      const e = this.vertices;
      this.object.geometry.vertices.push(e[t + 0], e[t + 1], e[t + 2]);
    },
    addNormal: function(t, e, r) {
      const s = this.normals, o = this.object.geometry.normals;
      o.push(s[t + 0], s[t + 1], s[t + 2]), o.push(s[e + 0], s[e + 1], s[e + 2]), o.push(s[r + 0], s[r + 1], s[r + 2]);
    },
    addFaceNormal: function(t, e, r) {
      const s = this.vertices, o = this.object.geometry.normals;
      Z.fromArray(s, t), E.fromArray(s, e), K.fromArray(s, r), M.subVectors(K, E), Q.subVectors(Z, E), M.cross(Q), M.normalize(), o.push(M.x, M.y, M.z), o.push(M.x, M.y, M.z), o.push(M.x, M.y, M.z);
    },
    addColor: function(t, e, r) {
      const s = this.colors, o = this.object.geometry.colors;
      s[t] !== void 0 && o.push(s[t + 0], s[t + 1], s[t + 2]), s[e] !== void 0 && o.push(s[e + 0], s[e + 1], s[e + 2]), s[r] !== void 0 && o.push(s[r + 0], s[r + 1], s[r + 2]);
    },
    addUV: function(t, e, r) {
      const s = this.uvs, o = this.object.geometry.uvs;
      o.push(s[t + 0], s[t + 1]), o.push(s[e + 0], s[e + 1]), o.push(s[r + 0], s[r + 1]);
    },
    addDefaultUV: function() {
      const t = this.object.geometry.uvs;
      t.push(0, 0), t.push(0, 0), t.push(0, 0);
    },
    addUVLine: function(t) {
      const e = this.uvs;
      this.object.geometry.uvs.push(e[t + 0], e[t + 1]);
    },
    addFace: function(t, e, r, s, o, i, c, a, n) {
      const u = this.vertices.length;
      let l = this.parseVertexIndex(t, u), d = this.parseVertexIndex(e, u), f = this.parseVertexIndex(r, u);
      if (this.addVertex(l, d, f), this.addColor(l, d, f), c !== void 0 && c !== "") {
        const p = this.normals.length;
        l = this.parseNormalIndex(c, p), d = this.parseNormalIndex(a, p), f = this.parseNormalIndex(n, p), this.addNormal(l, d, f);
      } else
        this.addFaceNormal(l, d, f);
      if (s !== void 0 && s !== "") {
        const p = this.uvs.length;
        l = this.parseUVIndex(s, p), d = this.parseUVIndex(o, p), f = this.parseUVIndex(i, p), this.addUV(l, d, f), this.object.geometry.hasUVIndices = !0;
      } else
        this.addDefaultUV();
    },
    addPointGeometry: function(t) {
      this.object.geometry.type = "Points";
      const e = this.vertices.length;
      for (let r = 0, s = t.length; r < s; r++) {
        const o = this.parseVertexIndex(t[r], e);
        this.addVertexPoint(o), this.addColor(o);
      }
    },
    addLineGeometry: function(t, e) {
      this.object.geometry.type = "Line";
      const r = this.vertices.length, s = this.uvs.length;
      for (let o = 0, i = t.length; o < i; o++)
        this.addVertexLine(this.parseVertexIndex(t[o], r));
      for (let o = 0, i = e.length; o < i; o++)
        this.addUVLine(this.parseUVIndex(e[o], s));
    }
  };
  return h.startObject("", !1), h;
}
class ke extends te {
  /**
   * Constructs a new OBJ loader.
   *
   * @param {LoadingManager} [manager] - The loading manager.
   */
  constructor(t) {
    super(t), this.materials = null;
  }
  /**
   * Starts loading from the given URL and passes the loaded OBJ asset
   * to the `onLoad()` callback.
   *
   * @param {string} url - The path/URL of the file to be loaded. This can also be a data URI.
   * @param {function(Group)} onLoad - Executed when the loading process has been finished.
   * @param {onProgressCallback} onProgress - Executed while the loading is in progress.
   * @param {onErrorCallback} onError - Executed when errors occur.
   */
  load(t, e, r, s) {
    const o = this, i = new se(this.manager);
    i.setPath(this.path), i.setRequestHeader(this.requestHeader), i.setWithCredentials(this.withCredentials), i.load(t, function(c) {
      try {
        e(o.parse(c));
      } catch (a) {
        s ? s(a) : console.error(a), o.manager.itemError(t);
      }
    }, r, s);
  }
  /**
   * Sets the material creator for this OBJ. This object is loaded via {@link MTLLoader}.
   *
   * @param {MaterialCreator} materials - An object that creates the materials for this OBJ.
   * @return {OBJLoader} A reference to this loader.
   */
  setMaterials(t) {
    return this.materials = t, this;
  }
  /**
   * Parses the given OBJ data and returns the resulting group.
   *
   * @param {string} text - The raw OBJ data as a string.
   * @return {Group} The parsed OBJ.
   */
  parse(t) {
    const e = new Ie();
    t.indexOf(`\r
`) !== -1 && (t = t.replace(/\r\n/g, `
`)), t.indexOf(`\\
`) !== -1 && (t = t.replace(/\\\n/g, ""));
    const r = t.split(`
`);
    let s = [];
    for (let c = 0, a = r.length; c < a; c++) {
      const n = r[c].trimStart();
      if (n.length === 0) continue;
      const u = n.charAt(0);
      if (u !== "#")
        if (u === "v") {
          const l = n.split(X);
          switch (l[0]) {
            case "v":
              e.vertices.push(
                parseFloat(l[1]),
                parseFloat(l[2]),
                parseFloat(l[3])
              ), l.length >= 7 ? (S.setRGB(
                parseFloat(l[4]),
                parseFloat(l[5]),
                parseFloat(l[6]),
                C
              ), e.colors.push(S.r, S.g, S.b)) : e.colors.push(void 0, void 0, void 0);
              break;
            case "vn":
              e.normals.push(
                parseFloat(l[1]),
                parseFloat(l[2]),
                parseFloat(l[3])
              );
              break;
            case "vt":
              e.uvs.push(
                parseFloat(l[1]),
                parseFloat(l[2])
              );
              break;
          }
        } else if (u === "f") {
          const d = n.slice(1).trim().split(X), f = [];
          for (let g = 0, b = d.length; g < b; g++) {
            const m = d[g];
            if (m.length > 0) {
              const x = m.split("/");
              f.push(x);
            }
          }
          const p = f[0];
          for (let g = 1, b = f.length - 1; g < b; g++) {
            const m = f[g], x = f[g + 1];
            e.addFace(
              p[0],
              m[0],
              x[0],
              p[1],
              m[1],
              x[1],
              p[2],
              m[2],
              x[2]
            );
          }
        } else if (u === "l") {
          const l = n.substring(1).trim().split(" ");
          let d = [];
          const f = [];
          if (n.indexOf("/") === -1)
            d = l;
          else
            for (let p = 0, g = l.length; p < g; p++) {
              const b = l[p].split("/");
              b[0] !== "" && d.push(b[0]), b[1] !== "" && f.push(b[1]);
            }
          e.addLineGeometry(d, f);
        } else if (u === "p") {
          const d = n.slice(1).trim().split(" ");
          e.addPointGeometry(d);
        } else if ((s = Le.exec(n)) !== null) {
          const l = (" " + s[0].slice(1).trim()).slice(1);
          e.startObject(l);
        } else if (Fe.test(n))
          e.object.startMaterial(n.substring(7).trim(), e.materialLibraries);
        else if (Te.test(n))
          e.materialLibraries.push(n.substring(7).trim());
        else if (Ae.test(n))
          console.warn('THREE.OBJLoader: Rendering identifier "usemap" not supported. Textures must be defined in MTL files.');
        else if (u === "s") {
          if (s = n.split(" "), s.length > 1) {
            const d = s[1].trim().toLowerCase();
            e.object.smooth = d !== "0" && d !== "off";
          } else
            e.object.smooth = !0;
          const l = e.object.currentMaterial();
          l && (l.smooth = e.object.smooth);
        } else {
          if (n === "\0") continue;
          console.warn('THREE.OBJLoader: Unexpected line: "' + n + '"');
        }
    }
    e.finalize();
    const o = new ue();
    if (o.materialLibraries = [].concat(e.materialLibraries), !(e.objects.length === 1 && e.objects[0].geometry.vertices.length === 0) === !0)
      for (let c = 0, a = e.objects.length; c < a; c++) {
        const n = e.objects[c], u = n.geometry, l = n.materials, d = u.type === "Line", f = u.type === "Points";
        let p = !1;
        if (u.vertices.length === 0) continue;
        const g = new N();
        g.setAttribute("position", new k(u.vertices, 3)), u.normals.length > 0 && g.setAttribute("normal", new k(u.normals, 3)), u.colors.length > 0 && (p = !0, g.setAttribute("color", new k(u.colors, 3))), u.hasUVIndices === !0 && g.setAttribute("uv", new k(u.uvs, 2));
        const b = [];
        for (let x = 0, j = l.length; x < j; x++) {
          const L = l[x], A = L.name + "_" + L.smooth + "_" + p;
          let w = e.materials[A];
          if (this.materials !== null) {
            if (w = this.materials.create(L.name), d && w && !(w instanceof P)) {
              const T = new P();
              W.prototype.copy.call(T, w), T.color.copy(w.color), w = T;
            } else if (f && w && !(w instanceof O)) {
              const T = new O({ size: 10, sizeAttenuation: !1 });
              W.prototype.copy.call(T, w), T.color.copy(w.color), T.map = w.map, w = T;
            }
          }
          w === void 0 && (d ? w = new P() : f ? w = new O({ size: 1, sizeAttenuation: !1 }) : w = new G(), w.name = L.name, w.flatShading = !L.smooth, w.vertexColors = p, e.materials[A] = w), b.push(w);
        }
        let m;
        if (b.length > 1) {
          for (let x = 0, j = l.length; x < j; x++) {
            const L = l[x];
            g.addGroup(L.groupStart, L.groupCount, x);
          }
          d ? m = new $(g, b) : f ? m = new z(g, b) : m = new R(g, b);
        } else
          d ? m = new $(g, b[0]) : f ? m = new z(g, b[0]) : m = new R(g, b[0]);
        m.name = n.name, o.add(m);
      }
    else if (e.vertices.length > 0) {
      const c = new O({ size: 1, sizeAttenuation: !1 }), a = new N();
      a.setAttribute("position", new k(e.vertices, 3)), e.colors.length > 0 && e.colors[0] !== void 0 && (a.setAttribute("color", new k(e.colors, 3)), c.vertexColors = !0);
      const n = new z(a, c);
      o.add(n);
    }
    return o;
  }
}
const Ce = /* @__PURE__ */ new Set([
  "fbx",
  "stl",
  "ply",
  "dae",
  "usdz",
  "usd",
  "usda",
  "usdc",
  "3ds",
  "3mf",
  "blend",
  "step",
  "stp",
  "iges",
  "igs",
  "x3d",
  "wrl",
  "vrml",
  "off",
  "abc",
  "splat",
  "spz",
  "ksplat"
]);
function Oe(h, t) {
  let e;
  try {
    const o = new URL(h, t);
    if (o.protocol === "data:" || o.protocol === "blob:") return "";
    e = o.pathname;
  } catch {
    e = h.replace(/[?#].*$/s, "");
  }
  const r = e.slice(e.lastIndexOf("/") + 1), s = r.lastIndexOf(".");
  if (s < 0) return "";
  try {
    return decodeURIComponent(r.slice(s + 1)).toLowerCase();
  } catch {
    return r.slice(s + 1).toLowerCase();
  }
}
function Se(h, t) {
  const e = Oe(h, t);
  if (e === "glb" || e === "gltf") return "gltf";
  if (e === "obj") return "obj";
  if (Ce.has(e))
    throw new Error(`Unsupported 3D model format: .${e} (supported: .glb, .gltf, .obj)`);
}
function Ve(h, t) {
  if (/gltf/i.test(t)) return "gltf";
  const e = new Uint8Array(h, 0, Math.min(h.byteLength, 64));
  if (e[0] === 103 && e[1] === 108 && e[2] === 84 && e[3] === 70) return "gltf";
  let r = e[0] === 239 && e[1] === 187 && e[2] === 191 ? 3 : 0;
  for (; r < e.length && (e[r] === 32 || e[r] === 9 || e[r] === 10 || e[r] === 13); ) r++;
  return e[r] === 123 ? "gltf" : "obj";
}
const D = new y(3, 3, 3);
function _e(h, t) {
  const e = new re().setFromObject(t), r = e.getCenter(new y());
  if (e.isEmpty()) return { position: D.clone(), target: r };
  const s = D.clone().normalize(), o = new de().lookAt(s, new y(), h.up), i = new y().setFromMatrixColumn(o, 0), c = new y().setFromMatrixColumn(o, 1), a = Math.tan(fe.degToRad(h.getEffectiveFOV() / 2)), n = a * h.aspect, { min: u, max: l } = e, d = new y();
  let f = h.near;
  for (const p of [u.x, l.x])
    for (const g of [u.y, l.y])
      for (const b of [u.z, l.z]) {
        d.set(p, g, b).sub(r);
        const m = Math.max(
          h.near,
          Math.abs(d.dot(i)) / n,
          Math.abs(d.dot(c)) / a
        );
        f = Math.max(f, d.dot(s) + m * 1.05);
      }
  return { position: r.clone().addScaledVector(s, f), target: r };
}
async function Ue(h, t) {
  const e = await fetch(h, { signal: t });
  if (!e.ok) throw new Error(`Failed to load ${h} (HTTP ${e.status})`);
  return e.text();
}
async function Pe(h, t) {
  const e = await fetch(h, { signal: t });
  if (!e.ok) throw new Error(`Failed to load ${h} (HTTP ${e.status})`);
  return { bytes: await e.arrayBuffer(), contentType: e.headers.get("Content-Type") ?? "" };
}
async function ze(h, t) {
  const e = await oe(h, t);
  return { bytes: await e.arrayBuffer(), contentType: e.type };
}
async function Y(h, t, e, r) {
  try {
    const s = await r(h), o = new URL(h, t), i = o.protocol === "data:" || o.protocol === "blob:" ? "" : new URL(".", o).href;
    return new Me(new pe()).parse(s, i);
  } catch (s) {
    if (e.throwIfAborted(), s instanceof xe) throw s;
    return;
  }
}
function Ee(h, t) {
  const e = [], r = /* @__PURE__ */ new Set(), s = h.loadTexture.bind(h);
  return h.loadTexture = (o, i) => {
    if (t) {
      const u = new B();
      return i !== void 0 && (u.mapping = i), t.showTexture && e.push(ye(t.document, o, t.signal).then(
        (l) => {
          u.image = l, u.needsUpdate = !0;
        },
        () => {
          r.add(u);
        }
      )), u;
    }
    let c;
    const a = new Promise((u) => {
      c = u;
    });
    let n;
    try {
      n = s(o, i, () => c(!0), void 0, () => c(!1));
    } catch {
      n = new B(), c(!1);
    }
    return e.push(a.then((u) => {
      u || r.add(n);
    })), n;
  }, { pending: e, failed: r };
}
function Re(h, t) {
  return new Promise((e) => {
    const r = () => {
      t.removeEventListener("abort", r), e();
    };
    t.addEventListener("abort", r, { once: !0 }), Promise.all(h).then(r);
  });
}
function Be(h) {
  const t = new re().setFromObject(h), { x: e, y: r, z: s } = t.getSize(new y()), o = Math.max(e, r, s);
  o > 0 && h.scale.multiplyScalar(3 / o), h.position.addScaledVector(t.getCenter(new y()), -h.scale.x);
}
function De(h) {
  const t = new ge(16777215, 1);
  t.position.set(1, 1, 1), h.scene.add(new be(4210752, 2), t);
}
function ee(h, t, e, r) {
  const s = new ke(), o = t && Ee(t, r);
  t && s.setMaterials(t);
  const i = /* @__PURE__ */ new Set();
  let c;
  try {
    c = s.parse(h);
  } catch (a) {
    if (t) for (const n of Object.values(t.materials)) i.add(n);
    throw H(void 0, i), a;
  }
  if (t)
    for (const a of Object.values(t.materials)) i.add(a);
  return {
    object: c,
    retained: i,
    textures: o,
    missingMaterials: !!(e && !t),
    untextured: new G({ color: 13421772 }),
    light: De
  };
}
async function Ge(h, t, e, r) {
  const { createEnvironment: s, loadGltf: o } = await import("./gltf-model-DPwHgGP_.js");
  e.throwIfAborted();
  const { object: i, materials: c } = await o({ bytes: h, url: t, signal: e, readBinary: r }), a = {
    object: i,
    retained: new Set(c),
    missingMaterials: !1,
    untextured: new me({ color: 13421772, roughness: 1, metalness: 0 }),
    light(n) {
      const u = s(n.renderer);
      n.onDispose(u.dispose), n.scene.environment = u.texture, n.scene.environmentIntensity = 0.8;
    }
  };
  return e.aborted && (H(i, a.retained), e.throwIfAborted()), a;
}
async function He(h, t, e, r = !1) {
  if (e.throwIfAborted(), !t.url) throw new Error("No model URL provided");
  const { materialUrl: s } = t, { ownerDocument: o, baseURI: i } = h.renderer.domElement, c = async (m) => r ? (await oe(m, e)).text() : Ue(m, e), a = r ? ze : Pe, n = r ? { document: o, signal: e, showTexture: t.showTexture !== !1 } : void 0;
  let u = Se(t.url, i), l;
  if (u === "obj") {
    const [m, x] = await Promise.all([
      c(t.url),
      s ? Y(s, i, e, c) : void 0
    ]);
    e.throwIfAborted(), l = ee(m, x, s, n);
  } else {
    const { bytes: m, contentType: x } = await a(t.url, e);
    if (e.throwIfAborted(), u ??= Ve(m, x), u === "gltf")
      l = await Ge(
        m,
        new URL(t.url, i).href,
        e,
        async (j) => (await a(j, e)).bytes
      );
    else {
      const j = s ? await Y(s, i, e, c) : void 0;
      e.throwIfAborted(), l = ee(new TextDecoder().decode(m), j, s, n);
    }
  }
  const { object: d, retained: f, textures: p, missingMaterials: g, untextured: b } = l;
  try {
    Be(d);
    const m = J(t.cameraPosition), x = J(t.cameraTarget), j = !m && !x && t.fitToContainer ? _e(h.camera, d) : { position: m ?? D.clone(), target: x ?? new y() }, L = /* @__PURE__ */ new Map();
    d.traverse((v) => {
      if (!(v instanceof R)) return;
      const F = v.material;
      L.set(v, F);
      for (const I of Array.isArray(F) ? F : [F]) f.add(I);
    }), f.add(b);
    let A = !p?.pending.length, w = t.showTexture !== !1;
    const T = (v) => Object.values(v).some((F) => F instanceof B && p?.failed.has(F)) ? b : v, _ = (v) => {
      w = v;
      for (const [F, I] of L)
        !v || g || !A ? F.material = b : p?.failed.size ? F.material = Array.isArray(I) ? I.map(T) : T(I) : F.material = I;
    };
    if (_(w), e.throwIfAborted(), p && !A) {
      const v = Re(p.pending, e).then(() => {
        e.aborted || (A = !0, w && _(!0));
      });
      w && await v, e.throwIfAborted();
    }
    h.camera.position.copy(j.position), h.camera.lookAt(j.target), h.camera.updateMatrixWorld(), l.light(h), h.scene.add(d);
    for (const v of f) h.retainMaterial(v);
    return {
      home: j,
      setTexture: _,
      textureLoadFailed: g || !!p?.failed.size
    };
  } catch (m) {
    throw H(d, f), m;
  }
}
class $e {
  stage;
  rig;
  textureButton;
  cleanup;
  loadState = "Idle";
  async mount(t, e, r) {
    this.unmount(), r.signal.throwIfAborted();
    const s = new AbortController(), { signal: o } = s;
    let i, c, a;
    const n = () => {
      this.cleanup === n && (this.cleanup = void 0, r.signal.removeEventListener("abort", n), s.abort(r.signal.reason), a?.dispose(), c?.dispose(), this.textureButton?.remove(), this.textureButton = void 0, this.rig = void 0, this.stage = void 0, this.loadState = "Idle", i?.dispose());
    };
    this.cleanup = n, r.signal.addEventListener("abort", n, { once: !0 });
    try {
      this.loadState = "Loading", i = this.stage = new he(t), r.requestDebugRefresh();
      const { home: u, setTexture: l } = await He(i, e, o);
      o.throwIfAborted(), c = new we(t, (b) => {
        b.kind === "start" && r.reportInteraction();
      });
      const d = new ve(i.camera, c);
      a = this.rig = d, d.setHome(u.position, u.target), i.onFrame((b) => d.update(b));
      const f = t.ownerDocument.createElement("button");
      f.type = "button";
      let p = e.showTexture !== !1;
      const g = () => {
        f.textContent = p ? "Texture: ON" : "Texture: OFF", f.setAttribute("aria-pressed", String(p));
      };
      g(), f.addEventListener("click", () => {
        p = !p, l(p), g(), r.reportInteraction();
      }, { signal: o }), this.textureButton = f, this.loadState = "Ready", r.requestDebugRefresh();
    } catch (u) {
      throw this.cleanup === n && (n(), this.loadState = "Error", r.requestDebugRefresh()), u;
    }
  }
  unmount() {
    this.cleanup?.();
  }
  resetView() {
    this.rig?.reset();
  }
  debugEntries() {
    const t = [];
    return this.stage && t.push(
      { label: "Camera Position", value: this.stage.camera.position.toArray().join(",") },
      { label: "Camera Target", value: this.rig?.target.toArray().join(",") ?? "0,0,0" },
      { label: "Field of View", value: String(this.stage.camera.fov) }
    ), [...t, { label: "Load State", value: this.loadState }];
  }
  mediaControls() {
    return this.textureButton ? [this.textureButton] : [];
  }
}
export {
  $e as ModelRenderer,
  _e as fitCameraToObject,
  He as prepareModelScene
};
