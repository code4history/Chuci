import { _ as Ne, $ as Oe, o as V, a0 as Ce, a1 as Te, M as N, a2 as Re, x as ie, a3 as Fe, a4 as ke, a5 as Z, a6 as xe, z as Pe, a7 as D, A as Ee, a8 as I, V as Ae, p as P, L as O, b as K, a9 as He, aa as ve, e as X, a as k, Q as we, ab as re, B as Me, ac as De, ad as Ue, r as W, ae as Ge, af as _e, ag as Be, ah as Ke, ai as je, j as ee, N as Le, aj as te, ak as Ve, al as Xe, am as ze, an as Y, ao as qe, D as We, ap as B, aq as Ye, ar as Je, as as Qe, at as $e, au as Ze, av as et, aw as j, P as tt, Y as nt, O as st, ax as it, ay as rt, az as ot, aA as at, aB as Se, aC as ct, w as oe, aD as ae, aE as ce, aF as ue, C as le, aG as ut, aH as lt, q as dt, aI as ft, aJ as ht, n as pt, aK as mt } from "./index-DzFXDVlO.js";
class gt extends Ne {
  constructor() {
    super(), this.name = "RoomEnvironment", this.position.y = -3.5;
    const e = new Oe();
    e.deleteAttribute("uv");
    const t = new V({ side: Ce }), s = new V(), n = new Te(16777215, 900, 28, 2);
    n.position.set(0.418, 16.199, 0.3), this.add(n);
    const i = new N(e, t);
    i.position.set(-0.757, 13.219, 0.717), i.scale.set(31.713, 28.305, 28.591), this.add(i);
    const r = new Re(e, s, 6), a = new ie();
    a.position.set(-10.906, 2.009, 1.846), a.rotation.set(0, -0.195, 0), a.scale.set(2.328, 7.905, 4.651), a.updateMatrix(), r.setMatrixAt(0, a.matrix), a.position.set(-5.607, -0.754, -0.758), a.rotation.set(0, 0.994, 0), a.scale.set(1.97, 1.534, 3.955), a.updateMatrix(), r.setMatrixAt(1, a.matrix), a.position.set(6.167, 0.857, 7.803), a.rotation.set(0, 0.561, 0), a.scale.set(3.927, 6.285, 3.687), a.updateMatrix(), r.setMatrixAt(2, a.matrix), a.position.set(-2.017, 0.018, 6.124), a.rotation.set(0, 0.333, 0), a.scale.set(2.002, 4.566, 2.064), a.updateMatrix(), r.setMatrixAt(3, a.matrix), a.position.set(2.291, -0.756, -2.621), a.rotation.set(0, -0.286, 0), a.scale.set(1.546, 1.552, 1.496), a.updateMatrix(), r.setMatrixAt(4, a.matrix), a.position.set(-2.193, -0.369, -5.547), a.rotation.set(0, 0.516, 0), a.scale.set(3.875, 3.487, 2.986), a.updateMatrix(), r.setMatrixAt(5, a.matrix), this.add(r);
    const o = new N(e, v(50));
    o.position.set(-16.116, 14.37, 8.208), o.scale.set(0.1, 2.428, 2.739), this.add(o);
    const c = new N(e, v(50));
    c.position.set(-16.109, 18.021, -8.207), c.scale.set(0.1, 2.425, 2.751), this.add(c);
    const u = new N(e, v(17));
    u.position.set(14.904, 12.198, -1.832), u.scale.set(0.15, 4.265, 6.331), this.add(u);
    const l = new N(e, v(43));
    l.position.set(-0.462, 8.89, 14.52), l.scale.set(4.38, 5.441, 0.088), this.add(l);
    const f = new N(e, v(20));
    f.position.set(3.235, 11.486, -12.541), f.scale.set(2.5, 2, 0.1), this.add(f);
    const h = new N(e, v(100));
    h.position.set(0, 20, 0), h.scale.set(1, 0.1, 1), this.add(h);
  }
  /**
   * Frees internal resources. This method should be called
   * when the environment is no longer required.
   */
  dispose() {
    const e = /* @__PURE__ */ new Set();
    this.traverse((t) => {
      t.isMesh && (e.add(t.geometry), e.add(t.material));
    });
    for (const t of e)
      t.dispose();
  }
}
function v(d) {
  return new Fe({
    color: 0,
    emissive: 16777215,
    emissiveIntensity: d
  });
}
function de(d, e) {
  if (e === ke)
    return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."), d;
  if (e === Z || e === xe) {
    let t = d.getIndex();
    if (t === null) {
      const i = [], r = d.getAttribute("position");
      if (r !== void 0) {
        for (let a = 0; a < r.count; a++)
          i.push(a);
        d.setIndex(i), t = d.getIndex();
      } else
        return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."), d;
    }
    const s = t.count - 2, n = [];
    if (e === Z)
      for (let i = 1; i <= s; i++)
        n.push(t.getX(0)), n.push(t.getX(i)), n.push(t.getX(i + 1));
    else
      for (let i = 0; i < s; i++)
        i % 2 === 0 ? (n.push(t.getX(i)), n.push(t.getX(i + 1)), n.push(t.getX(i + 2))) : (n.push(t.getX(i + 2)), n.push(t.getX(i + 1)), n.push(t.getX(i)));
    return n.length / 3 !== s && console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."), d.setIndex(n), d.clearGroups(), d;
  } else
    return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:", e), d;
}
function Tt(d) {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map(), s = d.clone();
  return ye(d, s, function(n, i) {
    e.set(i, n), t.set(n, i);
  }), s.traverse(function(n) {
    if (!n.isSkinnedMesh) return;
    const i = n, r = e.get(n), a = r.skeleton.bones;
    i.skeleton = r.skeleton.clone(), i.bindMatrix.copy(r.bindMatrix), i.skeleton.bones = a.map(function(o) {
      return t.get(o);
    }), i.bind(i.skeleton, i.bindMatrix);
  }), s;
}
function ye(d, e, t) {
  t(d, e);
  for (let s = 0; s < d.children.length; s++)
    ye(d.children[s], e.children[s], t);
}
class Rt extends Pe {
  /**
   * Constructs a new glTF loader.
   *
   * @param {LoadingManager} [manager] - The loading manager.
   */
  constructor(e) {
    super(e), this.dracoLoader = null, this.ktx2Loader = null, this.meshoptDecoder = null, this.pluginCallbacks = [], this.register(function(t) {
      return new Mt(t);
    }), this.register(function(t) {
      return new _t(t);
    }), this.register(function(t) {
      return new Ft(t);
    }), this.register(function(t) {
      return new kt(t);
    }), this.register(function(t) {
      return new Pt(t);
    }), this.register(function(t) {
      return new St(t);
    }), this.register(function(t) {
      return new yt(t);
    }), this.register(function(t) {
      return new bt(t);
    }), this.register(function(t) {
      return new It(t);
    }), this.register(function(t) {
      return new wt(t);
    }), this.register(function(t) {
      return new Nt(t);
    }), this.register(function(t) {
      return new Lt(t);
    }), this.register(function(t) {
      return new Ct(t);
    }), this.register(function(t) {
      return new Ot(t);
    }), this.register(function(t) {
      return new Et(t);
    }), this.register(function(t) {
      return new fe(t, g.EXT_MESHOPT_COMPRESSION);
    }), this.register(function(t) {
      return new fe(t, g.KHR_MESHOPT_COMPRESSION);
    }), this.register(function(t) {
      return new Ht(t);
    });
  }
  /**
   * Starts loading from the given URL and passes the loaded glTF asset
   * to the `onLoad()` callback.
   *
   * @param {string} url - The path/URL of the file to be loaded. This can also be a data URI.
   * @param {function(GLTFLoader~LoadObject)} onLoad - Executed when the loading process has been finished.
   * @param {onProgressCallback} onProgress - Executed while the loading is in progress.
   * @param {onErrorCallback} onError - Executed when errors occur.
   */
  load(e, t, s, n) {
    const i = this;
    let r;
    if (this.resourcePath !== "")
      r = this.resourcePath;
    else if (this.path !== "") {
      const c = D.extractUrlBase(e);
      r = D.resolveURL(c, this.path);
    } else
      r = D.extractUrlBase(e);
    this.manager.itemStart(e);
    const a = function(c) {
      n ? n(c) : console.error(c), i.manager.itemError(e), i.manager.itemEnd(e);
    }, o = new Ee(this.manager);
    o.setPath(this.path), o.setResponseType("arraybuffer"), o.setRequestHeader(this.requestHeader), o.setWithCredentials(this.withCredentials), o.load(e, function(c) {
      try {
        i.parse(c, r, function(u) {
          t(u), i.manager.itemEnd(e);
        }, a);
      } catch (u) {
        a(u);
      }
    }, s, a);
  }
  /**
   * Sets the given Draco loader to this loader. Required for decoding assets
   * compressed with the `KHR_draco_mesh_compression` extension.
   *
   * @param {DRACOLoader} dracoLoader - The Draco loader to set.
   * @return {GLTFLoader} A reference to this loader.
   */
  setDRACOLoader(e) {
    return this.dracoLoader = e, this;
  }
  /**
   * Sets the given KTX2 loader to this loader. Required for loading KTX2
   * compressed textures.
   *
   * @param {KTX2Loader} ktx2Loader - The KTX2 loader to set.
   * @return {GLTFLoader} A reference to this loader.
   */
  setKTX2Loader(e) {
    return this.ktx2Loader = e, this;
  }
  /**
   * Sets the given meshopt decoder. Required for decoding assets
   * compressed with the `EXT_meshopt_compression` extension.
   *
   * @param {Object} meshoptDecoder - The meshopt decoder to set.
   * @return {GLTFLoader} A reference to this loader.
   */
  setMeshoptDecoder(e) {
    return this.meshoptDecoder = e, this;
  }
  /**
   * Registers a plugin callback. This API is internally used to implement the various
   * glTF extensions but can also used by third-party code to add additional logic
   * to the loader.
   *
   * @param {function(parser:GLTFParser)} callback - The callback function to register.
   * @return {GLTFLoader} A reference to this loader.
   */
  register(e) {
    return this.pluginCallbacks.indexOf(e) === -1 && this.pluginCallbacks.push(e), this;
  }
  /**
   * Unregisters a plugin callback.
   *
   * @param {Function} callback - The callback function to unregister.
   * @return {GLTFLoader} A reference to this loader.
   */
  unregister(e) {
    return this.pluginCallbacks.indexOf(e) !== -1 && this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e), 1), this;
  }
  /**
   * Parses the given glTF data and returns the resulting group.
   *
   * @param {string|ArrayBuffer} data - The raw glTF data.
   * @param {string} path - The URL base path.
   * @param {function(GLTFLoader~LoadObject)} onLoad - Executed when the loading process has been finished.
   * @param {onErrorCallback} onError - Executed when errors occur.
   */
  parse(e, t, s, n) {
    let i;
    const r = {}, a = {}, o = new TextDecoder();
    if (typeof e == "string")
      i = JSON.parse(e);
    else if (e instanceof ArrayBuffer)
      if (o.decode(new Uint8Array(e, 0, 4)) === be) {
        try {
          r[g.KHR_BINARY_GLTF] = new vt(e);
        } catch (l) {
          n && n(l);
          return;
        }
        i = JSON.parse(r[g.KHR_BINARY_GLTF].content);
      } else
        i = JSON.parse(o.decode(e));
    else
      i = e;
    if (i.asset === void 0 || i.asset.version[0] < 2) {
      n && n(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
      return;
    }
    const c = new Jt(i, {
      path: t || this.resourcePath || "",
      crossOrigin: this.crossOrigin,
      requestHeader: this.requestHeader,
      manager: this.manager,
      ktx2Loader: this.ktx2Loader,
      meshoptDecoder: this.meshoptDecoder
    });
    c.fileLoader.setRequestHeader(this.requestHeader);
    for (let u = 0; u < this.pluginCallbacks.length; u++) {
      const l = this.pluginCallbacks[u](c);
      l.name || console.error("THREE.GLTFLoader: Invalid plugin found: missing name"), a[l.name] = l, r[l.name] = !0;
    }
    if (i.extensionsUsed)
      for (let u = 0; u < i.extensionsUsed.length; ++u) {
        const l = i.extensionsUsed[u], f = i.extensionsRequired || [];
        switch (l) {
          case g.KHR_MATERIALS_UNLIT:
            r[l] = new At();
            break;
          case g.KHR_DRACO_MESH_COMPRESSION:
            r[l] = new Dt(i, this.dracoLoader);
            break;
          case g.KHR_TEXTURE_TRANSFORM:
            r[l] = new Ut();
            break;
          case g.KHR_MESH_QUANTIZATION:
            r[l] = new Gt();
            break;
          default:
            f.indexOf(l) >= 0 && a[l] === void 0 && console.warn('THREE.GLTFLoader: Unknown extension "' + l + '".');
        }
      }
    c.setExtensions(r), c.setPlugins(a), c.parse(s, n);
  }
  /**
   * Async version of {@link GLTFLoader#parse}.
   *
   * @async
   * @param {string|ArrayBuffer} data - The raw glTF data.
   * @param {string} path - The URL base path.
   * @return {Promise<GLTFLoader~LoadObject>} A Promise that resolves with the loaded glTF when the parsing has been finished.
   */
  parseAsync(e, t) {
    const s = this;
    return new Promise(function(n, i) {
      s.parse(e, t, n, i);
    });
  }
}
function xt() {
  let d = {};
  return {
    get: function(e) {
      return d[e];
    },
    add: function(e, t) {
      d[e] = t;
    },
    remove: function(e) {
      delete d[e];
    },
    removeAll: function() {
      d = {};
    }
  };
}
function _(d, e, t) {
  const s = d.json.materials[e];
  return s.extensions && s.extensions[t] ? s.extensions[t] : null;
}
const g = {
  KHR_BINARY_GLTF: "KHR_binary_glTF",
  KHR_DRACO_MESH_COMPRESSION: "KHR_draco_mesh_compression",
  KHR_LIGHTS_PUNCTUAL: "KHR_lights_punctual",
  KHR_MATERIALS_CLEARCOAT: "KHR_materials_clearcoat",
  KHR_MATERIALS_DISPERSION: "KHR_materials_dispersion",
  KHR_MATERIALS_IOR: "KHR_materials_ior",
  KHR_MATERIALS_SHEEN: "KHR_materials_sheen",
  KHR_MATERIALS_SPECULAR: "KHR_materials_specular",
  KHR_MATERIALS_TRANSMISSION: "KHR_materials_transmission",
  KHR_MATERIALS_IRIDESCENCE: "KHR_materials_iridescence",
  KHR_MATERIALS_ANISOTROPY: "KHR_materials_anisotropy",
  KHR_MATERIALS_UNLIT: "KHR_materials_unlit",
  KHR_MATERIALS_VOLUME: "KHR_materials_volume",
  KHR_TEXTURE_BASISU: "KHR_texture_basisu",
  KHR_TEXTURE_TRANSFORM: "KHR_texture_transform",
  KHR_MESH_QUANTIZATION: "KHR_mesh_quantization",
  KHR_MATERIALS_EMISSIVE_STRENGTH: "KHR_materials_emissive_strength",
  EXT_MATERIALS_BUMP: "EXT_materials_bump",
  EXT_TEXTURE_WEBP: "EXT_texture_webp",
  EXT_TEXTURE_AVIF: "EXT_texture_avif",
  EXT_MESHOPT_COMPRESSION: "EXT_meshopt_compression",
  KHR_MESHOPT_COMPRESSION: "KHR_meshopt_compression",
  EXT_MESH_GPU_INSTANCING: "EXT_mesh_gpu_instancing"
};
class Et {
  constructor(e) {
    this.parser = e, this.name = g.KHR_LIGHTS_PUNCTUAL, this.cache = { refs: {}, uses: {} };
  }
  _markDefs() {
    const e = this.parser, t = this.parser.json.nodes || [];
    for (let s = 0, n = t.length; s < n; s++) {
      const i = t[s];
      i.extensions && i.extensions[this.name] && i.extensions[this.name].light !== void 0 && e._addNodeRef(this.cache, i.extensions[this.name].light);
    }
  }
  _loadLight(e) {
    const t = this.parser, s = "light:" + e;
    let n = t.cache.get(s);
    if (n) return n;
    const i = t.json, o = ((i.extensions && i.extensions[this.name] || {}).lights || [])[e];
    let c;
    const u = new P(16777215);
    o.color !== void 0 && u.setRGB(o.color[0], o.color[1], o.color[2], O);
    const l = o.range !== void 0 ? o.range : 0;
    switch (o.type) {
      case "directional":
        c = new ve(u), c.target.position.set(0, 0, -1), c.add(c.target);
        break;
      case "point":
        c = new Te(u), c.distance = l;
        break;
      case "spot":
        c = new He(u), c.distance = l, o.spot = o.spot || {}, o.spot.innerConeAngle = o.spot.innerConeAngle !== void 0 ? o.spot.innerConeAngle : 0, o.spot.outerConeAngle = o.spot.outerConeAngle !== void 0 ? o.spot.outerConeAngle : Math.PI / 4, c.angle = o.spot.outerConeAngle, c.penumbra = 1 - o.spot.innerConeAngle / o.spot.outerConeAngle, c.target.position.set(0, 0, -1), c.add(c.target);
        break;
      default:
        throw new Error("THREE.GLTFLoader: Unexpected light type: " + o.type);
    }
    return c.position.set(0, 0, 0), b(c, o), o.intensity !== void 0 && (c.intensity = o.intensity), c.name = t.createUniqueName(o.name || "light_" + e), n = Promise.resolve(c), t.cache.add(s, n), n;
  }
  getDependency(e, t) {
    if (e === "light")
      return this._loadLight(t);
  }
  createNodeAttachment(e) {
    const t = this, s = this.parser, i = s.json.nodes[e], a = (i.extensions && i.extensions[this.name] || {}).light;
    return a === void 0 ? null : this._loadLight(a).then(function(o) {
      return s._getNodeRef(t.cache, a, o);
    });
  }
}
class At {
  constructor() {
    this.name = g.KHR_MATERIALS_UNLIT;
  }
  getMaterialType() {
    return B;
  }
  extendParams(e, t, s) {
    const n = [];
    e.color = new P(1, 1, 1), e.opacity = 1;
    const i = t.pbrMetallicRoughness;
    if (i) {
      if (Array.isArray(i.baseColorFactor)) {
        const r = i.baseColorFactor;
        e.color.setRGB(r[0], r[1], r[2], O), e.opacity = r[3];
      }
      i.baseColorTexture !== void 0 && n.push(s.assignTexture(e, "map", i.baseColorTexture, K));
    }
    return Promise.all(n);
  }
}
class wt {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_EMISSIVE_STRENGTH;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    return s === null || s.emissiveStrength !== void 0 && (t.emissiveIntensity = s.emissiveStrength), Promise.resolve();
  }
}
class Mt {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_CLEARCOAT;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    if (s === null) return Promise.resolve();
    const n = [];
    if (s.clearcoatFactor !== void 0 && (t.clearcoat = s.clearcoatFactor), s.clearcoatTexture !== void 0 && n.push(this.parser.assignTexture(t, "clearcoatMap", s.clearcoatTexture)), s.clearcoatRoughnessFactor !== void 0 && (t.clearcoatRoughness = s.clearcoatRoughnessFactor), s.clearcoatRoughnessTexture !== void 0 && n.push(this.parser.assignTexture(t, "clearcoatRoughnessMap", s.clearcoatRoughnessTexture)), s.clearcoatNormalTexture !== void 0 && (n.push(this.parser.assignTexture(t, "clearcoatNormalMap", s.clearcoatNormalTexture)), s.clearcoatNormalTexture.scale !== void 0)) {
      const i = s.clearcoatNormalTexture.scale;
      t.clearcoatNormalScale = new Ae(i, i);
    }
    return Promise.all(n);
  }
}
class _t {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_DISPERSION;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    return s === null || (t.dispersion = s.dispersion !== void 0 ? s.dispersion : 0), Promise.resolve();
  }
}
class Lt {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_IRIDESCENCE;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    if (s === null) return Promise.resolve();
    const n = [];
    return s.iridescenceFactor !== void 0 && (t.iridescence = s.iridescenceFactor), s.iridescenceTexture !== void 0 && n.push(this.parser.assignTexture(t, "iridescenceMap", s.iridescenceTexture)), s.iridescenceIor !== void 0 && (t.iridescenceIOR = s.iridescenceIor), t.iridescenceThicknessRange === void 0 && (t.iridescenceThicknessRange = [100, 400]), s.iridescenceThicknessMinimum !== void 0 && (t.iridescenceThicknessRange[0] = s.iridescenceThicknessMinimum), s.iridescenceThicknessMaximum !== void 0 && (t.iridescenceThicknessRange[1] = s.iridescenceThicknessMaximum), s.iridescenceThicknessTexture !== void 0 && n.push(this.parser.assignTexture(t, "iridescenceThicknessMap", s.iridescenceThicknessTexture)), Promise.all(n);
  }
}
class St {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_SHEEN;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    if (s === null) return Promise.resolve();
    const n = [];
    if (t.sheenColor = new P(0, 0, 0), t.sheenRoughness = 0, t.sheen = 1, s.sheenColorFactor !== void 0) {
      const i = s.sheenColorFactor;
      t.sheenColor.setRGB(i[0], i[1], i[2], O);
    }
    return s.sheenRoughnessFactor !== void 0 && (t.sheenRoughness = s.sheenRoughnessFactor), s.sheenColorTexture !== void 0 && n.push(this.parser.assignTexture(t, "sheenColorMap", s.sheenColorTexture, K)), s.sheenRoughnessTexture !== void 0 && n.push(this.parser.assignTexture(t, "sheenRoughnessMap", s.sheenRoughnessTexture)), Promise.all(n);
  }
}
class yt {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_TRANSMISSION;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    if (s === null) return Promise.resolve();
    const n = [];
    return s.transmissionFactor !== void 0 && (t.transmission = s.transmissionFactor), s.transmissionTexture !== void 0 && n.push(this.parser.assignTexture(t, "transmissionMap", s.transmissionTexture)), Promise.all(n);
  }
}
class bt {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_VOLUME;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    if (s === null) return Promise.resolve();
    const n = [];
    t.thickness = s.thicknessFactor !== void 0 ? s.thicknessFactor : 0, s.thicknessTexture !== void 0 && n.push(this.parser.assignTexture(t, "thicknessMap", s.thicknessTexture)), t.attenuationDistance = s.attenuationDistance || 1 / 0;
    const i = s.attenuationColor || [1, 1, 1];
    return t.attenuationColor = new P().setRGB(i[0], i[1], i[2], O), Promise.all(n);
  }
}
class It {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_IOR;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    return s === null || (t.ior = s.ior !== void 0 ? s.ior : 1.5, t.ior === 0 && (t.ior = 1e3)), Promise.resolve();
  }
}
class Nt {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_SPECULAR;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    if (s === null) return Promise.resolve();
    const n = [];
    t.specularIntensity = s.specularFactor !== void 0 ? s.specularFactor : 1, s.specularTexture !== void 0 && n.push(this.parser.assignTexture(t, "specularIntensityMap", s.specularTexture));
    const i = s.specularColorFactor || [1, 1, 1];
    return t.specularColor = new P().setRGB(i[0], i[1], i[2], O), s.specularColorTexture !== void 0 && n.push(this.parser.assignTexture(t, "specularColorMap", s.specularColorTexture, K)), Promise.all(n);
  }
}
class Ot {
  constructor(e) {
    this.parser = e, this.name = g.EXT_MATERIALS_BUMP;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    if (s === null) return Promise.resolve();
    const n = [];
    return t.bumpScale = s.bumpFactor !== void 0 ? s.bumpFactor : 1, s.bumpTexture !== void 0 && n.push(this.parser.assignTexture(t, "bumpMap", s.bumpTexture)), Promise.all(n);
  }
}
class Ct {
  constructor(e) {
    this.parser = e, this.name = g.KHR_MATERIALS_ANISOTROPY;
  }
  getMaterialType(e) {
    return _(this.parser, e, this.name) !== null ? I : null;
  }
  extendMaterialParams(e, t) {
    const s = _(this.parser, e, this.name);
    if (s === null) return Promise.resolve();
    const n = [];
    return s.anisotropyStrength !== void 0 && (t.anisotropy = s.anisotropyStrength), s.anisotropyRotation !== void 0 && (t.anisotropyRotation = s.anisotropyRotation), s.anisotropyTexture !== void 0 && n.push(this.parser.assignTexture(t, "anisotropyMap", s.anisotropyTexture)), Promise.all(n);
  }
}
class Ft {
  constructor(e) {
    this.parser = e, this.name = g.KHR_TEXTURE_BASISU;
  }
  loadTexture(e) {
    const t = this.parser, s = t.json, n = s.textures[e];
    if (!n.extensions || !n.extensions[this.name])
      return null;
    const i = n.extensions[this.name], r = t.options.ktx2Loader;
    if (!r) {
      if (s.extensionsRequired && s.extensionsRequired.indexOf(this.name) >= 0)
        throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");
      return null;
    }
    return t.loadTextureImage(e, i.source, r);
  }
}
class kt {
  constructor(e) {
    this.parser = e, this.name = g.EXT_TEXTURE_WEBP;
  }
  loadTexture(e) {
    const t = this.name, s = this.parser, n = s.json, i = n.textures[e];
    if (!i.extensions || !i.extensions[t])
      return null;
    const r = i.extensions[t], a = n.images[r.source];
    let o = s.textureLoader;
    if (a.uri) {
      const c = s.options.manager.getHandler(a.uri);
      c !== null && (o = c);
    }
    return s.loadTextureImage(e, r.source, o);
  }
}
class Pt {
  constructor(e) {
    this.parser = e, this.name = g.EXT_TEXTURE_AVIF;
  }
  loadTexture(e) {
    const t = this.name, s = this.parser, n = s.json, i = n.textures[e];
    if (!i.extensions || !i.extensions[t])
      return null;
    const r = i.extensions[t], a = n.images[r.source];
    let o = s.textureLoader;
    if (a.uri) {
      const c = s.options.manager.getHandler(a.uri);
      c !== null && (o = c);
    }
    return s.loadTextureImage(e, r.source, o);
  }
}
class fe {
  constructor(e, t) {
    this.name = t, this.parser = e;
  }
  loadBufferView(e) {
    const t = this.parser.json, s = t.bufferViews[e];
    if (s.extensions && s.extensions[this.name]) {
      const n = s.extensions[this.name], i = this.parser.getDependency("buffer", n.buffer), r = this.parser.options.meshoptDecoder;
      if (!r || !r.supported) {
        if (t.extensionsRequired && t.extensionsRequired.indexOf(this.name) >= 0)
          throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");
        return null;
      }
      return i.then(function(a) {
        const o = n.byteOffset || 0, c = n.byteLength || 0, u = n.count, l = n.byteStride, f = new Uint8Array(a, o, c);
        return r.decodeGltfBufferAsync ? r.decodeGltfBufferAsync(u, l, f, n.mode, n.filter).then(function(h) {
          return h.buffer;
        }) : r.ready.then(function() {
          const h = new ArrayBuffer(u * l);
          return r.decodeGltfBuffer(new Uint8Array(h), u, l, f, n.mode, n.filter), h;
        });
      });
    } else
      return null;
  }
}
class Ht {
  constructor(e) {
    this.name = g.EXT_MESH_GPU_INSTANCING, this.parser = e;
  }
  createNodeMesh(e) {
    const t = this.parser.json, s = t.nodes[e];
    if (!s.extensions || !s.extensions[this.name] || s.mesh === void 0)
      return null;
    const n = t.meshes[s.mesh];
    for (const c of n.primitives)
      if (c.mode !== y.TRIANGLES && c.mode !== y.TRIANGLE_STRIP && c.mode !== y.TRIANGLE_FAN && c.mode !== void 0)
        return null;
    const r = s.extensions[this.name].attributes, a = [], o = {};
    for (const c in r)
      a.push(this.parser.getDependency("accessor", r[c]).then((u) => (o[c] = u, o[c])));
    return a.length < 1 ? null : (a.push(this.parser.createNodeMesh(e)), Promise.all(a).then((c) => {
      const u = c.pop(), l = u.isGroup ? u.children : [u], f = c[0].count, h = [];
      for (const p of l) {
        const T = new X(), m = new k(), R = new we(), M = new k(1, 1, 1), A = new Re(p.geometry, p.material, f);
        for (let w = 0; w < f; w++)
          o.TRANSLATION && m.fromBufferAttribute(o.TRANSLATION, w), o.ROTATION && R.fromBufferAttribute(o.ROTATION, w), o.SCALE && M.fromBufferAttribute(o.SCALE, w), A.setMatrixAt(w, T.compose(m, R, M));
        let x = null;
        for (const w in o)
          if (w === "_COLOR_0") {
            const L = o[w];
            A.instanceColor = new re(L.array, L.itemSize, L.normalized);
          } else if (w !== "TRANSLATION" && w !== "ROTATION" && w !== "SCALE") {
            if (x === null) {
              const E = A.geometry;
              x = new Me(), x.name = E.name;
              for (const S in E.attributes) x.setAttribute(S, E.attributes[S]);
              for (const S in E.morphAttributes) x.morphAttributes[S] = E.morphAttributes[S];
              E.index !== null && x.setIndex(E.index), x.morphTargetsRelative = E.morphTargetsRelative;
              for (const S of E.groups) x.addGroup(S.start, S.count, S.materialIndex);
              E.boundingBox !== null && (x.boundingBox = E.boundingBox.clone()), E.boundingSphere !== null && (x.boundingSphere = E.boundingSphere.clone()), x.drawRange.start = E.drawRange.start, x.drawRange.count = E.drawRange.count, x.userData = Object.assign({}, E.userData), A.geometry = x;
            }
            const L = o[w];
            x.setAttribute(w, new re(L.array, L.itemSize, L.normalized));
          }
        ie.prototype.copy.call(A, p), this.parser.assignFinalMaterial(A), h.push(A);
      }
      return u.isGroup ? (u.clear(), u.add(...h), u) : h[0];
    }));
  }
}
const be = "glTF", G = 12, he = { JSON: 1313821514, BIN: 5130562 };
class vt {
  constructor(e) {
    this.name = g.KHR_BINARY_GLTF, this.content = null, this.body = null;
    const t = new DataView(e, 0, G), s = new TextDecoder();
    if (this.header = {
      magic: s.decode(new Uint8Array(e.slice(0, 4))),
      version: t.getUint32(4, !0),
      length: t.getUint32(8, !0)
    }, this.header.magic !== be)
      throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
    if (this.header.version < 2)
      throw new Error("THREE.GLTFLoader: Legacy binary file detected.");
    const n = this.header.length - G, i = new DataView(e, G);
    let r = 0;
    for (; r < n; ) {
      const a = i.getUint32(r, !0);
      r += 4;
      const o = i.getUint32(r, !0);
      if (r += 4, o === he.JSON) {
        const c = new Uint8Array(e, G + r, a);
        this.content = s.decode(c);
      } else if (o === he.BIN) {
        const c = G + r;
        this.body = e.slice(c, c + a);
      }
      r += a;
    }
    if (this.content === null)
      throw new Error("THREE.GLTFLoader: JSON content not found.");
  }
}
class Dt {
  constructor(e, t) {
    if (!t)
      throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
    this.name = g.KHR_DRACO_MESH_COMPRESSION, this.json = e, this.dracoLoader = t, this.dracoLoader.preload();
  }
  decodePrimitive(e, t) {
    const s = this.json, n = this.dracoLoader, i = e.extensions[this.name].bufferView, r = e.extensions[this.name].attributes, a = {}, o = {}, c = {};
    for (const u in r) {
      const l = ne[u] || u.toLowerCase();
      a[l] = r[u];
    }
    for (const u in e.attributes) {
      const l = ne[u] || u.toLowerCase();
      if (r[u] !== void 0) {
        const f = s.accessors[e.attributes[u]], h = U[f.componentType];
        c[l] = h.name, o[l] = f.normalized === !0;
      }
    }
    return t.getDependency("bufferView", i).then(function(u) {
      return new Promise(function(l, f) {
        n.decodeDracoFile(u, function(h) {
          for (const p in h.attributes) {
            const T = h.attributes[p], m = o[p];
            m !== void 0 && (T.normalized = m);
          }
          l(h);
        }, a, c, O, f);
      });
    });
  }
}
class Ut {
  constructor() {
    this.name = g.KHR_TEXTURE_TRANSFORM;
  }
  extendTexture(e, t) {
    if ((t.texCoord === void 0 || t.texCoord === e.channel) && t.offset === void 0 && t.rotation === void 0 && t.scale === void 0)
      return e;
    if (e = e.clone(), t.texCoord !== void 0 && (e.channel = t.texCoord), t.offset !== void 0 && e.offset.fromArray(t.offset), t.rotation !== void 0 && (e.rotation = t.rotation), t.scale !== void 0 && e.repeat.fromArray(t.scale), t.rotation !== void 0) {
      const s = Math.cos(e.rotation), n = Math.sin(e.rotation);
      e.matrix.set(
        e.repeat.x * s,
        e.repeat.y * n,
        e.offset.x,
        -e.repeat.x * n,
        e.repeat.y * s,
        e.offset.y,
        0,
        0,
        1
      ), e.matrixAutoUpdate = !1;
    }
    return e.needsUpdate = !0, e;
  }
}
class Gt {
  constructor() {
    this.name = g.KHR_MESH_QUANTIZATION;
  }
}
class Ie extends lt {
  constructor(e, t, s, n) {
    super(e, t, s, n);
  }
  copySampleValue_(e) {
    const t = this.resultBuffer, s = this.sampleValues, n = this.valueSize, i = e * n * 3 + n;
    for (let r = 0; r !== n; r++)
      t[r] = s[i + r];
    return t;
  }
  interpolate_(e, t, s, n) {
    const i = this.resultBuffer, r = this.sampleValues, a = this.valueSize, o = a * 2, c = a * 3, u = n - t, l = (s - t) / u, f = l * l, h = f * l, p = e * c, T = p - c, m = -2 * h + 3 * f, R = h - f, M = 1 - m, A = R - f + l;
    for (let x = 0; x !== a; x++) {
      const w = r[T + x + a], L = r[T + x + o] * u, E = r[p + x + a], S = r[p + x] * u;
      i[x] = M * w + A * L + m * E + R * S;
    }
    return i;
  }
}
const Bt = new we();
class Kt extends Ie {
  interpolate_(e, t, s, n) {
    const i = super.interpolate_(e, t, s, n);
    return Bt.fromArray(i).normalize().toArray(i), i;
  }
}
const y = {
  POINTS: 0,
  LINES: 1,
  LINE_LOOP: 2,
  LINE_STRIP: 3,
  TRIANGLES: 4,
  TRIANGLE_STRIP: 5,
  TRIANGLE_FAN: 6
}, U = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array
}, pe = {
  9728: Le,
  9729: ee,
  9984: je,
  9985: Ke,
  9986: Be,
  9987: _e
}, me = {
  33071: Xe,
  33648: Ve,
  10497: te
}, J = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16
}, ne = {
  POSITION: "position",
  NORMAL: "normal",
  TANGENT: "tangent",
  TEXCOORD_0: "uv",
  TEXCOORD_1: "uv1",
  TEXCOORD_2: "uv2",
  TEXCOORD_3: "uv3",
  COLOR_0: "color",
  WEIGHTS_0: "skinWeight",
  JOINTS_0: "skinIndex"
}, C = {
  scale: "scale",
  translation: "position",
  rotation: "quaternion",
  weights: "morphTargetInfluences"
}, jt = {
  CUBICSPLINE: void 0,
  // We use a custom interpolant (GLTFCubicSplineInterpolation) for CUBICSPLINE tracks. Each
  // keyframe track will be initialized with a default interpolation type, then modified.
  LINEAR: Se,
  STEP: at
}, Q = {
  OPAQUE: "OPAQUE",
  MASK: "MASK",
  BLEND: "BLEND"
};
function Vt(d) {
  return d.DefaultMaterial === void 0 && (d.DefaultMaterial = new V({
    color: 16777215,
    emissive: 0,
    metalness: 1,
    roughness: 1,
    transparent: !1,
    depthTest: !0,
    side: ut
  })), d.DefaultMaterial;
}
function F(d, e, t) {
  for (const s in t.extensions)
    d[s] === void 0 && (e.userData.gltfExtensions = e.userData.gltfExtensions || {}, e.userData.gltfExtensions[s] = t.extensions[s]);
}
function b(d, e) {
  e.extras !== void 0 && (typeof e.extras == "object" ? Object.assign(d.userData, e.extras) : console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + e.extras));
}
function Xt(d, e, t) {
  let s = !1, n = !1, i = !1;
  for (let c = 0, u = e.length; c < u; c++) {
    const l = e[c];
    if (l.POSITION !== void 0 && (s = !0), l.NORMAL !== void 0 && (n = !0), l.COLOR_0 !== void 0 && (i = !0), s && n && i) break;
  }
  if (!s && !n && !i) return Promise.resolve(d);
  const r = [], a = [], o = [];
  for (let c = 0, u = e.length; c < u; c++) {
    const l = e[c];
    if (s) {
      const f = l.POSITION !== void 0 ? t.getDependency("accessor", l.POSITION) : d.attributes.position;
      r.push(f);
    }
    if (n) {
      const f = l.NORMAL !== void 0 ? t.getDependency("accessor", l.NORMAL) : d.attributes.normal;
      a.push(f);
    }
    if (i) {
      const f = l.COLOR_0 !== void 0 ? t.getDependency("accessor", l.COLOR_0) : d.attributes.color;
      o.push(f);
    }
  }
  return Promise.all([
    Promise.all(r),
    Promise.all(a),
    Promise.all(o)
  ]).then(function(c) {
    const u = c[0], l = c[1], f = c[2];
    return s && (d.morphAttributes.position = u), n && (d.morphAttributes.normal = l), i && (d.morphAttributes.color = f), d.morphTargetsRelative = !0, d;
  });
}
function zt(d, e) {
  if (d.updateMorphTargets(), e.weights !== void 0)
    for (let t = 0, s = e.weights.length; t < s; t++)
      d.morphTargetInfluences[t] = e.weights[t];
  if (e.extras && Array.isArray(e.extras.targetNames)) {
    const t = e.extras.targetNames;
    if (d.morphTargetInfluences.length === t.length) {
      d.morphTargetDictionary = {};
      for (let s = 0, n = t.length; s < n; s++)
        d.morphTargetDictionary[t[s]] = s;
    } else
      console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
  }
}
function qt(d) {
  let e;
  const t = d.extensions && d.extensions[g.KHR_DRACO_MESH_COMPRESSION];
  if (t ? e = "draco:" + t.bufferView + ":" + t.indices + ":" + $(t.attributes) : e = d.indices + ":" + $(d.attributes) + ":" + d.mode, d.targets !== void 0)
    for (let s = 0, n = d.targets.length; s < n; s++)
      e += ":" + $(d.targets[s]);
  return e;
}
function $(d) {
  let e = "";
  const t = Object.keys(d).sort();
  for (let s = 0, n = t.length; s < n; s++)
    e += t[s] + ":" + d[t[s]] + ";";
  return e;
}
function se(d) {
  switch (d) {
    case Int8Array:
      return 1 / 127;
    case Uint8Array:
      return 1 / 255;
    case Int16Array:
      return 1 / 32767;
    case Uint16Array:
      return 1 / 65535;
    default:
      throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.");
  }
}
function Wt(d) {
  return d.search(/\.jpe?g($|\?)/i) > 0 || d.search(/^data\:image\/jpeg/) === 0 ? "image/jpeg" : d.search(/\.webp($|\?)/i) > 0 || d.search(/^data\:image\/webp/) === 0 ? "image/webp" : d.search(/\.ktx2($|\?)/i) > 0 || d.search(/^data\:image\/ktx2/) === 0 ? "image/ktx2" : "image/png";
}
const Yt = new X();
class Jt {
  constructor(e = {}, t = {}) {
    this.json = e, this.extensions = {}, this.plugins = {}, this.options = t, this.cache = new xt(), this.associations = /* @__PURE__ */ new Map(), this.primitiveCache = {}, this.nodeCache = {}, this.meshCache = { refs: {}, uses: {} }, this.cameraCache = { refs: {}, uses: {} }, this.lightCache = { refs: {}, uses: {} }, this.sourceCache = {}, this.textureCache = {}, this.nodeNamesUsed = {};
    let s = !1, n = -1, i = !1, r = -1;
    if (typeof navigator < "u" && typeof navigator.userAgent < "u") {
      const a = navigator.userAgent;
      s = /^((?!chrome|android).)*safari/i.test(a) === !0;
      const o = a.match(/Version\/(\d+)/);
      n = s && o ? parseInt(o[1], 10) : -1, i = a.indexOf("Firefox") > -1, r = i ? a.match(/Firefox\/([0-9]+)\./)[1] : -1;
    }
    typeof createImageBitmap > "u" || s && n < 17 || i && r < 98 ? this.textureLoader = new De(this.options.manager) : this.textureLoader = new Ue(this.options.manager), this.textureLoader.setCrossOrigin(this.options.crossOrigin), this.textureLoader.setRequestHeader(this.options.requestHeader), this.fileLoader = new Ee(this.options.manager), this.fileLoader.setResponseType("arraybuffer"), this.options.crossOrigin === "use-credentials" && this.fileLoader.setWithCredentials(!0);
  }
  setExtensions(e) {
    this.extensions = e;
  }
  setPlugins(e) {
    this.plugins = e;
  }
  parse(e, t) {
    const s = this, n = this.json, i = this.extensions;
    this.cache.removeAll(), this.nodeCache = {}, this._invokeAll(function(r) {
      return r._markDefs && r._markDefs();
    }), Promise.all(this._invokeAll(function(r) {
      return r.beforeRoot && r.beforeRoot();
    })).then(function() {
      return Promise.all([
        s.getDependencies("scene"),
        s.getDependencies("animation"),
        s.getDependencies("camera")
      ]);
    }).then(function(r) {
      const a = {
        scene: r[0][n.scene || 0],
        scenes: r[0],
        animations: r[1],
        cameras: r[2],
        asset: n.asset,
        parser: s,
        userData: {}
      };
      return F(i, a, n), b(a, n), Promise.all(s._invokeAll(function(o) {
        return o.afterRoot && o.afterRoot(a);
      })).then(function() {
        for (const o of a.scenes)
          o.updateMatrixWorld();
        e(a);
      });
    }).catch(t);
  }
  /**
   * Marks the special nodes/meshes in json for efficient parse.
   *
   * @private
   */
  _markDefs() {
    const e = this.json.nodes || [], t = this.json.skins || [], s = this.json.meshes || [];
    for (let n = 0, i = t.length; n < i; n++) {
      const r = t[n].joints;
      for (let a = 0, o = r.length; a < o; a++)
        e[r[a]].isBone = !0;
    }
    for (let n = 0, i = e.length; n < i; n++) {
      const r = e[n];
      r.mesh !== void 0 && (this._addNodeRef(this.meshCache, r.mesh), r.skin !== void 0 && (s[r.mesh].isSkinnedMesh = !0)), r.camera !== void 0 && this._addNodeRef(this.cameraCache, r.camera);
    }
  }
  /**
   * Counts references to shared node / Object3D resources. These resources
   * can be reused, or "instantiated", at multiple nodes in the scene
   * hierarchy. Mesh, Camera, and Light instances are instantiated and must
   * be marked. Non-scenegraph resources (like Materials, Geometries, and
   * Textures) can be reused directly and are not marked here.
   *
   * Example: CesiumMilkTruck sample model reuses "Wheel" meshes.
   *
   * @private
   * @param {Object} cache
   * @param {Object3D} index
   */
  _addNodeRef(e, t) {
    t !== void 0 && (e.refs[t] === void 0 && (e.refs[t] = e.uses[t] = 0), e.refs[t]++);
  }
  /**
   * Returns a reference to a shared resource, cloning it if necessary.
   *
   * @private
   * @param {Object} cache
   * @param {number} index
   * @param {Object} object
   * @return {Object}
   */
  _getNodeRef(e, t, s) {
    if (e.refs[t] <= 1) return s;
    const n = s.clone(), i = (r, a) => {
      const o = this.associations.get(r);
      o != null && this.associations.set(a, o);
      for (const [c, u] of r.children.entries())
        i(u, a.children[c]);
    };
    return i(s, n), n.name += "_instance_" + e.uses[t]++, n;
  }
  _invokeOne(e) {
    const t = Object.values(this.plugins);
    t.push(this);
    for (let s = 0; s < t.length; s++) {
      const n = e(t[s]);
      if (n) return n;
    }
    return null;
  }
  _invokeAll(e) {
    const t = Object.values(this.plugins);
    t.unshift(this);
    const s = [];
    for (let n = 0; n < t.length; n++) {
      const i = e(t[n]);
      i && s.push(i);
    }
    return s;
  }
  /**
   * Requests the specified dependency asynchronously, with caching.
   *
   * @private
   * @param {string} type
   * @param {number} index
   * @return {Promise<Object3D|Material|Texture|AnimationClip|ArrayBuffer|Object>}
   */
  getDependency(e, t) {
    const s = e + ":" + t;
    let n = this.cache.get(s);
    if (!n) {
      switch (e) {
        case "scene":
          n = this.loadScene(t);
          break;
        case "node":
          n = this._invokeOne(function(i) {
            return i.loadNode && i.loadNode(t);
          });
          break;
        case "mesh":
          n = this._invokeOne(function(i) {
            return i.loadMesh && i.loadMesh(t);
          });
          break;
        case "accessor":
          n = this.loadAccessor(t);
          break;
        case "bufferView":
          n = this._invokeOne(function(i) {
            return i.loadBufferView && i.loadBufferView(t);
          });
          break;
        case "buffer":
          n = this.loadBuffer(t);
          break;
        case "material":
          n = this._invokeOne(function(i) {
            return i.loadMaterial && i.loadMaterial(t);
          });
          break;
        case "texture":
          n = this._invokeOne(function(i) {
            return i.loadTexture && i.loadTexture(t);
          });
          break;
        case "skin":
          n = this.loadSkin(t);
          break;
        case "animation":
          n = this._invokeOne(function(i) {
            return i.loadAnimation && i.loadAnimation(t);
          });
          break;
        case "camera":
          n = this.loadCamera(t);
          break;
        default:
          if (n = this._invokeOne(function(i) {
            return i != this && i.getDependency && i.getDependency(e, t);
          }), !n)
            throw new Error("Unknown type: " + e);
          break;
      }
      this.cache.add(s, n);
    }
    return n;
  }
  /**
   * Requests all dependencies of the specified type asynchronously, with caching.
   *
   * @private
   * @param {string} type
   * @return {Promise<Array<Object>>}
   */
  getDependencies(e) {
    let t = this.cache.get(e);
    if (!t) {
      const s = this, n = this.json[e + (e === "mesh" ? "es" : "s")] || [];
      t = Promise.all(n.map(function(i, r) {
        return s.getDependency(e, r);
      })), this.cache.add(e, t);
    }
    return t;
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
   *
   * @private
   * @param {number} bufferIndex
   * @return {Promise<ArrayBuffer>}
   */
  loadBuffer(e) {
    const t = this.json.buffers[e], s = this.fileLoader;
    if (t.type && t.type !== "arraybuffer")
      throw new Error("THREE.GLTFLoader: " + t.type + " buffer type is not supported.");
    if (t.uri === void 0 && e === 0)
      return Promise.resolve(this.extensions[g.KHR_BINARY_GLTF].body);
    const n = this.options;
    return new Promise(function(i, r) {
      s.load(D.resolveURL(t.uri, n.path), i, void 0, function() {
        r(new Error('THREE.GLTFLoader: Failed to load buffer "' + t.uri + '".'));
      });
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
   *
   * @private
   * @param {number} bufferViewIndex
   * @return {Promise<ArrayBuffer>}
   */
  loadBufferView(e) {
    const t = this.json.bufferViews[e];
    return this.getDependency("buffer", t.buffer).then(function(s) {
      const n = t.byteLength || 0, i = t.byteOffset || 0;
      return s.slice(i, i + n);
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#accessors
   *
   * @private
   * @param {number} accessorIndex
   * @return {Promise<BufferAttribute|InterleavedBufferAttribute>}
   */
  loadAccessor(e) {
    const t = this, s = this.json, n = this.json.accessors[e];
    if (n.bufferView === void 0 && n.sparse === void 0) {
      const r = J[n.type], a = U[n.componentType], o = n.normalized === !0, c = new a(n.count * r);
      return Promise.resolve(new W(c, r, o));
    }
    const i = [];
    return n.bufferView !== void 0 ? i.push(this.getDependency("bufferView", n.bufferView)) : i.push(null), n.sparse !== void 0 && (i.push(this.getDependency("bufferView", n.sparse.indices.bufferView)), i.push(this.getDependency("bufferView", n.sparse.values.bufferView))), Promise.all(i).then(function(r) {
      const a = r[0], o = J[n.type], c = U[n.componentType], u = c.BYTES_PER_ELEMENT, l = u * o, f = n.byteOffset || 0, h = n.bufferView !== void 0 ? s.bufferViews[n.bufferView].byteStride : void 0, p = n.normalized === !0;
      let T, m;
      if (h && h !== l) {
        const R = Math.floor(f / h), M = "InterleavedBuffer:" + n.bufferView + ":" + n.componentType + ":" + R + ":" + n.count;
        let A = t.cache.get(M);
        A || (T = new c(a, R * h, n.count * h / u), A = new Ge(T, h / u), t.cache.add(M, A)), m = new ct(A, o, f % h / u, p);
      } else
        a === null ? T = new c(n.count * o) : T = new c(a, f, n.count * o), m = new W(T, o, p);
      if (n.sparse !== void 0) {
        const R = J.SCALAR, M = U[n.sparse.indices.componentType], A = n.sparse.indices.byteOffset || 0, x = n.sparse.values.byteOffset || 0, w = new M(r[1], A, n.sparse.count * R), L = new c(r[2], x, n.sparse.count * o);
        a !== null && (m = new W(m.array.slice(), m.itemSize, m.normalized)), m.normalized = !1;
        for (let E = 0, S = w.length; E < S; E++) {
          const H = w[E];
          if (m.setX(H, L[E * o]), o >= 2 && m.setY(H, L[E * o + 1]), o >= 3 && m.setZ(H, L[E * o + 2]), o >= 4 && m.setW(H, L[E * o + 3]), o >= 5) throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
        }
        m.normalized = p;
      }
      return m;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#textures
   *
   * @private
   * @param {number} textureIndex
   * @return {Promise<?Texture>}
   */
  loadTexture(e) {
    const t = this.json, s = this.options, i = t.textures[e].source, r = t.images[i];
    let a = this.textureLoader;
    if (r.uri) {
      const o = s.manager.getHandler(r.uri);
      o !== null && (a = o);
    }
    return this.loadTextureImage(e, i, a);
  }
  loadTextureImage(e, t, s) {
    const n = this, i = this.json, r = i.textures[e], a = i.images[t], o = (a.uri || a.bufferView) + ":" + r.sampler;
    if (this.textureCache[o])
      return this.textureCache[o];
    const c = this.loadImageSource(t, s).then(function(u) {
      u.flipY = !1, u.name = r.name || a.name || "", u.name === "" && typeof a.uri == "string" && a.uri.startsWith("data:image/") === !1 && (u.name = a.uri);
      const f = (i.samplers || {})[r.sampler] || {};
      return u.magFilter = pe[f.magFilter] || ee, u.minFilter = pe[f.minFilter] || _e, u.wrapS = me[f.wrapS] || te, u.wrapT = me[f.wrapT] || te, u.generateMipmaps = !u.isCompressedTexture && u.minFilter !== Le && u.minFilter !== ee, n.associations.set(u, { textures: e }), u;
    }).catch(function() {
      return null;
    });
    return this.textureCache[o] = c, c;
  }
  loadImageSource(e, t) {
    const s = this, n = this.json, i = this.options;
    if (this.sourceCache[e] !== void 0)
      return this.sourceCache[e].then((l) => l.clone());
    const r = n.images[e], a = self.URL || self.webkitURL;
    let o = r.uri || "", c = !1;
    if (r.bufferView !== void 0)
      o = s.getDependency("bufferView", r.bufferView).then(function(l) {
        c = !0;
        const f = new Blob([l], { type: r.mimeType });
        return o = a.createObjectURL(f), o;
      });
    else if (r.uri === void 0)
      throw new Error("THREE.GLTFLoader: Image " + e + " is missing URI and bufferView");
    const u = Promise.resolve(o).then(function(l) {
      return new Promise(function(f, h) {
        let p = f;
        t.isImageBitmapLoader === !0 && (p = function(T) {
          const m = new oe(T);
          m.needsUpdate = !0, f(m);
        }), t.load(D.resolveURL(l, i.path), p, void 0, h);
      });
    }).then(function(l) {
      return c === !0 && a.revokeObjectURL(o), b(l, r), l.userData.mimeType = r.mimeType || Wt(r.uri), l;
    }).catch(function(l) {
      throw console.error("THREE.GLTFLoader: Couldn't load texture", o), l;
    });
    return this.sourceCache[e] = u, u;
  }
  /**
   * Asynchronously assigns a texture to the given material parameters.
   *
   * @private
   * @param {Object} materialParams
   * @param {string} mapName
   * @param {Object} mapDef
   * @param {string} [colorSpace]
   * @return {Promise<Texture>}
   */
  assignTexture(e, t, s, n) {
    const i = this;
    return this.getDependency("texture", s.index).then(function(r) {
      if (!r) return null;
      if (s.texCoord !== void 0 && s.texCoord > 0 && (r = r.clone(), r.channel = s.texCoord), i.extensions[g.KHR_TEXTURE_TRANSFORM]) {
        const a = s.extensions !== void 0 ? s.extensions[g.KHR_TEXTURE_TRANSFORM] : void 0;
        if (a) {
          const o = i.associations.get(r);
          r = i.extensions[g.KHR_TEXTURE_TRANSFORM].extendTexture(r, a), i.associations.set(r, o);
        }
      }
      return n !== void 0 && (r.colorSpace = n), e[t] = r, r;
    });
  }
  /**
   * Assigns final material to a Mesh, Line, or Points instance. The instance
   * already has a material (generated from the glTF material options alone)
   * but reuse of the same glTF material may require multiple threejs materials
   * to accommodate different primitive types, defines, etc. New materials will
   * be created if necessary, and reused from a cache.
   *
   * @private
   * @param {Object3D} mesh Mesh, Line, or Points instance.
   */
  assignFinalMaterial(e) {
    const t = e.geometry;
    let s = e.material;
    const n = t.attributes.tangent === void 0, i = t.attributes.color !== void 0, r = t.attributes.normal === void 0;
    if (e.isPoints) {
      const a = "PointsMaterial:" + s.uuid;
      let o = this.cache.get(a);
      o || (o = new ze(), Y.prototype.copy.call(o, s), o.color.copy(s.color), o.map = s.map, o.sizeAttenuation = !1, this.cache.add(a, o)), s = o;
    } else if (e.isLine) {
      const a = "LineBasicMaterial:" + s.uuid;
      let o = this.cache.get(a);
      o || (o = new qe(), Y.prototype.copy.call(o, s), o.color.copy(s.color), o.map = s.map, this.cache.add(a, o)), s = o;
    }
    if (n || i || r) {
      let a = "ClonedMaterial:" + s.uuid + ":";
      n && (a += "derivative-tangents:"), i && (a += "vertex-colors:"), r && (a += "flat-shading:");
      let o = this.cache.get(a);
      o || (o = s.clone(), i && (o.vertexColors = !0), r && (o.flatShading = !0), n && (o.normalScale && (o.normalScale.y *= -1), o.clearcoatNormalScale && (o.clearcoatNormalScale.y *= -1)), this.cache.add(a, o), this.associations.set(o, this.associations.get(s))), s = o;
    }
    e.material = s;
  }
  getMaterialType() {
    return V;
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#materials
   *
   * @private
   * @param {number} materialIndex
   * @return {Promise<Material>}
   */
  loadMaterial(e) {
    const t = this, s = this.json, n = this.extensions, i = s.materials[e];
    let r;
    const a = {}, o = i.extensions || {}, c = [];
    if (o[g.KHR_MATERIALS_UNLIT]) {
      const l = n[g.KHR_MATERIALS_UNLIT];
      r = l.getMaterialType(), c.push(l.extendParams(a, i, t));
    } else {
      const l = i.pbrMetallicRoughness || {};
      if (a.color = new P(1, 1, 1), a.opacity = 1, Array.isArray(l.baseColorFactor)) {
        const f = l.baseColorFactor;
        a.color.setRGB(f[0], f[1], f[2], O), a.opacity = f[3];
      }
      l.baseColorTexture !== void 0 && c.push(t.assignTexture(a, "map", l.baseColorTexture, K)), a.metalness = l.metallicFactor !== void 0 ? l.metallicFactor : 1, a.roughness = l.roughnessFactor !== void 0 ? l.roughnessFactor : 1, l.metallicRoughnessTexture !== void 0 && (c.push(t.assignTexture(a, "metalnessMap", l.metallicRoughnessTexture)), c.push(t.assignTexture(a, "roughnessMap", l.metallicRoughnessTexture))), r = this._invokeOne(function(f) {
        return f.getMaterialType && f.getMaterialType(e);
      }), c.push(Promise.all(this._invokeAll(function(f) {
        return f.extendMaterialParams && f.extendMaterialParams(e, a);
      })));
    }
    i.doubleSided === !0 && (a.side = We);
    const u = i.alphaMode || Q.OPAQUE;
    if (u === Q.BLEND ? (a.transparent = !0, a.depthWrite = !1) : (a.transparent = !1, u === Q.MASK && (a.alphaTest = i.alphaCutoff !== void 0 ? i.alphaCutoff : 0.5)), i.normalTexture !== void 0 && r !== B && (c.push(t.assignTexture(a, "normalMap", i.normalTexture)), a.normalScale = new Ae(1, 1), i.normalTexture.scale !== void 0)) {
      const l = i.normalTexture.scale;
      a.normalScale.set(l, l);
    }
    if (i.occlusionTexture !== void 0 && r !== B && (c.push(t.assignTexture(a, "aoMap", i.occlusionTexture)), i.occlusionTexture.strength !== void 0 && (a.aoMapIntensity = i.occlusionTexture.strength)), i.emissiveFactor !== void 0 && r !== B) {
      const l = i.emissiveFactor;
      a.emissive = new P().setRGB(l[0], l[1], l[2], O);
    }
    return i.emissiveTexture !== void 0 && r !== B && c.push(t.assignTexture(a, "emissiveMap", i.emissiveTexture, K)), Promise.all(c).then(function() {
      const l = new r(a);
      return i.name && (l.name = i.name), b(l, i), t.associations.set(l, { materials: e }), i.extensions && F(n, l, i), l;
    });
  }
  /**
   * When Object3D instances are targeted by animation, they need unique names.
   *
   * @private
   * @param {string} originalName
   * @return {string}
   */
  createUniqueName(e) {
    const t = Ye.sanitizeNodeName(e || "");
    return t in this.nodeNamesUsed ? t + "_" + ++this.nodeNamesUsed[t] : (this.nodeNamesUsed[t] = 0, t);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#geometry
   *
   * Creates BufferGeometries from primitives.
   *
   * @private
   * @param {Array<GLTF.Primitive>} primitives
   * @return {Promise<Array<BufferGeometry>>}
   */
  loadGeometries(e) {
    const t = this, s = this.extensions, n = this.primitiveCache;
    function i(a) {
      return s[g.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a, t).then(function(o) {
        return ge(o, a, t);
      });
    }
    const r = [];
    for (let a = 0, o = e.length; a < o; a++) {
      const c = e[a], u = qt(c), l = n[u];
      if (l)
        r.push(l.promise);
      else {
        let f;
        c.extensions && c.extensions[g.KHR_DRACO_MESH_COMPRESSION] ? f = i(c) : f = ge(new Me(), c, t), c.mode === y.TRIANGLE_STRIP ? f = f.then((h) => de(h, xe)) : c.mode === y.TRIANGLE_FAN && (f = f.then((h) => de(h, Z))), n[u] = { primitive: c, promise: f }, r.push(f);
      }
    }
    return Promise.all(r);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#meshes
   *
   * @private
   * @param {number} meshIndex
   * @return {Promise<Group|Mesh|SkinnedMesh|Line|Points>}
   */
  loadMesh(e) {
    const t = this, s = this.json, n = this.extensions, i = s.meshes[e], r = i.primitives, a = [];
    for (let o = 0, c = r.length; o < c; o++) {
      const u = r[o].material === void 0 ? Vt(this.cache) : this.getDependency("material", r[o].material);
      a.push(u);
    }
    return a.push(t.loadGeometries(r)), Promise.all(a).then(async function(o) {
      const c = o.slice(0, o.length - 1), u = o[o.length - 1], l = [];
      for (let h = 0, p = u.length; h < p; h++) {
        const T = u[h], m = r[h];
        let R;
        const M = c[h];
        if (m.mode === y.TRIANGLES || m.mode === y.TRIANGLE_STRIP || m.mode === y.TRIANGLE_FAN || m.mode === void 0) {
          const A = i.isSkinnedMesh === !0, x = T.hasAttribute("skinIndex") && T.hasAttribute("skinWeight");
          A && x === !1 && console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."), R = A && x ? new Je(T, M) : new N(T, M), R.isSkinnedMesh === !0 && R.normalizeSkinWeights();
        } else if (m.mode === y.LINES)
          R = new Qe(T, M);
        else if (m.mode === y.LINE_STRIP)
          R = new $e(T, M);
        else if (m.mode === y.LINE_LOOP)
          R = new Ze(T, M);
        else if (m.mode === y.POINTS)
          R = new et(T, M);
        else
          throw new Error("THREE.GLTFLoader: Primitive mode unsupported: " + m.mode);
        Object.keys(R.geometry.morphAttributes).length > 0 && zt(R, i), R.name = t.createUniqueName(i.name || "mesh_" + e), b(R, i), m.extensions && F(n, R, m), t.assignFinalMaterial(R), l.push(R);
      }
      for (let h = 0, p = l.length; h < p; h++)
        t.associations.set(l[h], {
          meshes: e,
          primitives: h
        });
      if (l.length === 1)
        return i.extensions && F(n, l[0], i), l[0];
      const f = new j();
      i.extensions && F(n, f, i), t.associations.set(f, { meshes: e });
      for (let h = 0, p = l.length; h < p; h++)
        f.add(l[h]);
      return f;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#cameras
   *
   * @private
   * @param {number} cameraIndex
   * @return {Promise<Camera>|undefined}
   */
  loadCamera(e) {
    let t;
    const s = this.json.cameras[e], n = s[s.type];
    if (!n) {
      console.warn("THREE.GLTFLoader: Missing camera parameters.");
      return;
    }
    return s.type === "perspective" ? t = new tt(nt.radToDeg(n.yfov), n.aspectRatio || 1, n.znear || 1, n.zfar || 2e6) : s.type === "orthographic" && (t = new st(-n.xmag, n.xmag, n.ymag, -n.ymag, n.znear, n.zfar)), s.name && (t.name = this.createUniqueName(s.name)), b(t, s), Promise.resolve(t);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#skins
   *
   * @private
   * @param {number} skinIndex
   * @return {Promise<Skeleton>}
   */
  loadSkin(e) {
    const t = this.json.skins[e], s = [];
    for (let n = 0, i = t.joints.length; n < i; n++)
      s.push(this._loadNodeShallow(t.joints[n]));
    return t.inverseBindMatrices !== void 0 ? s.push(this.getDependency("accessor", t.inverseBindMatrices)) : s.push(null), Promise.all(s).then(function(n) {
      const i = n.pop(), r = n, a = [], o = [];
      for (let c = 0, u = r.length; c < u; c++) {
        const l = r[c];
        if (l) {
          a.push(l);
          const f = new X();
          i !== null && f.fromArray(i.array, c * 16), o.push(f);
        } else
          console.warn('THREE.GLTFLoader: Joint "%s" could not be found.', t.joints[c]);
      }
      return new it(a, o);
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#animations
   *
   * @private
   * @param {number} animationIndex
   * @return {Promise<AnimationClip>}
   */
  loadAnimation(e) {
    const t = this.json, s = this, n = t.animations[e], i = n.name ? n.name : "animation_" + e, r = [], a = [], o = [], c = [], u = [];
    for (let l = 0, f = n.channels.length; l < f; l++) {
      const h = n.channels[l], p = n.samplers[h.sampler], T = h.target, m = T.node, R = n.parameters !== void 0 ? n.parameters[p.input] : p.input, M = n.parameters !== void 0 ? n.parameters[p.output] : p.output;
      T.node !== void 0 && (r.push(this.getDependency("node", m)), a.push(this.getDependency("accessor", R)), o.push(this.getDependency("accessor", M)), c.push(p), u.push(T));
    }
    return Promise.all([
      Promise.all(r),
      Promise.all(a),
      Promise.all(o),
      Promise.all(c),
      Promise.all(u)
    ]).then(function(l) {
      const f = l[0], h = l[1], p = l[2], T = l[3], m = l[4], R = [];
      for (let A = 0, x = f.length; A < x; A++) {
        const w = f[A], L = h[A], E = p[A], S = T[A], H = m[A];
        if (w === void 0) continue;
        w.updateMatrix && w.updateMatrix();
        const z = s._createAnimationTracks(w, L, E, S, H);
        if (z)
          for (let q = 0; q < z.length; q++)
            R.push(z[q]);
      }
      const M = new rt(i, void 0, R);
      return b(M, n), M;
    });
  }
  createNodeMesh(e) {
    const t = this.json, s = this, n = t.nodes[e];
    return n.mesh === void 0 ? null : s.getDependency("mesh", n.mesh).then(function(i) {
      const r = s._getNodeRef(s.meshCache, n.mesh, i);
      return n.weights !== void 0 && r.traverse(function(a) {
        if (a.isMesh)
          for (let o = 0, c = n.weights.length; o < c; o++)
            a.morphTargetInfluences[o] = n.weights[o];
      }), r;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#nodes-and-hierarchy
   *
   * @private
   * @param {number} nodeIndex
   * @return {Promise<Object3D>}
   */
  loadNode(e) {
    const t = this.json, s = this, n = t.nodes[e], i = s._loadNodeShallow(e), r = [], a = n.children || [];
    for (let c = 0, u = a.length; c < u; c++)
      r.push(s.getDependency("node", a[c]));
    const o = n.skin === void 0 ? Promise.resolve(null) : s.getDependency("skin", n.skin);
    return Promise.all([
      i,
      Promise.all(r),
      o
    ]).then(function(c) {
      const u = c[0], l = c[1], f = c[2];
      f !== null && u.traverse(function(h) {
        h.isSkinnedMesh && h.bind(f, Yt);
      });
      for (let h = 0, p = l.length; h < p; h++)
        u.add(l[h]);
      if (u.userData.pivot !== void 0 && l.length > 0) {
        const h = u.userData.pivot, p = l[0];
        u.pivot = new k().fromArray(h), u.position.x -= h[0], u.position.y -= h[1], u.position.z -= h[2], p.position.set(0, 0, 0), delete u.userData.pivot;
      }
      return u;
    });
  }
  // ._loadNodeShallow() parses a single node.
  // skin and child nodes are created and added in .loadNode() (no '_' prefix).
  _loadNodeShallow(e) {
    const t = this.json, s = this.extensions, n = this;
    if (this.nodeCache[e] !== void 0)
      return this.nodeCache[e];
    const i = t.nodes[e], r = i.name ? n.createUniqueName(i.name) : "", a = [], o = n._invokeOne(function(c) {
      return c.createNodeMesh && c.createNodeMesh(e);
    });
    return o && a.push(o), i.camera !== void 0 && a.push(n.getDependency("camera", i.camera).then(function(c) {
      return n._getNodeRef(n.cameraCache, i.camera, c);
    })), n._invokeAll(function(c) {
      return c.createNodeAttachment && c.createNodeAttachment(e);
    }).forEach(function(c) {
      a.push(c);
    }), this.nodeCache[e] = Promise.all(a).then(function(c) {
      let u;
      if (i.isBone === !0 ? u = new ot() : c.length > 1 ? u = new j() : c.length === 1 ? u = c[0] : u = new ie(), u !== c[0])
        for (let l = 0, f = c.length; l < f; l++)
          u.add(c[l]);
      if (i.name && (u.userData.name = i.name, u.name = r), b(u, i), i.extensions && F(s, u, i), i.matrix !== void 0) {
        const l = new X();
        l.fromArray(i.matrix), u.applyMatrix4(l);
      } else
        i.translation !== void 0 && u.position.fromArray(i.translation), i.rotation !== void 0 && u.quaternion.fromArray(i.rotation), i.scale !== void 0 && u.scale.fromArray(i.scale);
      if (!n.associations.has(u))
        n.associations.set(u, {});
      else if (i.mesh !== void 0 && n.meshCache.refs[i.mesh] > 1) {
        const l = n.associations.get(u);
        n.associations.set(u, { ...l });
      }
      return n.associations.get(u).nodes = e, u;
    }), this.nodeCache[e];
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#scenes
   *
   * @private
   * @param {number} sceneIndex
   * @return {Promise<Group>}
   */
  loadScene(e) {
    const t = this.extensions, s = this.json.scenes[e], n = this, i = new j();
    s.name && (i.name = n.createUniqueName(s.name)), b(i, s), s.extensions && F(t, i, s);
    const r = s.nodes || [], a = [];
    for (let o = 0, c = r.length; o < c; o++)
      a.push(n.getDependency("node", r[o]));
    return Promise.all(a).then(function(o) {
      for (let u = 0, l = o.length; u < l; u++) {
        const f = o[u];
        f.parent !== null ? i.add(Tt(f)) : i.add(f);
      }
      const c = (u) => {
        const l = /* @__PURE__ */ new Map();
        for (const [f, h] of n.associations)
          (f instanceof Y || f instanceof oe) && l.set(f, h);
        return u.traverse((f) => {
          const h = n.associations.get(f);
          h != null && l.set(f, h);
        }), l;
      };
      return n.associations = c(i), i;
    });
  }
  _createAnimationTracks(e, t, s, n, i) {
    const r = [], a = e.name ? e.name : e.uuid, o = [];
    function c(h) {
      h.morphTargetInfluences && o.push(h.name ? h.name : h.uuid);
    }
    C[i.path] === C.weights ? (c(e), e.isGroup && e.children.forEach(c)) : o.push(a);
    let u;
    switch (C[i.path]) {
      case C.weights:
        u = ce;
        break;
      case C.rotation:
        u = ue;
        break;
      case C.translation:
      case C.scale:
        u = ae;
        break;
      default:
        s.itemSize === 1 ? u = ce : u = ae;
        break;
    }
    const l = n.interpolation !== void 0 ? jt[n.interpolation] : Se, f = this._getArrayFromAccessor(s);
    for (let h = 0, p = o.length; h < p; h++) {
      const T = new u(
        o[h] + "." + C[i.path],
        t.array,
        f,
        l
      );
      n.interpolation === "CUBICSPLINE" && this._createCubicSplineTrackInterpolant(T), r.push(T);
    }
    return r;
  }
  _getArrayFromAccessor(e) {
    let t = e.array;
    if (e.normalized) {
      const s = se(t.constructor), n = new Float32Array(t.length);
      for (let i = 0, r = t.length; i < r; i++)
        n[i] = t[i] * s;
      t = n;
    }
    return t;
  }
  _createCubicSplineTrackInterpolant(e) {
    e.createInterpolant = function(s) {
      const n = this instanceof ue ? Kt : Ie;
      return new n(this.times, this.values, this.getValueSize() / 3, s);
    }, e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0;
  }
}
function Qt(d, e, t) {
  const s = e.attributes, n = new dt();
  if (s.POSITION !== void 0) {
    const a = t.json.accessors[s.POSITION], o = a.min, c = a.max;
    if (o !== void 0 && c !== void 0) {
      if (n.set(
        new k(o[0], o[1], o[2]),
        new k(c[0], c[1], c[2])
      ), a.normalized) {
        const u = se(U[a.componentType]);
        n.min.multiplyScalar(u), n.max.multiplyScalar(u);
      }
    } else {
      console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      return;
    }
  } else
    return;
  const i = e.targets;
  if (i !== void 0) {
    const a = new k(), o = new k();
    for (let c = 0, u = i.length; c < u; c++) {
      const l = i[c];
      if (l.POSITION !== void 0) {
        const f = t.json.accessors[l.POSITION], h = f.min, p = f.max;
        if (h !== void 0 && p !== void 0) {
          if (o.setX(Math.max(Math.abs(h[0]), Math.abs(p[0]))), o.setY(Math.max(Math.abs(h[1]), Math.abs(p[1]))), o.setZ(Math.max(Math.abs(h[2]), Math.abs(p[2]))), f.normalized) {
            const T = se(U[f.componentType]);
            o.multiplyScalar(T);
          }
          a.max(o);
        } else
          console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      }
    }
    n.expandByVector(a);
  }
  d.boundingBox = n;
  const r = new ft();
  n.getCenter(r.center), r.radius = n.min.distanceTo(n.max) / 2, d.boundingSphere = r;
}
function ge(d, e, t) {
  const s = e.attributes, n = [];
  function i(r, a) {
    return t.getDependency("accessor", r).then(function(o) {
      d.setAttribute(a, o);
    });
  }
  for (const r in s) {
    const a = ne[r] || r.toLowerCase();
    a in d.attributes || n.push(i(s[r], a));
  }
  if (e.indices !== void 0 && !d.index) {
    const r = t.getDependency("accessor", e.indices).then(function(a) {
      d.setIndex(a);
    });
    n.push(r);
  }
  return le.workingColorSpace !== O && "COLOR_0" in s && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${le.workingColorSpace}" not supported.`), b(d, e), Qt(d, e, t), Promise.all(n).then(function() {
    return e.targets !== void 0 ? Xt(d, e.targets, t) : d;
  });
}
const $t = 1179937895, Zt = 1313821514;
function en(d) {
  let e;
  if (d.byteLength >= 4 && new DataView(d).getUint32(0, !0) === $t) {
    if (d.byteLength < 20) throw new Error("Invalid GLB file: the header is truncated");
    const n = new DataView(d), i = n.getUint32(4, !0);
    if (i !== 2) throw new Error(`Unsupported GLB version: ${i} (only version 2 is supported)`);
    if (n.getUint32(8, !0) > d.byteLength) throw new Error("Invalid GLB file: the file is truncated");
    const r = n.getUint32(12, !0);
    if (n.getUint32(16, !0) !== Zt || 20 + r > d.byteLength)
      throw new Error("Invalid GLB file: the JSON chunk is missing or truncated");
    e = new TextDecoder().decode(new Uint8Array(d, 20, r));
  } else
    e = new TextDecoder().decode(d);
  let t;
  try {
    t = JSON.parse(e);
  } catch {
    throw new Error("Invalid glTF file: it is neither a GLB nor a glTF JSON document");
  }
  const s = t?.asset?.version;
  if (typeof s != "string" || !s.startsWith("2"))
    throw new Error(`Unsupported glTF version: ${String(s)} (only glTF 2.0 is supported)`);
  return t;
}
function tn(d) {
  if ((d.extensionsUsed ?? []).includes("KHR_draco_mesh_compression"))
    throw new Error("Unsupported glTF compression: Draco (KHR_draco_mesh_compression). Re-export the model without Draco, or with Meshopt");
  if ((d.extensionsRequired ?? []).includes("KHR_texture_basisu"))
    throw new Error("Unsupported glTF compression: KTX2 / Basis Universal textures (KHR_texture_basisu). Re-export the model with PNG or JPEG textures");
}
const nn = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp"
};
function sn(d) {
  const e = new URL(d);
  return e.protocol === "data:" || e.protocol === "blob:" ? "" : new URL(".", e).href;
}
async function on({ bytes: d, url: e, signal: t, readBinary: s }) {
  const n = en(d);
  tn(n);
  const i = sn(e), r = /* @__PURE__ */ new Map(), a = [...n.buffers ?? [], ...n.images ?? []];
  for (const c of a) {
    if (!c.uri || /^data:/i.test(c.uri)) continue;
    const u = D.resolveURL(c.uri, i);
    /^blob:|^data:/i.test(u) || r.set(u, c.mimeType);
  }
  const o = /* @__PURE__ */ new Map();
  try {
    await Promise.all([...r].map(async ([h, p]) => {
      const T = h.replace(/[?#].*$/s, "").split(".").pop()?.toLowerCase() ?? "", m = await s(new URL(h, e).href);
      o.set(h, URL.createObjectURL(new Blob([m], {
        type: p ?? nn[T] ?? "application/octet-stream"
      })));
    })), t.throwIfAborted();
    const c = new Rt(new ht().setURLModifier((h) => o.get(h) ?? h));
    if ((n.extensionsUsed ?? []).includes("EXT_meshopt_compression")) {
      const { MeshoptDecoder: h } = await import("./meshopt_decoder.module-BeLT0s46.js");
      await h.ready, c.setMeshoptDecoder(h);
    }
    t.throwIfAborted();
    const u = await c.parseAsync(d, i), l = new j().add(u.scene), f = /* @__PURE__ */ new Set();
    return l.traverse((h) => {
      if (h instanceof N)
        for (const p of Array.isArray(h.material) ? h.material : [h.material]) f.add(p);
    }), { object: l, materials: f };
  } finally {
    for (const c of o.values()) URL.revokeObjectURL(c);
  }
}
function an(d) {
  const e = new gt(), t = new pt(d);
  try {
    const s = t.fromScene(e, 0.04, 0.1, 100, { size: 64 });
    return d.toneMapping = mt, d.toneMappingExposure = 1, { texture: s.texture, dispose: () => s.dispose() };
  } finally {
    t.dispose(), e.traverse((s) => s.isInstancedMesh && s.dispose()), e.dispose();
  }
}
export {
  an as createEnvironment,
  on as loadGltf,
  en as readGltfJson
};
