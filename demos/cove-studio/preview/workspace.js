/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function La(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const o of e.split(",")) t[o] = 1;
  return (o) => o in t;
}
const Ve = {}, qo = [], Jt = () => {
}, dd = () => !1, li = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), si = (e) => e.startsWith("onUpdate:"), Je = Object.assign, Pa = (e, t) => {
  const o = e.indexOf(t);
  o > -1 && e.splice(o, 1);
}, xc = Object.prototype.hasOwnProperty, Ie = (e, t) => xc.call(e, t), le = Array.isArray, Io = (e) => yn(e) === "[object Map]", bo = (e) => yn(e) === "[object Set]", Al = (e) => yn(e) === "[object Date]", ke = (e) => typeof e == "function", We = (e) => typeof e == "string", jt = (e) => typeof e == "symbol", ze = (e) => e !== null && typeof e == "object", ud = (e) => (ze(e) || ke(e)) && ke(e.then) && ke(e.catch), cd = Object.prototype.toString, yn = (e) => cd.call(e), Sc = (e) => yn(e).slice(8, -1), fd = (e) => yn(e) === "[object Object]", Aa = (e) => We(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, jn = /* @__PURE__ */ La(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Oc = 1e4, di = (e) => {
  let t = /* @__PURE__ */ Object.create(null), o = 0;
  return ((n) => {
    const r = t[n];
    return r !== void 0 ? r : (++o > Oc && (t = /* @__PURE__ */ Object.create(null), o = 1), t[n] = e(n));
  });
}, _c = /-\w/g, vt = /* @__PURE__ */ di((e) => e.replace(_c, (t) => t.slice(1).toUpperCase())), Bc = /\B([A-Z])/g, zo = /* @__PURE__ */ di(
  (e) => e.replace(Bc, "-$1").toLowerCase()
), ui = /* @__PURE__ */ di((e) => e.charAt(0).toUpperCase() + e.slice(1)), Ii = /* @__PURE__ */ di((e) => e ? `on${ui(e)}` : ""), Ut = (e, t) => !Object.is(e, t), Nr = (e, ...t) => {
  for (let o = 0; o < e.length; o++)
    e[o](...t);
}, pd = (e, t, o, n = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: n,
    value: o
  });
}, _r = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, Tc = (e) => {
  const t = We(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let El;
const ci = () => El || (El = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Gt(e) {
  if (le(e)) {
    const t = {};
    for (let o = 0; o < e.length; o++) {
      const n = e[o], r = We(n) ? Ac(n) : Gt(n);
      if (r)
        for (const i in r)
          t[i] = r[i];
    }
    return t;
  } else if (We(e) || ze(e))
    return e;
}
const Ic = /;(?![^(]*\))/g, Lc = /:([^]+)/, Pc = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Ac(e) {
  const t = {};
  return e.replace(Pc, (o) => o.startsWith("/*") ? "" : o).split(Ic).forEach((o) => {
    if (o) {
      const n = o.split(Lc);
      n.length > 1 && (t[n[0].trim()] = n[1].trim());
    }
  }), t;
}
function et(e) {
  let t = "";
  if (We(e))
    t = e;
  else if (le(e))
    for (let o = 0; o < e.length; o++) {
      const n = et(e[o]);
      n && (t += n + " ");
    }
  else if (ze(e))
    for (const o in e)
      e[o] && (t += o + " ");
  return t.trim();
}
function Ec(e) {
  if (!e) return null;
  let { class: t, style: o } = e;
  return t && !We(t) && (e.class = et(t)), o && (e.style = Gt(o)), e;
}
const zc = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Rc = /* @__PURE__ */ La(zc);
function hd(e) {
  return !!e || e === "";
}
function Mc(e, t, o) {
  if (e.length !== t.length) return !1;
  let n = !0;
  for (let r = 0; n && r < e.length; r++)
    n = vo(e[r], t[r], o);
  return n;
}
function zl(e, t, o) {
  if (e.size !== t.size) return !1;
  const n = Array.from(t), r = new Uint8Array(n.length);
  for (const i of e) {
    let a = -1;
    for (let l = 0; l < n.length; l++)
      if (!r[l] && vo(i, n[l], o)) {
        a = l;
        break;
      }
    if (a < 0) return !1;
    r[a] = 1;
  }
  return !0;
}
function Dc(e, t, o) {
  let n = Io(e), r = Io(t);
  if (n || r || (n = bo(e), r = bo(t), n || r))
    return n && r ? zl(e, t, o) : !1;
  const i = Object.keys(e).length, a = Object.keys(t).length;
  if (i !== a)
    return !1;
  for (const l in e) {
    const s = Ie(e, l), d = Ie(t, l);
    if (s && !d || !s && d || !vo(e[l], t[l], o))
      return !1;
  }
  return Ml(e) === Ml(t);
}
function Rl(e, t, o, n) {
  o || (o = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [r, i] = o;
  if (r.has(e) || i.has(t))
    return r.get(e) === t && i.get(t) === e;
  r.set(e, t), i.set(t, e);
  const a = n(e, t, o);
  return r.delete(e), i.delete(t), a;
}
function vo(e, t, o) {
  if (e === t) return !0;
  let n = Al(e), r = Al(t);
  return n || r ? n && r ? e.getTime() === t.getTime() : !1 : (n = jt(e), r = jt(t), n || r ? e === t : (n = le(e), r = le(t), n || r ? n && r ? Rl(e, t, o, Mc) : !1 : (n = ze(e), r = ze(t), n || r ? !n || !r ? !1 : Rl(e, t, o, Dc) : String(e) === String(t))));
}
function Ea(e, t) {
  return e.findIndex((o) => vo(o, t));
}
function Ml(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? yn(e) : String(e);
}
const gd = (e) => !!(e && e.__v_isRef === !0), x = (e) => We(e) ? e : e == null ? "" : le(e) || ze(e) && (e.toString === cd || !ke(e.toString)) ? gd(e) ? x(e.value) : JSON.stringify(e, md, 2) : String(e), md = (e, t) => gd(t) ? md(e, t.value) : Io(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (o, [n, r], i) => (o[Li(n, i) + " =>"] = r, o),
    {}
  )
} : bo(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((o) => Li(o))
} : jt(t) ? Li(t) : ze(t) && !le(t) && !fd(t) ? String(t) : t, Li = (e, t = "") => {
  var o;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    jt(e) ? `Symbol(${(o = e.description) != null ? o : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ot;
class Fc {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && ot && (ot.active ? (this.parent = ot, this.index = (ot.scopes || (ot.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, o;
      if (this.scopes) {
        const n = this.scopes.slice();
        for (t = 0, o = n.length; t < o; t++)
          n[t].pause();
      }
      for (t = 0, o = this.effects.length; t < o; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, o;
      if (this.scopes) {
        const r = this.scopes.slice();
        for (t = 0, o = r.length; t < o; t++)
          r[t].resume();
      }
      const n = this.effects.slice();
      for (t = 0, o = n.length; t < o; t++)
        n[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const o = ot;
      try {
        return ot = this, t();
      } finally {
        ot = o;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = ot, ot = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (ot === this)
        ot = this.prevScope;
      else {
        let t = ot;
        for (; t; ) {
          if (t.prevScope === this) {
            t.prevScope = this.prevScope;
            break;
          }
          t = t.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(t) {
    if (this._active) {
      this._active = !1;
      let o, n;
      for (o = 0, n = this.effects.length; o < n; o++)
        this.effects[o].stop();
      for (this.effects.length = 0, o = 0, n = this.cleanups.length; o < n; o++)
        this.cleanups[o]();
      if (this.cleanups.length = 0, this.scopes) {
        const r = this.scopes.slice();
        for (o = 0, n = r.length; o < n; o++)
          r[o].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const r = this.parent.scopes.pop();
        r && r !== this && (this.parent.scopes[this.index] = r, r.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function jc() {
  return ot;
}
let He;
const Pi = /* @__PURE__ */ new WeakSet();
class bd {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ot && (ot.active ? ot.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Pi.has(this) && (Pi.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || yd(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Dl(this), kd(this);
    const t = He, o = Ft;
    He = this, Ft = !0;
    try {
      return this.fn();
    } finally {
      wd(this), He = t, Ft = o, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Ma(t);
      this.deps = this.depsTail = void 0, Dl(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Pi.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Gi(this) && this.run();
  }
  get dirty() {
    return Gi(this);
  }
}
let vd = 0, Vn, Nn;
function yd(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Nn, Nn = e;
    return;
  }
  e.next = Vn, Vn = e;
}
function za() {
  vd++;
}
function Ra() {
  if (--vd > 0)
    return;
  if (Nn) {
    let t = Nn;
    for (Nn = void 0; t; ) {
      const o = t.next;
      t.next = void 0, t.flags &= -9, t = o;
    }
  }
  let e;
  for (; Vn; ) {
    let t = Vn;
    for (Vn = void 0; t; ) {
      const o = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (n) {
          e || (e = n);
        }
      t = o;
    }
  }
  if (e) throw e;
}
function kd(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function wd(e) {
  let t, o = e.depsTail, n = o;
  for (; n; ) {
    const r = n.prevDep;
    n.version === -1 ? (n === o && (o = r), Ma(n), Vc(n)) : t = n, n.dep.activeLink = n.prevActiveLink, n.prevActiveLink = void 0, n = r;
  }
  e.deps = t, e.depsTail = o;
}
function Gi(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Cd(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Cd(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Xn) || (e.globalVersion = Xn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Gi(e))))
    return;
  e.flags |= 2;
  const t = e.dep, o = He, n = Ft;
  He = e, Ft = !0;
  try {
    kd(e);
    const r = e.fn(e._value);
    (t.version === 0 || Ut(r, e._value)) && (e.flags |= 128, e._value = r, t.version++);
  } catch (r) {
    throw t.version++, r;
  } finally {
    He = o, Ft = n, wd(e), e.flags &= -3;
  }
}
function Ma(e, t = !1) {
  const { dep: o, prevSub: n, nextSub: r } = e;
  if (n && (n.nextSub = r, e.prevSub = void 0), r && (r.prevSub = n, e.nextSub = void 0), o.subs === e && (o.subs = n, !n && o.computed)) {
    o.computed.flags &= -5;
    for (let i = o.computed.deps; i; i = i.nextDep)
      Ma(i, !0);
  }
  !t && !--o.sc && o.map && o.map.delete(o.key);
}
function Vc(e) {
  const { prevDep: t, nextDep: o } = e;
  t && (t.nextDep = o, e.prevDep = void 0), o && (o.prevDep = t, e.nextDep = void 0);
}
let Ft = !0;
const $d = [];
function eo() {
  $d.push(Ft), Ft = !1;
}
function to() {
  const e = $d.pop();
  Ft = e === void 0 ? !0 : e;
}
function Dl(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const o = He;
    He = void 0;
    try {
      t();
    } finally {
      He = o;
    }
  }
}
let Xn = 0;
class Nc {
  constructor(t, o) {
    this.sub = t, this.dep = o, this.version = o.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Da {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!He || !Ft || He === this.computed)
      return;
    let o = this.activeLink;
    if (o === void 0 || o.sub !== He)
      o = this.activeLink = new Nc(He, this), He.deps ? (o.prevDep = He.depsTail, He.depsTail.nextDep = o, He.depsTail = o) : He.deps = He.depsTail = o, xd(o);
    else if (o.version === -1 && (o.version = this.version, o.nextDep)) {
      const n = o.nextDep;
      n.prevDep = o.prevDep, o.prevDep && (o.prevDep.nextDep = n), o.prevDep = He.depsTail, o.nextDep = void 0, He.depsTail.nextDep = o, He.depsTail = o, He.deps === o && (He.deps = n);
    }
    return o;
  }
  trigger(t) {
    this.version++, Xn++, this.notify(t);
  }
  notify(t) {
    za();
    try {
      for (let o = this.subs; o; o = o.prevSub)
        o.sub.notify() && o.sub.dep.notify();
    } finally {
      Ra();
    }
  }
}
function xd(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let n = t.deps; n; n = n.nextDep)
        xd(n);
    }
    const o = e.dep.subs;
    o !== e && (e.prevSub = o, o && (o.nextSub = e)), e.dep.subs = e;
  }
}
const qi = /* @__PURE__ */ new WeakMap(), Zo = /* @__PURE__ */ Symbol(
  ""
), Yi = /* @__PURE__ */ Symbol(
  ""
), Jn = /* @__PURE__ */ Symbol(
  ""
);
function dt(e, t, o) {
  if (Ft && He) {
    let n = qi.get(e);
    n || qi.set(e, n = /* @__PURE__ */ new Map());
    let r = n.get(o);
    r || (n.set(o, r = new Da()), r.map = n, r.key = o), r.track();
  }
}
function po(e, t, o, n, r, i) {
  const a = qi.get(e);
  if (!a) {
    Xn++;
    return;
  }
  const l = (s) => {
    s && s.trigger();
  };
  if (za(), t === "clear")
    a.forEach(l);
  else {
    const s = le(e), d = s && Aa(o);
    if (s && o === "length") {
      const u = Number(n);
      a.forEach((c, g) => {
        (g === "length" || g === Jn || !jt(g) && g >= u) && l(c);
      });
    } else
      switch ((o !== void 0 || a.has(void 0)) && l(a.get(o)), d && l(a.get(Jn)), t) {
        case "add":
          s ? d && l(a.get("length")) : (l(a.get(Zo)), Io(e) && l(a.get(Yi)));
          break;
        case "delete":
          s || (l(a.get(Zo)), Io(e) && l(a.get(Yi)));
          break;
        case "set":
          Io(e) && l(a.get(Zo));
          break;
      }
  }
  Ra();
}
function an(e) {
  const t = /* @__PURE__ */ Le(e);
  return t === e || (dt(t, "iterate", Jn), /* @__PURE__ */ At(e)) ? t : /* @__PURE__ */ oo(e) ? /* @__PURE__ */ Lo(e) ? t.map((o) => Po(Et(o))) : t.map(Po) : t.map(Et);
}
function fi(e) {
  return dt(e = /* @__PURE__ */ Le(e), "iterate", Jn), e;
}
function Ht(e, t) {
  return /* @__PURE__ */ oo(e) ? Po(/* @__PURE__ */ Lo(e) ? Et(t) : t) : Et(t);
}
const Hc = {
  __proto__: null,
  [Symbol.iterator]() {
    return Ai(this, Symbol.iterator, (e) => Ht(this, e));
  },
  concat(...e) {
    return an(this).concat(
      ...e.map((t) => le(t) ? an(t) : t)
    );
  },
  entries() {
    return Ai(this, "entries", (e) => (e[1] = Ht(this, e[1]), e));
  },
  every(e, t) {
    return ao(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return ao(
      this,
      "filter",
      e,
      t,
      (o) => o.map((n) => Ht(this, n)),
      arguments
    );
  },
  find(e, t) {
    return ao(
      this,
      "find",
      e,
      t,
      (o) => Ht(this, o),
      arguments
    );
  },
  findIndex(e, t) {
    return ao(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return ao(
      this,
      "findLast",
      e,
      t,
      (o) => Ht(this, o),
      arguments
    );
  },
  findLastIndex(e, t) {
    return ao(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return ao(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Ei(this, "includes", e);
  },
  indexOf(...e) {
    return Ei(this, "indexOf", e);
  },
  join(e) {
    return an(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Ei(this, "lastIndexOf", e);
  },
  map(e, t) {
    return ao(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return On(this, "pop");
  },
  push(...e) {
    return On(this, "push", e);
  },
  reduce(e, ...t) {
    return jl(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return jl(this, "reduceRight", e, t);
  },
  shift() {
    return On(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return ao(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return On(this, "splice", e);
  },
  toReversed() {
    return an(this).toReversed();
  },
  toSorted(e) {
    return an(this).toSorted(e);
  },
  toSpliced(...e) {
    return an(this).toSpliced(...e);
  },
  unshift(...e) {
    return On(this, "unshift", e);
  },
  values() {
    return Ai(this, "values", (e) => Ht(this, e));
  }
};
function Ai(e, t, o) {
  const n = fi(e), r = n[t], i = r.call(n);
  if (n !== e && !/* @__PURE__ */ At(e)) {
    if (i[Symbol.toStringTag] === "Array Iterator") {
      const a = Object.create(Object.getPrototypeOf(i));
      return a.next = () => Fl(i.next(), o), r !== Sd[t] && Object.defineProperties(a, {
        return: {
          get() {
            const l = i.return;
            return typeof l == "function" ? l.bind(i) : l;
          }
        },
        throw: {
          get() {
            const l = i.throw;
            return typeof l == "function" ? l.bind(i) : l;
          }
        }
      }), a;
    }
    i._next = i.next, i.next = () => Fl(i._next(), o);
  }
  return i;
}
function Fl(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Sd = Array.prototype;
function ao(e, t, o, n, r, i) {
  const a = fi(e), l = a !== e && !/* @__PURE__ */ At(e), s = a[t];
  if (s !== Sd[t]) {
    const c = s.apply(e, i);
    return l ? Et(c) : c;
  }
  let d = o;
  a !== e && (l ? d = function(c, g) {
    return o.call(this, Ht(e, c), g, e);
  } : o.length > 2 && (d = function(c, g) {
    return o.call(this, c, g, e);
  }));
  const u = s.call(a, d, n);
  return l && r ? r(u) : u;
}
function jl(e, t, o, n) {
  const r = fi(e), i = r !== e && !/* @__PURE__ */ At(e);
  let a = o, l = !1;
  r !== e && (i ? (l = n.length === 0, a = function(d, u, c) {
    return l && (l = !1, d = Ht(e, d)), o.call(this, d, Ht(e, u), c, e);
  }) : o.length > 3 && (a = function(d, u, c) {
    return o.call(this, d, u, c, e);
  }));
  const s = r[t](a, ...n);
  return l ? Ht(e, s) : s;
}
function Ei(e, t, o) {
  const n = /* @__PURE__ */ Le(e);
  dt(n, "iterate", Jn);
  const r = n[t](...o);
  return (r === -1 || r === !1) && /* @__PURE__ */ Va(o[0]) ? (o[0] = /* @__PURE__ */ Le(o[0]), n[t](...o)) : r;
}
function On(e, t, o = []) {
  eo(), za();
  const n = (/* @__PURE__ */ Le(e))[t].apply(e, o);
  return Ra(), to(), n;
}
const Wc = /* @__PURE__ */ La("__proto__,__v_isRef,__isVue"), Od = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(jt)
);
function Kc(e) {
  jt(e) || (e = String(e));
  const t = /* @__PURE__ */ Le(this);
  return dt(t, "has", e), t.hasOwnProperty(e);
}
class _d {
  constructor(t = !1, o = !1) {
    this._isReadonly = t, this._isShallow = o;
  }
  get(t, o, n) {
    if (o === "__v_skip") return t.__v_skip;
    const r = this._isReadonly, i = this._isShallow;
    if (o === "__v_isReactive")
      return !r;
    if (o === "__v_isReadonly")
      return r;
    if (o === "__v_isShallow")
      return i;
    if (o === "__v_raw")
      return n === (r ? i ? tf : Ld : i ? Id : Td).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(n) ? t : void 0;
    const a = le(t);
    if (!r) {
      let s;
      if (a && (s = Hc[o]))
        return s;
      if (o === "hasOwnProperty")
        return Kc;
    }
    const l = Reflect.get(
      t,
      o,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ ct(t) ? t : n
    );
    if ((jt(o) ? Od.has(o) : Wc(o)) || (r || dt(t, "get", o), i))
      return l;
    if (/* @__PURE__ */ ct(l)) {
      const s = a && Aa(o) ? l : l.value;
      return r && ze(s) ? /* @__PURE__ */ Ur(s) : s;
    }
    return ze(l) ? r ? /* @__PURE__ */ Ur(l) : /* @__PURE__ */ tn(l) : l;
  }
}
class Bd extends _d {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, o, n, r) {
    let i = t[o];
    const a = le(t) && Aa(o);
    if (!this._isShallow) {
      const d = /* @__PURE__ */ oo(i);
      if (!/* @__PURE__ */ At(n) && !/* @__PURE__ */ oo(n) && (i = /* @__PURE__ */ Le(i), n = /* @__PURE__ */ Le(n)), !a && /* @__PURE__ */ ct(i) && !/* @__PURE__ */ ct(n))
        return d || (i.value = n), !0;
    }
    const l = a ? Number(o) < t.length : Ie(t, o), s = Reflect.set(
      t,
      o,
      n,
      /* @__PURE__ */ ct(t) ? t : r
    );
    return t === /* @__PURE__ */ Le(r) && s && (l ? Ut(n, i) && po(t, "set", o, n) : po(t, "add", o, n)), s;
  }
  deleteProperty(t, o) {
    const n = Ie(t, o);
    t[o];
    const r = Reflect.deleteProperty(t, o);
    return r && n && po(t, "delete", o, void 0), r;
  }
  has(t, o) {
    const n = Reflect.has(t, o);
    return (!jt(o) || !Od.has(o)) && dt(t, "has", o), n;
  }
  ownKeys(t) {
    return dt(
      t,
      "iterate",
      le(t) ? "length" : Zo
    ), Reflect.ownKeys(t);
  }
}
class Uc extends _d {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, o) {
    return !0;
  }
  deleteProperty(t, o) {
    return !0;
  }
}
const Gc = /* @__PURE__ */ new Bd(), qc = /* @__PURE__ */ new Uc(), Yc = /* @__PURE__ */ new Bd(!0);
const Zi = (e) => e, Pr = (e) => Reflect.getPrototypeOf(e);
function Zc(e, t, o) {
  return function(...n) {
    const r = this.__v_raw, i = /* @__PURE__ */ Le(r), a = Io(i), l = e === "entries" || e === Symbol.iterator && a, s = e === "keys" && a, d = r[e](...n), u = o ? Zi : t ? Po : Et;
    return !t && dt(
      i,
      "iterate",
      s ? Yi : Zo
    ), Je(
      // inheriting all iterator properties
      Object.create(d),
      {
        // iterator protocol
        next() {
          const { value: c, done: g } = d.next();
          return g ? { value: c, done: g } : {
            value: l ? [u(c[0]), u(c[1])] : u(c),
            done: g
          };
        }
      }
    );
  };
}
function Ar(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Xc(e, t) {
  const o = {
    get(r) {
      const i = this.__v_raw, a = /* @__PURE__ */ Le(i), l = /* @__PURE__ */ Le(r);
      e || (Ut(r, l) && dt(a, "get", r), dt(a, "get", l));
      const { has: s } = Pr(a), d = t ? Zi : e ? Po : Et;
      if (s.call(a, r))
        return d(i.get(r));
      if (s.call(a, l))
        return d(i.get(l));
      i !== a && i.get(r);
    },
    get size() {
      const r = this.__v_raw;
      return !e && dt(/* @__PURE__ */ Le(r), "iterate", Zo), r.size;
    },
    has(r) {
      const i = this.__v_raw, a = /* @__PURE__ */ Le(i), l = /* @__PURE__ */ Le(r);
      return e || (Ut(r, l) && dt(a, "has", r), dt(a, "has", l)), r === l ? i.has(r) : i.has(r) || i.has(l);
    },
    forEach(r, i) {
      const a = this, l = a.__v_raw, s = /* @__PURE__ */ Le(l), d = t ? Zi : e ? Po : Et;
      return !e && dt(s, "iterate", Zo), l.forEach((u, c) => r.call(i, d(u), d(c), a));
    }
  };
  return Je(
    o,
    e ? {
      add: Ar("add"),
      set: Ar("set"),
      delete: Ar("delete"),
      clear: Ar("clear")
    } : {
      add(r) {
        const i = /* @__PURE__ */ Le(this), a = Pr(i), l = /* @__PURE__ */ Le(r), s = !t && !/* @__PURE__ */ At(r) && !/* @__PURE__ */ oo(r) ? l : r;
        return a.has.call(i, s) || Ut(r, s) && a.has.call(i, r) || Ut(l, s) && a.has.call(i, l) || (i.add(s), po(i, "add", s, s)), this;
      },
      set(r, i) {
        !t && !/* @__PURE__ */ At(i) && !/* @__PURE__ */ oo(i) && (i = /* @__PURE__ */ Le(i));
        const a = /* @__PURE__ */ Le(this), { has: l, get: s } = Pr(a);
        let d = l.call(a, r);
        d || (r = /* @__PURE__ */ Le(r), d = l.call(a, r));
        const u = s.call(a, r);
        return a.set(r, i), d ? Ut(i, u) && po(a, "set", r, i) : po(a, "add", r, i), this;
      },
      delete(r) {
        const i = /* @__PURE__ */ Le(this), { has: a, get: l } = Pr(i);
        let s = a.call(i, r);
        s || (r = /* @__PURE__ */ Le(r), s = a.call(i, r)), l && l.call(i, r);
        const d = i.delete(r);
        return s && po(i, "delete", r, void 0), d;
      },
      clear() {
        const r = /* @__PURE__ */ Le(this), i = r.size !== 0, a = r.clear();
        return i && po(
          r,
          "clear",
          void 0,
          void 0
        ), a;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((r) => {
    o[r] = Zc(r, e, t);
  }), o;
}
function Fa(e, t) {
  const o = Xc(e, t);
  return (n, r, i) => r === "__v_isReactive" ? !e : r === "__v_isReadonly" ? e : r === "__v_isShallow" ? t : r === "__v_raw" ? n : Reflect.get(
    Ie(o, r) && r in n ? o : n,
    r,
    i
  );
}
const Jc = {
  get: /* @__PURE__ */ Fa(!1, !1)
}, Qc = {
  get: /* @__PURE__ */ Fa(!1, !0)
}, ef = {
  get: /* @__PURE__ */ Fa(!0, !1)
};
const Td = /* @__PURE__ */ new WeakMap(), Id = /* @__PURE__ */ new WeakMap(), Ld = /* @__PURE__ */ new WeakMap(), tf = /* @__PURE__ */ new WeakMap();
function of(e) {
  switch (e) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
// @__NO_SIDE_EFFECTS__
function tn(e) {
  return /* @__PURE__ */ oo(e) ? e : ja(
    e,
    !1,
    Gc,
    Jc,
    Td
  );
}
// @__NO_SIDE_EFFECTS__
function nf(e) {
  return ja(
    e,
    !1,
    Yc,
    Qc,
    Id
  );
}
// @__NO_SIDE_EFFECTS__
function Ur(e) {
  return ja(
    e,
    !0,
    qc,
    ef,
    Ld
  );
}
function ja(e, t, o, n, r) {
  if (!ze(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const i = r.get(e);
  if (i)
    return i;
  const a = of(Sc(e));
  if (a === 0)
    return e;
  const l = new Proxy(
    e,
    a === 2 ? n : o
  );
  return r.set(e, l), l;
}
// @__NO_SIDE_EFFECTS__
function Lo(e) {
  return /* @__PURE__ */ oo(e) ? /* @__PURE__ */ Lo(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function oo(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function At(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Va(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Le(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Le(t) : e;
}
function rf(e) {
  return !Ie(e, "__v_skip") && Object.isExtensible(e) && pd(e, "__v_skip", !0), e;
}
const Et = (e) => ze(e) ? /* @__PURE__ */ tn(e) : e, Po = (e) => ze(e) ? /* @__PURE__ */ Ur(e) : e;
// @__NO_SIDE_EFFECTS__
function ct(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function ne(e) {
  return Pd(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Gr(e) {
  return Pd(e, !0);
}
function Pd(e, t) {
  return /* @__PURE__ */ ct(e) ? e : new af(e, t);
}
class af {
  constructor(t, o) {
    this.dep = new Da(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = o ? t : /* @__PURE__ */ Le(t), this._value = o ? t : Et(t), this.__v_isShallow = o;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const o = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ At(t) || /* @__PURE__ */ oo(t);
    t = n ? t : /* @__PURE__ */ Le(t), Ut(t, o) && (this._rawValue = t, this._value = n ? t : Et(t), this.dep.trigger());
  }
}
function p(e) {
  return /* @__PURE__ */ ct(e) ? e.value : e;
}
const lf = {
  get: (e, t, o) => t === "__v_raw" ? e : p(Reflect.get(e, t, o)),
  set: (e, t, o, n) => {
    const r = e[t];
    return /* @__PURE__ */ ct(r) && !/* @__PURE__ */ ct(o) ? (r.value = o, !0) : Reflect.set(e, t, o, n);
  }
};
function Ad(e) {
  return /* @__PURE__ */ Lo(e) ? e : new Proxy(e, lf);
}
class sf {
  constructor(t, o, n) {
    this.fn = t, this.setter = o, this._value = void 0, this.dep = new Da(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Xn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !o, this.isSSR = n;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    He !== this)
      return yd(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Cd(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function df(e, t, o = !1) {
  let n, r;
  return ke(e) ? n = e : (n = e.get, r = e.set), new sf(n, r, o);
}
const Er = {}, qr = /* @__PURE__ */ new WeakMap();
let No;
function uf(e, t = !1, o = No) {
  if (o) {
    let n = qr.get(o);
    n || qr.set(o, n = []), n.push(e);
  }
}
function cf(e, t, o = Ve) {
  const { immediate: n, deep: r, once: i, scheduler: a, augmentJob: l, call: s } = o, d = (B) => r ? B : /* @__PURE__ */ At(B) || r === !1 || r === 0 ? ho(B, 1) : ho(B);
  let u, c, g, y, O = !1, L = !1;
  if (/* @__PURE__ */ ct(e) ? (c = () => e.value, O = /* @__PURE__ */ At(e)) : /* @__PURE__ */ Lo(e) ? (c = () => d(e), O = !0) : le(e) ? (L = !0, O = e.some((B) => /* @__PURE__ */ Lo(B) || /* @__PURE__ */ At(B)), c = () => e.map((B) => {
    if (/* @__PURE__ */ ct(B))
      return B.value;
    if (/* @__PURE__ */ Lo(B))
      return d(B);
    if (ke(B))
      return s ? s(B, 2) : B();
  })) : ke(e) ? t ? c = s ? () => s(e, 2) : e : c = () => {
    if (g) {
      eo();
      try {
        g();
      } finally {
        to();
      }
    }
    const B = No;
    No = u;
    try {
      return s ? s(e, 3, [y]) : e(y);
    } finally {
      No = B;
    }
  } : c = Jt, t && r) {
    const B = c, M = r === !0 ? 1 / 0 : r;
    c = () => ho(B(), M);
  }
  const _ = jc(), j = () => {
    u.stop(), _ && _.active && Pa(_.effects, u);
  };
  if (i && t) {
    const B = t;
    t = (...M) => {
      try {
        return B(...M);
      } finally {
        j();
      }
    };
  }
  let F = L ? new Array(e.length).fill(Er) : Er;
  const q = (B) => {
    if (!(!(u.flags & 1) || !u.dirty && !B))
      if (t) {
        const M = u.run();
        if (B || r || O || (L ? M.some((H, $) => Ut(H, F[$])) : Ut(M, F))) {
          const H = No;
          eo();
          try {
            g && g(), No = u;
            const $ = [
              M,
              // pass undefined as the old value when it's changed for the first time
              F === Er ? void 0 : L && F[0] === Er ? [] : F,
              y
            ];
            F = M, s ? s(t, 3, $) : (
              // @ts-expect-error
              t(...$)
            );
          } finally {
            No = H, to();
          }
        }
      } else
        u.run();
  };
  return l && l(q), u = new bd(c), u.scheduler = a ? () => a(q, !1) : q, y = (B) => uf(B, !1, u), g = u.onStop = () => {
    const B = qr.get(u);
    if (B) {
      if (s)
        s(B, 4);
      else
        for (const M of B) M();
      qr.delete(u);
    }
  }, t ? n ? q(!0) : F = u.run() : a ? a(q.bind(null, !0), !0) : u.run(), j.pause = u.pause.bind(u), j.resume = u.resume.bind(u), j.stop = j, j;
}
function ho(e, t = 1 / 0, o) {
  if (t <= 0 || !ze(e) || e.__v_skip || (o = o || /* @__PURE__ */ new Map(), (o.get(e) || 0) >= t))
    return e;
  if (o.set(e, t), t--, /* @__PURE__ */ ct(e))
    ho(e.value, t, o);
  else if (le(e))
    for (let n = 0; n < e.length; n++)
      ho(e[n], t, o);
  else if (bo(e) || Io(e))
    e.forEach((n) => {
      ho(n, t, o);
    });
  else if (fd(e)) {
    for (const n in e)
      ho(e[n], t, o);
    for (const n of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, n) && ho(e[n], t, o);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Br(e, t, o, n) {
  try {
    return n ? e(...n) : e();
  } catch (r) {
    pi(r, t, o);
  }
}
function zt(e, t, o, n) {
  if (ke(e)) {
    const r = Br(e, t, o, n);
    return r && ud(r) && r.catch((i) => {
      pi(i, t, o, void 0, !0);
    }), r;
  }
  if (le(e)) {
    const r = [];
    for (let i = 0; i < e.length; i++)
      r.push(zt(e[i], t, o, n));
    return r;
  }
}
function pi(e, t, o, n = !0, r = !1) {
  const i = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: l } = t && t.appContext.config || Ve;
  if (t) {
    let s = t.parent;
    const d = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${o}`;
    for (; s; ) {
      const c = s.ec;
      if (c && !s.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!r || s.scope.active)) {
        for (let g = 0; g < c.length; g++)
          if (c[g](e, d, u) === !1)
            return;
      }
      s = s.parent;
    }
    if (a) {
      eo(), Br(a, null, 10, [
        e,
        d,
        u
      ]), to();
      return;
    }
  }
  ff(e, o, i, n, l);
}
function ff(e, t, o, n = !0, r = !1) {
  if (r)
    throw e;
  console.error(e);
}
const gt = [];
let Mt = -1;
const Wt = [];
let So = null, sn = 0;
const Ed = /* @__PURE__ */ Promise.resolve();
let Yr = null;
function wt(e) {
  const t = Yr || Ed;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function pf(e) {
  let t = Mt + 1, o = gt.length;
  for (; t < o; ) {
    const n = t + o >>> 1, r = gt[n], i = Qn(r);
    i < e || i === e && r.flags & 2 ? t = n + 1 : o = n;
  }
  return t;
}
function hi(e) {
  if (!(e.flags & 1)) {
    const t = Qn(e), o = gt[gt.length - 1];
    !o || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Qn(o) ? gt.push(e) : gt.splice(pf(t), 0, e), e.flags |= 1, zd();
  }
}
function zd() {
  Yr || (Yr = Ed.then(Dd));
}
function hf(e) {
  if (!le(e))
    So && e.id === -1 ? So.splice(sn + 1, 0, e) : e.flags & 1 || (Wt.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Wt.push(e[t]);
  zd();
}
function Rd(e, t, o, n = Mt + 1) {
  for (; n < gt.length; n++) {
    const r = gt[n];
    if (r && r.flags & 2) {
      if (e && r.id !== e.uid || t !== void 0 && !(r.id >= t))
        continue;
      gt.splice(n, 1), n = e ? n - 1 : Mt, r.flags & 4 && (r.flags &= -2), r(), r.flags & 4 || (r.flags &= -2);
    }
  }
}
function Md(e, t, o = 0) {
  if (Wt.length) {
    let n = Wt, r = 0;
    if (t) {
      n = [];
      for (let a = 0; a < Wt.length; a++) {
        const l = Wt[a];
        (l.i !== void 0 ? !l.i || l.i.uid < o : t.has(l)) ? Wt[r++] = l : n.push(l);
      }
    }
    const i = [...new Set(n)].sort((a, l) => Qn(a) - Qn(l));
    if (Wt.length = r, So) {
      for (let a = 0; a < i.length; a++)
        So.push(i[a]);
      return;
    }
    for (So = i, sn = 0; sn < So.length; sn++) {
      const a = So[sn];
      a.flags & 4 && (a.flags &= -2), a.flags & 8 || a(), a.flags &= -2;
    }
    So = null, sn = 0;
  }
}
let zi = !1;
function gf(e, t) {
  if (zi) {
    e();
    return;
  }
  const o = t === void 0 ? void 0 : new Set(Wt);
  e(), zi = !0;
  try {
    Rd(void 0, t), Md(void 0, o, t);
  } finally {
    zi = !1;
  }
}
const Qn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Dd(e) {
  try {
    for (Mt = 0; Mt < gt.length; Mt++) {
      const t = gt[Mt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Br(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Mt < gt.length; Mt++) {
      const t = gt[Mt];
      t && (t.flags &= -2);
    }
    Mt = -1, gt.length = 0, Md(), Yr = null, (gt.length || Wt.length) && Dd();
  }
}
let it = null, Fd = null;
function Zr(e) {
  const t = it;
  return it = e, Fd = e && e.type.__scopeId || null, t;
}
function ue(e, t = it, o) {
  if (!t || e._n)
    return e;
  const n = (...r) => {
    n._d && ei(-1);
    const i = Zr(t), a = go.length;
    let l;
    try {
      l = e(...r);
    } finally {
      for (let s = go.length; s > a; s--) qa();
      Zr(i), n._d && ei(1);
    }
    return l;
  };
  return n._n = !0, n._c = !0, n._d = !0, n;
}
function Xe(e, t) {
  if (it === null)
    return e;
  const o = yi(it), n = e.dirs || (e.dirs = []);
  for (let r = 0; r < t.length; r++) {
    let [i, a, l, s = Ve] = t[r];
    i && (ke(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && ho(a), n.push({
      dir: i,
      instance: o,
      value: a,
      oldValue: void 0,
      arg: l,
      modifiers: s
    }));
  }
  return e;
}
function Do(e, t, o, n) {
  let r = e;
  if (n === "beforeMount")
    e._mount = e;
  else if (n === "beforeUpdate") {
    const l = t && t._mount;
    l && (l._latest = e, e._mount = l);
  } else if (n === "mounted") {
    const l = e._latest;
    e._mount = e._latest = void 0, l && (r = l, l._mount = void 0);
  }
  const i = r.dirs, a = t && t.dirs;
  for (let l = 0; l < i.length; l++) {
    let s = i[l];
    a ? s.oldValue = a[l].value : n === "mounted" && s.oldValue !== void 0 && (s = Je({}, s, { oldValue: void 0 }));
    let d = s.dir[n];
    d && (eo(), zt(d, o, 8, [
      e.el,
      s,
      r,
      t
    ]), to());
  }
}
function mf(e, t) {
  if (ut) {
    let o = ut.provides;
    const n = ut.parent && ut.parent.provides;
    n === o && (o = ut.provides = Object.create(n)), o[e] = t;
  }
}
function Hr(e, t, o = !1) {
  const n = nr();
  if (n || gn) {
    let r = gn ? gn._context.provides : n ? n.parent == null || n.ce ? n.vnode.appContext && n.vnode.appContext.provides : n.parent.provides : void 0;
    if (r && e in r)
      return r[e];
    if (arguments.length > 1)
      return o && ke(t) ? t.call(n && n.proxy) : t;
  }
}
const bf = /* @__PURE__ */ Symbol.for("v-scx"), vf = () => Hr(bf);
function jd(e, t) {
  return Na(e, null, t);
}
function Me(e, t, o) {
  return Na(e, t, o);
}
function Na(e, t, o = Ve) {
  const { immediate: n, deep: r, flush: i, once: a } = o, l = Je({}, o), s = t && n || !t && i !== "post";
  let d;
  if (ir) {
    if (i === "sync") {
      const y = vf();
      d = y.__watcherHandles || (y.__watcherHandles = []);
    } else if (!s) {
      const y = () => {
      };
      return y.stop = Jt, y.resume = Jt, y.pause = Jt, y;
    }
  }
  const u = ut;
  l.call = (y, O, L) => zt(y, u, O, L);
  let c = !1;
  i === "post" ? l.scheduler = (y) => {
    y.i = u, st(y, u && u.suspense);
  } : i !== "sync" && (c = !0, l.scheduler = (y, O) => {
    O ? y() : hi(y);
  }), l.augmentJob = (y) => {
    t && (y.flags |= 4), c && (y.flags |= 2, u && (y.id = u.uid, y.i = u));
  };
  const g = cf(e, t, l);
  return ir && (d ? d.push(g) : s && g()), g;
}
function yf(e, t, o) {
  const n = this.proxy, r = We(e) ? e.includes(".") ? Vd(n, e) : () => n[e] : e.bind(n, n);
  let i;
  ke(t) ? i = t : (i = t.handler, o = t);
  const a = Tr(this), l = Na(r, i.bind(n), o);
  return a(), l;
}
function Vd(e, t) {
  const o = t.split(".");
  return () => {
    let n = e;
    for (let r = 0; r < o.length && n; r++)
      n = n[o[r]];
    return n;
  };
}
const xo = /* @__PURE__ */ new WeakMap(), Nd = /* @__PURE__ */ Symbol("_vte"), gi = (e) => e.__isTeleport, Uo = (e) => e && (e.disabled || e.disabled === ""), kf = (e) => e && (e.defer || e.defer === ""), Vl = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Nl = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Xi = (e, t) => {
  const o = e && e.to;
  return We(o) ? t ? t(o) : null : o;
}, wf = {
  name: "Teleport",
  __isTeleport: !0,
  process(e, t, o, n, r, i, a, l, s, d) {
    const {
      mc: u,
      pc: c,
      pbc: g,
      o: { insert: y, querySelector: O, createText: L, createComment: _, parentNode: j }
    } = d, F = Uo(t.props);
    let { dynamicChildren: q } = t;
    const B = ($, z, Z) => {
      $.shapeFlag & 16 && u(
        $.children,
        z,
        Z,
        r,
        i,
        a,
        l,
        s
      );
    }, M = ($ = t) => {
      const z = Uo($.props), Z = $.target = Xi($.props, O), W = Ji(Z, $, L, y);
      Z && (a !== "svg" && Vl(Z) ? a = "svg" : a !== "mathml" && Nl(Z) && (a = "mathml"), r && r.isCE && (r.ce._teleportTargets || (r.ce._teleportTargets = /* @__PURE__ */ new Set())).add(Z), z || (B($, Z, W), Pn($, !1)));
    }, H = ($) => {
      const z = () => {
        if (xo.get($) === z) {
          if (xo.delete($), Uo($.props)) {
            const Z = j($.el) || o;
            B($, Z, $.anchor), Pn($, !0);
          }
          M($);
        }
      };
      xo.set($, z), st(z, i);
    };
    if (e == null) {
      const $ = t.el = L(""), z = t.anchor = L("");
      if (y($, o, n), y(z, o, n), kf(t.props) || i && i.pendingBranch) {
        H(t);
        return;
      }
      F && (B(t, o, z), Pn(t, !0)), M();
    } else {
      t.el = e.el;
      const $ = t.anchor = e.anchor, z = xo.get(e);
      if (z) {
        z.flags |= 8, xo.delete(e), H(t);
        return;
      }
      t.targetStart = e.targetStart;
      const Z = t.target = e.target, W = t.targetAnchor = e.targetAnchor, A = Uo(e.props), P = A ? o : Z, I = A ? $ : W;
      if (a === "svg" || Vl(Z) ? a = "svg" : (a === "mathml" || Nl(Z)) && (a = "mathml"), q ? (g(
        e.dynamicChildren,
        q,
        P,
        r,
        i,
        a,
        l
      ), Ga(e, t, !0)) : s || c(
        e,
        t,
        P,
        I,
        r,
        i,
        a,
        l,
        !1
      ), F)
        A ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : zr(
          t,
          o,
          $,
          d,
          1
        );
      else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
        const te = Xi(t.props, O);
        te && (t.target = te, zr(
          t,
          te,
          null,
          d,
          0
        ));
      } else A && zr(
        t,
        Z,
        W,
        d,
        1
      );
      Pn(t, F);
    }
  },
  remove(e, t, o, { um: n, o: { remove: r } }, i) {
    const {
      shapeFlag: a,
      children: l,
      anchor: s,
      targetStart: d,
      targetAnchor: u,
      target: c,
      props: g
    } = e, y = Uo(g), O = i || !y, L = xo.get(e);
    if (L && (L.flags |= 8, xo.delete(e)), c && (r(d), r(u)), i && r(s), !L && (y || c) && a & 16)
      for (let _ = 0; _ < l.length; _++) {
        const j = l[_];
        n(
          j,
          t,
          o,
          O,
          !!j.dynamicChildren
        );
      }
  },
  move: zr,
  hydrate: Cf
};
function zr(e, t, o, { o: { insert: n }, m: r }, i = 2) {
  i === 0 && (e.targetStart && n(e.targetStart, t, o), n(e.targetAnchor, t, o), o = e.targetAnchor);
  const { el: a, anchor: l, shapeFlag: s, children: d, props: u } = e, c = i === 2;
  if (c && n(a, t, o), !xo.has(e) && (!c || Uo(u)) && s & 16)
    for (let g = 0; g < d.length; g++)
      r(
        d[g],
        t,
        o,
        2
      );
  c && n(l, t, o);
}
function Cf(e, t, o, n, r, i, {
  o: { nextSibling: a, parentNode: l, querySelector: s, insert: d, createText: u }
}, c) {
  function g(_, j) {
    let F = j;
    for (; F; ) {
      if (F && F.nodeType === 8) {
        if (F.data === "teleport start anchor")
          t.targetStart = F;
        else if (F.data === "teleport anchor") {
          t.targetAnchor = F, _._lpa = t.targetAnchor && a(t.targetAnchor);
          break;
        }
      }
      F = a(F);
    }
  }
  function y(_, j) {
    j.anchor = c(
      a(_),
      j,
      l(_),
      o,
      n,
      r,
      i
    );
  }
  const O = t.target = Xi(
    t.props,
    s
  ), L = Uo(t.props);
  if (O) {
    const _ = O._lpa || O.firstChild;
    t.shapeFlag & 16 && (L ? (g(O, _), y(e, t), t.targetAnchor || Ji(
      O,
      t,
      u,
      d,
      // if target is the same as the main view, insert anchors before current node
      // to avoid hydrating mismatch
      l(e) === O ? e : null
    )) : (t.anchor = a(e), g(O, _), t.targetAnchor || Ji(O, t, u, d), c(
      _ && a(_),
      t,
      O,
      o,
      n,
      r,
      i
    ))), Pn(t, L);
  } else L && t.shapeFlag & 16 && (y(e, t), t.targetStart = e, t.targetAnchor = a(e));
  return t.anchor && a(t.anchor);
}
const fn = wf;
function Pn(e, t) {
  const o = e.ctx;
  o && o.ut && (t ? o.ut(e.el, e.anchor) : o.ut(e.targetStart, e.targetAnchor));
}
function Ji(e, t, o, n, r = null) {
  const i = t.targetStart = o(""), a = t.targetAnchor = o("");
  return i[Nd] = a, e && (n(i, e, r), n(a, e, r)), a;
}
const Ot = /* @__PURE__ */ Symbol("_leaveCb"), _n = /* @__PURE__ */ Symbol("_enterCb");
function $f() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return kn(() => {
    e.isMounted = !0;
  }), wn(() => {
    e.isUnmounting = !0;
  }), e;
}
const Lt = [Function, Array], Hd = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: Lt,
  onEnter: Lt,
  onAfterEnter: Lt,
  onEnterCancelled: Lt,
  // leave
  onBeforeLeave: Lt,
  onLeave: Lt,
  onAfterLeave: Lt,
  onLeaveCancelled: Lt,
  // appear
  onBeforeAppear: Lt,
  onAppear: Lt,
  onAfterAppear: Lt,
  onAppearCancelled: Lt
}, xf = {
  name: "BaseTransition",
  props: Hd,
  setup(e, { slots: t }) {
    const o = nr(), n = $f();
    return () => {
      const r = t.default && Ud(t.default(), !0), i = r && r.length ? Wd(r) : (
        // Keep explicit default-slot conditionals on the same transition path
        // as regular v-if branches, which render a comment placeholder.
        o.subTree ? G() : void 0
      );
      if (!i)
        return;
      const a = /* @__PURE__ */ Le(e), { mode: l } = a;
      if (n.isLeaving)
        return Ri(i);
      const s = Xr(i);
      if (!s)
        return Ri(i);
      const d = Qi(
        s,
        a,
        n,
        o
      );
      s.type !== at && Xo(s, d);
      let u = o.subTree && Xr(o.subTree);
      if (u && u.type !== at && !Go(u, s) && er(o.subTree)) {
        let c = Qi(
          u,
          a,
          n,
          o
        );
        if (Xo(u, c), l === "out-in" && s.type !== at)
          return n.isLeaving = !0, c.afterLeave = () => {
            if (n.isLeaving = !1, !(o.job.flags & 8))
              if (o.effect.flags & 2) {
                const g = () => {
                  o.job.flags & 8 || o.update();
                };
                g.i = o, hi(g);
              } else
                o.update();
            delete c.afterLeave, u = void 0;
          }, Ri(i);
        l === "in-out" && s.type !== at ? c.delayLeave = (g, y, O) => {
          const L = Kd(
            n,
            u
          );
          L[String(u.key)] = u, g[Ot] = () => {
            y(), g[Ot] = void 0, delete d.delayedLeave, u = void 0;
          }, d.delayedLeave = () => {
            O(), delete d.delayedLeave, u = void 0;
          };
        } : u = void 0;
      } else u && (u = void 0);
      return i;
    };
  }
};
function Wd(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const o of e)
      if (o.type !== at) {
        t = o;
        break;
      }
  }
  return t;
}
const Sf = xf;
function Kd(e, t) {
  const { leavingVNodes: o } = e;
  let n = o.get(t.type);
  return n || (n = /* @__PURE__ */ Object.create(null), o.set(t.type, n)), n;
}
function Qi(e, t, o, n) {
  const {
    appear: r,
    mode: i,
    persisted: a = !1,
    onBeforeEnter: l,
    onEnter: s,
    onAfterEnter: d,
    onEnterCancelled: u,
    onBeforeLeave: c,
    onLeave: g,
    onAfterLeave: y,
    onLeaveCancelled: O,
    onBeforeAppear: L,
    onAppear: _,
    onAfterAppear: j,
    onAppearCancelled: F
  } = t, q = String(e.key), B = Kd(o, e), M = (z, Z) => {
    z && zt(
      z,
      n,
      9,
      Z
    );
  }, H = (z, Z) => {
    const W = Z[1];
    M(z, Z), le(z) ? z.every((A) => A.length <= 1) && W() : z.length <= 1 && W();
  }, $ = {
    mode: i,
    persisted: a,
    beforeEnter(z) {
      let Z = l;
      if (!o.isMounted)
        if (r)
          Z = L || l;
        else
          return;
      z[Ot] && z[Ot](
        !0
        /* cancelled */
      );
      const W = B[q];
      if (W && Go(e, W)) {
        let A = W.el[Ot];
        if (!A) {
          const P = er(W);
          A = P && P.el[Ot];
        }
        A && A();
      }
      M(Z, [z]);
    },
    enter(z) {
      if (z[Ot]) {
        $.delayedLeave && $.delayedLeave();
        return;
      }
      let Z = s, W = d, A = u;
      if (!o.isMounted)
        if (r)
          Z = _ || s, W = j || d, A = F || u;
        else
          return;
      let P = !1;
      z[_n] = (te) => {
        P || (P = !0, te ? M(A, [z]) : M(W, [z]), $.delayedLeave && $.delayedLeave(), z[_n] = void 0);
      };
      const I = z[_n].bind(null, !1);
      Z ? H(Z, [z, I]) : I();
    },
    leave(z, Z) {
      const W = String(e.key);
      if (z[_n] && z[_n](
        !0
        /* cancelled */
      ), o.isUnmounting)
        return Z();
      M(c, [z]);
      let A = !1;
      z[Ot] = (I) => {
        A || (A = !0, Z(), I ? M(O, [z]) : M(y, [z]), z[Ot] = void 0, B[W] === e && delete B[W]);
      };
      const P = z[Ot].bind(null, !1);
      B[W] = e, g ? H(g, [z, P]) : P();
    },
    clone(z) {
      const Z = Qi(z, t, o, n);
      return Z.afterLeave = () => {
        $.afterLeave && $.afterLeave();
      }, Z.delayLeave = (W, A, P) => {
        $.delayLeave ? $.delayLeave(W, A, P) : P();
      }, Z.delayedLeave = () => {
        $.delayedLeave && $.delayedLeave();
      }, Z;
    }
  };
  return $;
}
function Ri(e) {
  if (mi(e))
    return e = Ao(e), e.children = null, e;
}
function Xr(e) {
  if (!mi(e))
    return gi(e.type) && e.children ? Wd(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: o } = e;
  if (o) {
    if (t & 16)
      return o[0];
    if (t & 32 && ke(o.default))
      return o.default();
  }
}
function Xo(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const o = e.component.subTree;
    Xo(
      gi(o.type) && Xr(o) || o,
      t
    );
  } else if (e.shapeFlag & 128) {
    const o = e.suspense;
    if (o) {
      const n = o.isHydrating ? o.pendingBranch : o.activeBranch;
      n && Xo(n, t.clone(n));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === fe && le(e.children)) {
    const o = tu(e.children, !1);
    o && Xo(o, t);
  }
}
function Ud(e, t = !1, o) {
  let n = [], r = 0;
  for (let i = 0; i < e.length; i++) {
    let a = e[i];
    const l = o == null ? a.key : String(o) + String(a.key != null ? a.key : i);
    a.type === fe ? (a.patchFlag & 128 && r++, n = n.concat(
      Ud(a.children, t, l)
    )) : (t || a.type !== at) && n.push(l != null ? Ao(a, { key: l }) : a);
  }
  if (r > 1)
    for (let i = 0; i < n.length; i++)
      n[i].patchFlag = -2;
  return n;
}
function er(e) {
  if (e.component)
    return er(e.component.subTree);
  if (e.type === fe) {
    const t = le(e.children) && tu(e.children, !1);
    return t ? er(t) : void 0;
  }
  if (e.type !== at)
    return e;
}
function Of() {
  const e = nr();
  return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function Gd(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Hl(e, t) {
  let o;
  return !!((o = Object.getOwnPropertyDescriptor(e, t)) && !o.configurable);
}
const Jr = /* @__PURE__ */ new WeakMap();
function Hn(e, t, o, n, r = !1) {
  if (le(e)) {
    e.forEach(
      (L, _) => Hn(
        L,
        t && (le(t) ? t[_] : t),
        o,
        n,
        r
      )
    );
    return;
  }
  if (hn(n) && !r) {
    n.shapeFlag & 512 && n.type.__asyncResolved && n.component.subTree.component && Hn(e, t, o, n.component.subTree);
    return;
  }
  const i = n.shapeFlag & 4 ? yi(n.component) : n.el, a = r ? null : i, { i: l, r: s } = e, d = t && t.r, u = l.refs === Ve ? l.refs = {} : l.refs, c = l.setupState, g = /* @__PURE__ */ Le(c), y = c === Ve ? dd : (L) => Hl(u, L) ? !1 : Ie(g, L), O = (L, _) => !(_ && Hl(u, _));
  if (d != null && d !== s) {
    if (Wl(t), We(d))
      u[d] = null, y(d) && (c[d] = null);
    else if (/* @__PURE__ */ ct(d)) {
      const L = t;
      O(d, L.k) && (d.value = null), L.k && (u[L.k] = null);
    }
  }
  if (ke(s))
    Br(s, l, 12, [a, u]);
  else {
    const L = We(s), _ = /* @__PURE__ */ ct(s);
    if (L || _) {
      const j = () => {
        if (e.f) {
          const F = L ? y(s) ? c[s] : u[s] : O() || !e.k ? s.value : u[e.k];
          if (r)
            le(F) && Pa(F, i);
          else if (le(F))
            F.includes(i) || F.push(i);
          else if (L)
            u[s] = [i], y(s) && (c[s] = u[s]);
          else {
            const q = [i];
            O(s, e.k) && (s.value = q), e.k && (u[e.k] = q);
          }
        } else L ? (u[s] = a, y(s) && (c[s] = a)) : _ && (O(s, e.k) && (s.value = a), e.k && (u[e.k] = a));
      };
      if (a) {
        const F = () => {
          j(), Jr.delete(e);
        };
        F.id = -1, Jr.set(e, F), st(F, o);
      } else
        Wl(e), j();
    }
  }
}
function Wl(e) {
  const t = Jr.get(e);
  t && (t.flags |= 8, Jr.delete(e));
}
ci().requestIdleCallback;
ci().cancelIdleCallback;
const hn = (e) => !!e.type.__asyncLoader, mi = (e) => e.type.__isKeepAlive;
function _f(e, t) {
  qd(e, "a", t);
}
function Bf(e, t) {
  qd(e, "da", t);
}
function qd(e, t, o = ut) {
  const n = e.__wdc || (e.__wdc = () => {
    let r = o;
    for (; r; ) {
      if (r.isDeactivated)
        return;
      r = r.parent;
    }
    return e();
  });
  if (tr(t, n, o), o) {
    let r = o.parent;
    for (; r && r.parent; )
      mi(r.parent.vnode) && Tf(n, t, o, r), r = r.parent;
  }
}
function Tf(e, t, o, n) {
  const r = tr(
    t,
    e,
    n,
    !0
    /* prepend */
  ), i = tr(
    "um",
    () => Pa(n[t], r),
    o
  );
  i.flags = 16;
}
function tr(e, t, o = ut, n = !1) {
  if (o) {
    const r = o[e] || (o[e] = []), i = t.__weh || (t.__weh = (...a) => {
      eo();
      const l = Tr(o), s = zt(t, o, e, a);
      return l(), to(), s;
    });
    return n ? r.unshift(i) : r.push(i), i;
  }
}
const ko = (e) => (t, o = ut) => {
  (!ir || e === "sp") && tr(e, (...n) => t(...n), o);
}, If = ko("bm"), kn = ko("m"), Lf = ko(
  "bu"
), Pf = ko("u"), wn = ko(
  "bum"
), Af = ko("um"), Ef = ko(
  "sp"
), zf = ko("rtg"), Rf = ko("rtc");
function Mf(e, t = ut) {
  tr("ec", e, t);
}
const Ha = "components", Df = "directives";
function ht(e, t) {
  return Wa(Ha, e, !0, t) || e;
}
const Yd = /* @__PURE__ */ Symbol.for("v-ndc");
function yo(e) {
  return We(e) ? Wa(Ha, e, !1) || e : e || Yd;
}
function Cn(e) {
  return Wa(Df, e);
}
function Wa(e, t, o = !0, n = !1) {
  const r = it || ut;
  if (r) {
    const i = r.type;
    if (e === Ha) {
      const l = Cp(
        i,
        !1
      );
      if (l && (l === t || l === vt(t) || l === ui(vt(t))))
        return i;
    }
    const a = (
      // local registration
      // check instance[type] first which is resolved for options API
      Kl(r[e] || i[e], t) || // global registration
      Kl(r.appContext[e], t)
    );
    return !a && n ? i : a;
  }
}
function Kl(e, t) {
  return e && (e[t] || e[vt(t)] || e[ui(vt(t))]);
}
function mt(e, t, o, n) {
  let r;
  const i = o, a = le(e);
  if (a || We(e)) {
    const l = a && /* @__PURE__ */ Lo(e);
    let s = !1, d = !1;
    l && (s = !/* @__PURE__ */ At(e), d = /* @__PURE__ */ oo(e), e = fi(e)), r = new Array(e.length);
    for (let u = 0, c = e.length; u < c; u++)
      r[u] = t(
        s ? d ? Po(Et(e[u])) : Et(e[u]) : e[u],
        u,
        void 0,
        i
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      r = [];
    else {
      r = new Array(e);
      for (let l = 0; l < e; l++)
        r[l] = t(l + 1, l, void 0, i);
    }
  else if (ze(e))
    if (e[Symbol.iterator])
      r = Array.from(
        e,
        (l, s) => t(l, s, void 0, i)
      );
    else {
      const l = Object.keys(e);
      r = new Array(l.length);
      for (let s = 0, d = l.length; s < d; s++) {
        const u = l[s];
        r[s] = t(e[u], u, s, i);
      }
    }
  else
    r = [];
  return r;
}
function Ff(e, t) {
  for (let o = 0; o < t.length; o++) {
    const n = t[o];
    if (le(n))
      for (let r = 0; r < n.length; r++)
        e[n[r].name] = n[r].fn;
    else n && (e[n.name] = n.key ? (...r) => {
      const i = n.fn(...r);
      return i && (i.key = n.key), i;
    } : n.fn);
  }
  return e;
}
function ye(e, t, o, n, r, i) {
  if (o == null && (o = {}), it.ce || it.parent && hn(it.parent) && it.parent.ce) {
    const d = o, u = Object.keys(d).length > 0;
    return t !== "default" && (d.name = t), w(), ve(
      fe,
      null,
      [Q("slot", d, n && n())],
      u ? -2 : 64
    );
  }
  let a = e[t];
  a && a._c && (a._d = !1);
  const l = go.length;
  w();
  let s;
  try {
    const d = a && Zd(a(o)), u = o.key || i || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    d && d.key;
    s = ve(
      fe,
      {
        key: (u && !jt(u) ? u : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!d && n ? "_fb" : "")
      },
      d || (n ? n() : []),
      d && e._ === 1 ? 64 : -2
    );
  } catch (d) {
    for (let u = go.length; u > l; u--) qa();
    throw d;
  } finally {
    a && a._c && (a._d = !0);
  }
  return s.scopeId && (s.slotScopeIds = [s.scopeId + "-s"]), s;
}
function Zd(e) {
  return e.some((t) => bn(t) ? !(t.type === at || t.type === fe && !Zd(t.children)) : !0) ? e : null;
}
const ea = (e) => e ? mu(e) ? yi(e) : ea(e.parent) : null, Wn = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Je(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => ea(e.parent),
    $root: (e) => ea(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Jd(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      hi(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = wt.bind(e.proxy)),
    $watch: (e) => yf.bind(e)
  })
), Mi = (e, t) => e !== Ve && !e.__isScriptSetup && Ie(e, t), jf = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: o, setupState: n, data: r, props: i, accessCache: a, type: l, appContext: s } = e;
    if (t[0] !== "$") {
      const g = a[t];
      if (g !== void 0)
        switch (g) {
          case 1:
            return n[t];
          case 2:
            return r[t];
          case 4:
            return o[t];
          case 3:
            return i[t];
        }
      else {
        if (Mi(n, t))
          return a[t] = 1, n[t];
        if (r !== Ve && Ie(r, t))
          return a[t] = 2, r[t];
        if (Ie(i, t))
          return a[t] = 3, i[t];
        if (o !== Ve && Ie(o, t))
          return a[t] = 4, o[t];
        ta && (a[t] = 0);
      }
    }
    const d = Wn[t];
    let u, c;
    if (d)
      return t === "$attrs" && dt(e.attrs, "get", ""), d(e);
    if (
      // css module (injected by vue-loader)
      (u = l.__cssModules) && (u = u[t])
    )
      return u;
    if (o !== Ve && Ie(o, t))
      return a[t] = 4, o[t];
    if (
      // global properties
      c = s.config.globalProperties, Ie(c, t)
    )
      return c[t];
  },
  set({ _: e }, t, o) {
    const { data: n, setupState: r, ctx: i } = e;
    return Mi(r, t) ? (r[t] = o, !0) : n !== Ve && Ie(n, t) ? (n[t] = o, !0) : Ie(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (i[t] = o, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: o, ctx: n, appContext: r, props: i, type: a }
  }, l) {
    let s;
    return !!(o[l] || e !== Ve && l[0] !== "$" && Ie(e, l) || Mi(t, l) || Ie(i, l) || Ie(n, l) || Ie(Wn, l) || Ie(r.config.globalProperties, l) || (s = a.__cssModules) && s[l]);
  },
  defineProperty(e, t, o) {
    return o.get != null ? e._.accessCache[t] = 0 : Ie(o, "value") && this.set(e, t, o.value, null), Reflect.defineProperty(e, t, o);
  }
};
function Ul(e) {
  return le(e) ? e.reduce(
    (t, o) => (t[o] = null, t),
    {}
  ) : e;
}
let ta = !0;
function Vf(e) {
  const t = Jd(e), o = e.proxy, n = e.ctx;
  ta = !1, t.beforeCreate && Gl(t.beforeCreate, e, "bc");
  const {
    // state
    data: r,
    computed: i,
    methods: a,
    watch: l,
    provide: s,
    inject: d,
    // lifecycle
    created: u,
    beforeMount: c,
    mounted: g,
    beforeUpdate: y,
    updated: O,
    activated: L,
    deactivated: _,
    beforeDestroy: j,
    beforeUnmount: F,
    destroyed: q,
    unmounted: B,
    render: M,
    renderTracked: H,
    renderTriggered: $,
    errorCaptured: z,
    serverPrefetch: Z,
    // public API
    expose: W,
    inheritAttrs: A,
    // assets
    components: P,
    directives: I,
    filters: te
  } = t;
  if (d && Nf(d, n, null), a)
    for (const re in a) {
      const me = a[re];
      ke(me) && (n[re] = me.bind(o));
    }
  if (r) {
    const re = r.call(o, o);
    ze(re) && (e.data = /* @__PURE__ */ tn(re));
  }
  if (ta = !0, i)
    for (const re in i) {
      const me = i[re], Ue = ke(me) ? me.bind(o, o) : ke(me.get) ? me.get.bind(o, o) : Jt, Re = !ke(me) && ke(me.set) ? me.set.bind(o) : Jt, De = be({
        get: Ue,
        set: Re
      });
      Object.defineProperty(n, re, {
        enumerable: !0,
        configurable: !0,
        get: () => De.value,
        set: (Fe) => De.value = Fe
      });
    }
  if (l)
    for (const re in l)
      Xd(l[re], n, o, re);
  if (s) {
    const re = ke(s) ? s.call(o) : s;
    Reflect.ownKeys(re).forEach((me) => {
      mf(me, re[me]);
    });
  }
  u && Gl(u, e, "c");
  function ie(re, me) {
    le(me) ? me.forEach((Ue) => re(Ue.bind(o))) : me && re(me.bind(o));
  }
  if (ie(If, c), ie(kn, g), ie(Lf, y), ie(Pf, O), ie(_f, L), ie(Bf, _), ie(Mf, z), ie(Rf, H), ie(zf, $), ie(wn, F), ie(Af, B), ie(Ef, Z), le(W))
    if (W.length) {
      const re = e.exposed || (e.exposed = {});
      W.forEach((me) => {
        Object.defineProperty(re, me, {
          get: () => o[me],
          set: (Ue) => o[me] = Ue,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  M && e.render === Jt && (e.render = M), A != null && (e.inheritAttrs = A), P && (e.components = P), I && (e.directives = I), Z && Gd(e);
}
function Nf(e, t, o = Jt) {
  le(e) && (e = oa(e));
  for (const n in e) {
    const r = e[n];
    let i;
    ze(r) ? "default" in r ? i = Hr(
      r.from || n,
      r.default,
      !0
    ) : i = Hr(r.from || n) : i = Hr(r), /* @__PURE__ */ ct(i) ? Object.defineProperty(t, n, {
      enumerable: !0,
      configurable: !0,
      get: () => i.value,
      set: (a) => i.value = a
    }) : t[n] = i;
  }
}
function Gl(e, t, o) {
  zt(
    le(e) ? e.map((n) => n.bind(t.proxy)) : e.bind(t.proxy),
    t,
    o
  );
}
function Xd(e, t, o, n) {
  let r = n.includes(".") ? Vd(o, n) : () => o[n];
  if (We(e)) {
    const i = t[e];
    ke(i) && Me(r, i);
  } else if (ke(e))
    Me(r, e.bind(o));
  else if (ze(e))
    if (le(e))
      e.forEach((i) => Xd(i, t, o, n));
    else {
      const i = ke(e.handler) ? e.handler.bind(o) : t[e.handler];
      ke(i) && Me(r, i, e);
    }
}
function Jd(e) {
  const t = e.type, { mixins: o, extends: n } = t, {
    mixins: r,
    optionsCache: i,
    config: { optionMergeStrategies: a }
  } = e.appContext, l = i.get(t);
  let s;
  return l ? s = l : !r.length && !o && !n ? s = t : (s = {}, r.length && r.forEach(
    (d) => Qr(s, d, a, !0)
  ), Qr(s, t, a)), ze(t) && i.set(t, s), s;
}
function Qr(e, t, o, n = !1) {
  const { mixins: r, extends: i } = t;
  i && Qr(e, i, o, !0), r && r.forEach(
    (a) => Qr(e, a, o, !0)
  );
  for (const a in t)
    if (!(n && a === "expose")) {
      const l = Hf[a] || o && o[a];
      e[a] = l ? l(e[a], t[a]) : t[a];
    }
  return e;
}
const Hf = {
  data: ql,
  props: Yl,
  emits: Yl,
  // objects
  methods: An,
  computed: An,
  // lifecycle
  beforeCreate: pt,
  created: pt,
  beforeMount: pt,
  mounted: pt,
  beforeUpdate: pt,
  updated: pt,
  beforeDestroy: pt,
  beforeUnmount: pt,
  destroyed: pt,
  unmounted: pt,
  activated: pt,
  deactivated: pt,
  errorCaptured: pt,
  serverPrefetch: pt,
  // assets
  components: An,
  directives: An,
  // watch
  watch: Kf,
  // provide / inject
  provide: ql,
  inject: Wf
};
function ql(e, t) {
  return t ? e ? function() {
    return Je(
      ke(e) ? e.call(this, this) : e,
      ke(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Wf(e, t) {
  return An(oa(e), oa(t));
}
function oa(e) {
  if (le(e)) {
    const t = {};
    for (let o = 0; o < e.length; o++)
      t[e[o]] = e[o];
    return t;
  }
  return e;
}
function pt(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function An(e, t) {
  return e ? Je(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Yl(e, t) {
  return e ? le(e) && le(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Je(
    /* @__PURE__ */ Object.create(null),
    Ul(e),
    Ul(t ?? {})
  ) : t;
}
function Kf(e, t) {
  if (!e) return t;
  if (!t) return e;
  const o = Je(/* @__PURE__ */ Object.create(null), e);
  for (const n in t)
    o[n] = pt(e[n], t[n]);
  return o;
}
function Qd() {
  return {
    app: null,
    config: {
      isNativeTag: dd,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let Uf = 0;
function Gf(e, t) {
  return function(n, r = null) {
    ke(n) || (n = Je({}, n)), r != null && !ze(r) && (r = null);
    const i = Qd(), a = /* @__PURE__ */ new WeakSet(), l = [];
    let s = !1;
    const d = i.app = {
      _uid: Uf++,
      _component: n,
      _props: r,
      _container: null,
      _context: i,
      _instance: null,
      version: Sp,
      get config() {
        return i.config;
      },
      set config(u) {
      },
      use(u, ...c) {
        return a.has(u) || (u && ke(u.install) ? (a.add(u), u.install(d, ...c)) : ke(u) && (a.add(u), u(d, ...c))), d;
      },
      mixin(u) {
        return i.mixins.includes(u) || i.mixins.push(u), d;
      },
      component(u, c) {
        return c ? (i.components[u] = c, d) : i.components[u];
      },
      directive(u, c) {
        return c ? (i.directives[u] = c, d) : i.directives[u];
      },
      mount(u, c, g) {
        if (!s) {
          const y = d._ceVNode || Q(n, r);
          return y.appContext = i, g === !0 ? g = "svg" : g === !1 && (g = void 0), e(y, u, g), s = !0, d._container = u, u.__vue_app__ = d, yi(y.component);
        }
      },
      onUnmount(u) {
        l.push(u);
      },
      unmount() {
        s && (zt(
          l,
          d._instance,
          16
        ), e(null, d._container), delete d._container.__vue_app__);
      },
      provide(u, c) {
        return i.provides[u] = c, d;
      },
      runWithContext(u) {
        const c = gn;
        gn = d;
        try {
          return u();
        } finally {
          gn = c;
        }
      }
    };
    return d;
  };
}
let gn = null;
const qf = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${vt(t)}Modifiers`] || e[`${zo(t)}Modifiers`];
function Yf(e, t, ...o) {
  if (e.isUnmounted) return;
  const n = e.vnode.props || Ve;
  let r = o;
  const i = t.startsWith("update:"), a = i && qf(n, t.slice(7));
  a && (a.trim && (r = o.map((u) => We(u) ? u.trim() : u)), a.number && (r = r.map(_r)));
  let l, s = n[l = Ii(t)] || // also try camelCase event handler (#2249)
  n[l = Ii(vt(t))];
  !s && i && (s = n[l = Ii(zo(t))]), s && zt(
    s,
    e,
    6,
    r
  );
  const d = n[l + "Once"];
  if (d) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[l])
      return;
    e.emitted[l] = !0, zt(
      d,
      e,
      6,
      r
    );
  }
}
const Zf = /* @__PURE__ */ new WeakMap();
function eu(e, t, o = !1) {
  const n = o ? Zf : t.emitsCache, r = n.get(e);
  if (r !== void 0)
    return r;
  const i = e.emits;
  let a = {}, l = !1;
  if (!ke(e)) {
    const s = (d) => {
      const u = eu(d, t, !0);
      u && (l = !0, Je(a, u));
    };
    !o && t.mixins.length && t.mixins.forEach(s), e.extends && s(e.extends), e.mixins && e.mixins.forEach(s);
  }
  return !i && !l ? (ze(e) && n.set(e, null), null) : (le(i) ? i.forEach((s) => a[s] = null) : Je(a, i), ze(e) && n.set(e, a), a);
}
function bi(e, t) {
  return !e || !li(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Ie(e, t[0].toLowerCase() + t.slice(1)) || Ie(e, zo(t)) || Ie(e, t));
}
function Zl(e) {
  const {
    type: t,
    vnode: o,
    proxy: n,
    withProxy: r,
    propsOptions: [i],
    slots: a,
    attrs: l,
    emit: s,
    render: d,
    renderCache: u,
    props: c,
    data: g,
    setupState: y,
    ctx: O,
    inheritAttrs: L
  } = e, _ = Zr(e);
  let j, F;
  try {
    if (o.shapeFlag & 4) {
      const B = r || n, M = B;
      j = Kt(
        d.call(
          M,
          B,
          u,
          c,
          y,
          g,
          O
        )
      ), F = l;
    } else {
      const B = t;
      j = Kt(
        B.length > 1 ? B(
          c,
          { attrs: l, slots: a, emit: s }
        ) : B(
          c,
          null
        )
      ), F = t.props ? l : Xf(l);
    }
  } catch (B) {
    go.length = 0, pi(B, e, 1), j = Q(at);
  }
  let q = j;
  if (F && L !== !1) {
    const B = Object.keys(F), { shapeFlag: M } = q;
    B.length && M & 7 && (i && B.some(si) && (F = Jf(
      F,
      i
    )), q = Ao(q, F, !1, !0));
  }
  if (o.dirs && (q = Ao(q, null, !1, !0), q.dirs = q.dirs ? q.dirs.concat(o.dirs) : o.dirs), o.transition) {
    const B = gi(q.type) && Xr(q) || q;
    Xo(B, o.transition);
  }
  return j = q, Zr(_), j;
}
function tu(e, t = !0) {
  let o;
  for (let n = 0; n < e.length; n++) {
    const r = e[n];
    if (bn(r)) {
      if (r.type !== at || r.children === "v-if") {
        if (o)
          return;
        o = r;
      }
    } else
      return;
  }
  return o;
}
const Xf = (e) => {
  let t;
  for (const o in e)
    (o === "class" || o === "style" || li(o)) && ((t || (t = {}))[o] = e[o]);
  return t;
}, Jf = (e, t) => {
  const o = {};
  for (const n in e)
    (!si(n) || !(n.slice(9) in t)) && (o[n] = e[n]);
  return o;
};
function Qf(e, t, o) {
  const { props: n, children: r, component: i } = e, { props: a, children: l, patchFlag: s } = t, d = i.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (o && s >= 0) {
    if (s & 1024)
      return !0;
    if (s & 16)
      return n ? Xl(n, a, d) : !!a;
    if (s & 8) {
      const u = t.dynamicProps;
      for (let c = 0; c < u.length; c++) {
        const g = u[c];
        if (ou(a, n, g) && !bi(d, g))
          return !0;
      }
    }
  } else
    return (r || l) && (!l || !l.$stable) ? !0 : n === a ? !1 : n ? a ? Xl(n, a, d) : !0 : !!a;
  return !1;
}
function Xl(e, t, o) {
  const n = Object.keys(t);
  if (n.length !== Object.keys(e).length)
    return !0;
  for (let r = 0; r < n.length; r++) {
    const i = n[r];
    if (!Ie(e, i) || ou(t, e, i) && !bi(o, i))
      return !0;
  }
  return !1;
}
function ou(e, t, o) {
  const n = e[o], r = t[o];
  return o === "style" && ze(n) && ze(r) ? !vo(n, r) : n !== r;
}
function ep({ vnode: e, parent: t, suspense: o }, n) {
  for (; t; ) {
    const r = t.subTree;
    if (r.suspense && r.suspense.activeBranch === e && (r.suspense.vnode.el = r.el = n, e = r), r === e)
      (e = t.vnode).el = n, t = t.parent;
    else
      break;
  }
  o && o.activeBranch === e && (o.vnode.el = n);
}
const nu = {}, ru = () => Object.create(nu), iu = (e) => Object.getPrototypeOf(e) === nu;
function tp(e, t, o, n = !1) {
  const r = {}, i = ru();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), au(e, t, r, i);
  for (const a in e.propsOptions[0])
    a in r || (r[a] = void 0);
  o ? e.props = n ? r : /* @__PURE__ */ nf(r) : e.type.props ? e.props = r : e.props = i, e.attrs = i;
}
function op(e, t, o, n) {
  const {
    props: r,
    attrs: i,
    vnode: { patchFlag: a }
  } = e, l = /* @__PURE__ */ Le(r), [s] = e.propsOptions;
  let d = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (n || a > 0) && !(a & 16)
  ) {
    if (a & 8) {
      const u = e.vnode.dynamicProps;
      for (let c = 0; c < u.length; c++) {
        let g = u[c];
        if (bi(e.emitsOptions, g))
          continue;
        const y = t[g];
        if (s)
          if (Ie(i, g))
            y !== i[g] && (i[g] = y, d = !0);
          else {
            const O = vt(g);
            r[O] = na(
              s,
              l,
              O,
              y,
              e,
              !1
            );
          }
        else
          y !== i[g] && (i[g] = y, d = !0);
      }
    }
  } else {
    au(e, t, r, i) && (d = !0);
    let u;
    for (const c in l)
      (!t || // for camelCase
      !Ie(t, c) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = zo(c)) === c || !Ie(t, u))) && (s ? o && // for camelCase
      (o[c] !== void 0 || // for kebab-case
      o[u] !== void 0) && (r[c] = na(
        s,
        l,
        c,
        void 0,
        e,
        !0
      )) : delete r[c]);
    if (i !== l)
      for (const c in i)
        (!t || !Ie(t, c)) && (delete i[c], d = !0);
  }
  d && po(e.attrs, "set", "");
}
function au(e, t, o, n) {
  const [r, i] = e.propsOptions;
  let a = !1, l;
  if (t)
    for (let s in t) {
      if (jn(s))
        continue;
      const d = t[s];
      let u;
      r && Ie(r, u = vt(s)) ? !i || !i.includes(u) ? o[u] = d : (l || (l = {}))[u] = d : bi(e.emitsOptions, s) || (!(s in n) || d !== n[s]) && (n[s] = d, a = !0);
    }
  if (i) {
    const s = /* @__PURE__ */ Le(o), d = l || Ve;
    for (let u = 0; u < i.length; u++) {
      const c = i[u];
      o[c] = na(
        r,
        s,
        c,
        d[c],
        e,
        !Ie(d, c)
      );
    }
  }
  return a;
}
function na(e, t, o, n, r, i) {
  const a = e[o];
  if (a != null) {
    const l = Ie(a, "default");
    if (l && n === void 0) {
      const s = a.default;
      if (a.type !== Function && !a.skipFactory && ke(s)) {
        const { propsDefaults: d } = r;
        if (o in d)
          n = d[o];
        else {
          const u = Tr(r);
          n = d[o] = s.call(
            null,
            t
          ), u();
        }
      } else
        n = s;
      r.ce && r.ce._setProp(o, n);
    }
    a[
      0
      /* shouldCast */
    ] && (i && !l ? n = !1 : a[
      1
      /* shouldCastTrue */
    ] && (n === "" || n === zo(o)) && (n = !0));
  }
  return n;
}
const np = /* @__PURE__ */ new WeakMap();
function lu(e, t, o = !1) {
  const n = o ? np : t.propsCache, r = n.get(e);
  if (r)
    return r;
  const i = e.props, a = {}, l = [];
  let s = !1;
  if (!ke(e)) {
    const u = (c) => {
      s = !0;
      const [g, y] = lu(c, t, !0);
      Je(a, g), y && l.push(...y);
    };
    !o && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!i && !s)
    return ze(e) && n.set(e, qo), qo;
  if (le(i))
    for (let u = 0; u < i.length; u++) {
      const c = vt(i[u]);
      Jl(c) && (a[c] = Ve);
    }
  else if (i)
    for (const u in i) {
      const c = vt(u);
      if (Jl(c)) {
        const g = i[u], y = a[c] = le(g) || ke(g) ? { type: g } : Je({}, g), O = y.type;
        let L = !1, _ = !0;
        if (le(O))
          for (let j = 0; j < O.length; ++j) {
            const F = O[j], q = ke(F) && F.name;
            if (q === "Boolean") {
              L = !0;
              break;
            } else q === "String" && (_ = !1);
          }
        else
          L = ke(O) && O.name === "Boolean";
        y[
          0
          /* shouldCast */
        ] = L, y[
          1
          /* shouldCastTrue */
        ] = _, (L || Ie(y, "default")) && l.push(c);
      }
    }
  const d = [a, l];
  return ze(e) && n.set(e, d), d;
}
function Jl(e) {
  return e[0] !== "$" && !jn(e);
}
const Ka = (e) => e === "_" || e === "_ctx" || e === "$stable", Ua = (e) => le(e) ? e.map(Kt) : [Kt(e)], rp = (e, t, o) => {
  if (t._n)
    return t;
  const n = ue((...r) => Ua(t(...r)), o);
  return n._c = !1, n;
}, su = (e, t, o) => {
  const n = e._ctx;
  for (const r in e) {
    if (Ka(r)) continue;
    const i = e[r];
    if (ke(i))
      t[r] = rp(r, i, n);
    else if (i != null) {
      const a = Ua(i);
      t[r] = () => a;
    }
  }
}, du = (e, t) => {
  const o = Ua(t);
  e.slots.default = () => o;
}, uu = (e, t, o) => {
  for (const n in t)
    (o || !Ka(n)) && (e[n] = t[n]);
}, ip = (e, t, o) => {
  const n = e.slots = ru();
  if (e.vnode.shapeFlag & 32) {
    const r = t._;
    r ? (uu(n, t, o), o && pd(n, "_", r, !0)) : su(t, n);
  } else t && du(e, t);
}, ap = (e, t, o) => {
  const { vnode: n, slots: r } = e;
  let i = !0, a = Ve;
  if (n.shapeFlag & 32) {
    const l = t._;
    l ? o && l === 1 ? i = !1 : uu(r, t, o) : (i = !t.$stable, su(t, r)), a = t;
  } else t && (du(e, t), a = { default: 1 });
  if (i)
    for (const l in r)
      !Ka(l) && a[l] == null && delete r[l];
}, st = fp;
function lp(e) {
  return sp(e);
}
function sp(e, t) {
  const o = ci();
  o.__VUE__ = !0;
  const {
    insert: n,
    remove: r,
    patchProp: i,
    createElement: a,
    createText: l,
    createComment: s,
    setText: d,
    setElementText: u,
    parentNode: c,
    nextSibling: g,
    setScopeId: y = Jt,
    insertStaticContent: O
  } = e, L = (m, C, D, K = null, b = null, v = null, E = void 0, R = null, U = !!C.dynamicChildren) => {
    if (m === C)
      return;
    m && !Go(m, C) && (K = je(m), Fe(m, b, v, !0), m = null), C.patchFlag === -2 && (U = !1, C.dynamicChildren = null), C.dynamicChildren && m && m.dynamicChildren && m.dynamicChildren.hasOnce && (C.dynamicChildren === qo && (C.dynamicChildren = []), C.dynamicChildren.hasOnce = !0);
    const { type: V, ref: ee, shapeFlag: J } = C;
    switch (V) {
      case vi:
        _(m, C, D, K);
        break;
      case at:
        j(m, C, D, K);
        break;
      case Fi:
        m == null && F(C, D, K, E);
        break;
      case fe:
        P(
          m,
          C,
          D,
          K,
          b,
          v,
          E,
          R,
          U
        );
        break;
      default:
        J & 1 ? M(
          m,
          C,
          D,
          K,
          b,
          v,
          E,
          R,
          U
        ) : J & 6 ? I(
          m,
          C,
          D,
          K,
          b,
          v,
          E,
          R,
          U
        ) : (J & 64 || J & 128) && V.process(
          m,
          C,
          D,
          K,
          b,
          v,
          E,
          R,
          U,
          Tt
        );
    }
    ee != null && b ? Hn(ee, m && m.ref, v, C || m, !C) : ee == null && m && m.ref != null && Hn(m.ref, null, v, m, !0);
  }, _ = (m, C, D, K) => {
    if (m == null)
      n(
        C.el = l(C.children),
        D,
        K
      );
    else {
      const b = C.el = m.el;
      C.children !== m.children && d(b, C.children);
    }
  }, j = (m, C, D, K) => {
    m == null ? n(
      C.el = s(C.children || ""),
      D,
      K
    ) : C.el = m.el;
  }, F = (m, C, D, K) => {
    [m.el, m.anchor] = O(
      m.children,
      C,
      D,
      K,
      m.el,
      m.anchor
    );
  }, q = ({ el: m, anchor: C }, D, K) => {
    let b;
    for (; m && m !== C; )
      b = g(m), n(m, D, K), m = b;
    n(C, D, K);
  }, B = ({ el: m, anchor: C }) => {
    let D;
    for (; m && m !== C; )
      D = g(m), r(m), m = D;
    r(C);
  }, M = (m, C, D, K, b, v, E, R, U) => {
    if (C.type === "svg" ? E = "svg" : C.type === "math" && (E = "mathml"), m == null)
      H(
        C,
        D,
        K,
        b,
        v,
        E,
        R,
        U
      );
    else {
      const V = m.el && m.el._isVueCE ? m.el : null;
      try {
        V && V._beginPatch(), Z(
          m,
          C,
          b,
          v,
          E,
          R,
          U
        );
      } finally {
        V && V._endPatch();
      }
    }
  }, H = (m, C, D, K, b, v, E, R) => {
    let U, V;
    const { props: ee, shapeFlag: J, transition: oe, dirs: ae } = m;
    if (U = m.el = a(
      m.type,
      v,
      ee && ee.is,
      ee
    ), J & 8 ? u(U, m.children) : J & 16 && z(
      m.children,
      U,
      null,
      K,
      b,
      Di(m, v),
      E,
      R
    ), ae && Do(m, null, K, "created"), $(U, m, m.scopeId, E, K), ee) {
      for (const Be in ee)
        Be !== "value" && !jn(Be) && i(U, Be, null, ee[Be], v, K);
      "value" in ee && i(U, "value", null, ee.value, v), (V = ee.onVnodeBeforeMount) && Vt(V, K, m);
    }
    ae && Do(m, null, K, "beforeMount");
    const he = dp(b, oe);
    he ? oe.beforeEnter(U) : oe && !oe.persisted && (U[cp] = !0), n(U, C, D), ((V = ee && ee.onVnodeMounted) || he || ae) && st(() => {
      try {
        V && Vt(V, K, m), he && oe.enter(U), ae && Do(m, null, K, "mounted");
      } finally {
      }
    }, b);
  }, $ = (m, C, D, K, b) => {
    if (D && y(m, D), K)
      for (let v = 0; v < K.length; v++)
        y(m, K[v]);
    if (b) {
      let v = b.subTree;
      if (C === v || fu(v.type) && (v.ssContent === C || v.ssFallback === C)) {
        const E = b.vnode;
        $(
          m,
          E,
          E.scopeId,
          E.slotScopeIds,
          b.parent
        );
      }
    }
  }, z = (m, C, D, K, b, v, E, R, U = 0) => {
    for (let V = U; V < m.length; V++) {
      const ee = m[V] = R ? co(m[V]) : Kt(m[V]);
      L(
        null,
        ee,
        C,
        D,
        K,
        b,
        v,
        E,
        R
      );
    }
  }, Z = (m, C, D, K, b, v, E) => {
    const R = C.el = m.el;
    let { patchFlag: U, dynamicChildren: V, dirs: ee } = C;
    U |= m.patchFlag & 16;
    const J = m.props || Ve, oe = C.props || Ve;
    let ae;
    if (D && Fo(D, !1), (ae = oe.onVnodeBeforeUpdate) && Vt(ae, D, C, m), ee && Do(C, m, D, "beforeUpdate"), D && Fo(D, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    V && (!m.dynamicChildren || m.dynamicChildren.length !== V.length) && (U = 0, E = !1, V = null), (J.innerHTML && oe.innerHTML == null || J.textContent && oe.textContent == null) && u(R, ""), V ? W(
      m.dynamicChildren,
      V,
      R,
      D,
      K,
      Di(C, b),
      v
    ) : E || me(
      m,
      C,
      R,
      null,
      D,
      K,
      Di(C, b),
      v,
      !1
    ), U > 0) {
      if (U & 16)
        A(R, J, oe, D, b);
      else if (U & 2 && J.class !== oe.class && i(R, "class", null, oe.class, b), U & 4 && i(R, "style", J.style, oe.style, b), U & 8) {
        const he = C.dynamicProps;
        for (let Be = 0; Be < he.length; Be++) {
          const Y = he[Be], $e = J[Y], qe = oe[Y];
          (qe !== $e || Y === "value") && i(R, Y, $e, qe, b, D);
        }
      }
      U & 1 && m.children !== C.children && u(R, C.children);
    } else !E && V == null && A(R, J, oe, D, b);
    ((ae = oe.onVnodeUpdated) || ee) && st(() => {
      ae && Vt(ae, D, C, m), ee && Do(C, m, D, "updated");
    }, K);
  }, W = (m, C, D, K, b, v, E) => {
    for (let R = 0; R < C.length; R++) {
      const U = m[R], V = C[R], ee = U.el || Kn(U), J = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        ee && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (U.type === fe || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Go(U, V) || // - In the case of a component, it could contain anything.
        U.shapeFlag & 198) ? c(ee) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          D
        )
      );
      L(
        U,
        V,
        J,
        null,
        K,
        b,
        v,
        E,
        !0
      );
    }
  }, A = (m, C, D, K, b) => {
    if (C !== D) {
      if (C !== Ve)
        for (const v in C)
          !jn(v) && !(v in D) && i(
            m,
            v,
            C[v],
            null,
            b,
            K
          );
      for (const v in D) {
        if (jn(v)) continue;
        const E = D[v], R = C[v];
        E !== R && v !== "value" && i(m, v, R, E, b, K);
      }
      "value" in D && i(m, "value", C.value, D.value, b);
    }
  }, P = (m, C, D, K, b, v, E, R, U) => {
    const V = C.el = m ? m.el : l(""), ee = C.anchor = m ? m.anchor : l("");
    let { patchFlag: J, dynamicChildren: oe, slotScopeIds: ae } = C;
    ae && (R = R ? R.concat(ae) : ae), m == null ? (n(V, D, K), n(ee, D, K), z(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      C.children || [],
      D,
      ee,
      b,
      v,
      E,
      R,
      U
    )) : J > 0 && J & 64 && oe && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    m.dynamicChildren && m.dynamicChildren.length === oe.length ? (W(
      m.dynamicChildren,
      oe,
      D,
      b,
      v,
      E,
      R
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (C.key != null || b && C === b.subTree) && Ga(
      m,
      C,
      !0
      /* shallow */
    )) : me(
      m,
      C,
      D,
      ee,
      b,
      v,
      E,
      R,
      U
    );
  }, I = (m, C, D, K, b, v, E, R, U) => {
    C.slotScopeIds = R, m == null ? C.shapeFlag & 512 ? b.ctx.activate(
      C,
      D,
      K,
      E,
      U
    ) : te(
      C,
      D,
      K,
      b,
      v,
      E,
      U
    ) : ce(m, C, U);
  }, te = (m, C, D, K, b, v, E) => {
    const R = m.component = bp(
      m,
      K,
      b
    );
    if (mi(m) && (R.ctx.renderer = Tt), vp(R, !1, E), R.asyncDep) {
      if (b && b.registerDep(
        R,
        ie,
        E,
        v
      ), !m.el) {
        const U = R.subTree = Q(at);
        j(null, U, C, D), m.placeholder = U.el;
      }
    } else
      ie(
        R,
        m,
        C,
        D,
        b,
        v,
        E
      );
  }, ce = (m, C, D) => {
    const K = C.component = m.component;
    if (Qf(m, C, D))
      if (K.asyncDep && !K.asyncResolved) {
        C.el = m.el, C.placeholder = m.placeholder, re(K, C, D);
        return;
      } else
        K.next = C, K.update();
    else
      C.el = m.el, C.placeholder = m.placeholder, K.vnode = C;
  }, ie = (m, C, D, K, b, v, E) => {
    const R = () => {
      if (m.isMounted) {
        let { next: J, bu: oe, u: ae, parent: he, vnode: Be } = m;
        {
          const yt = cu(m);
          if (yt) {
            J && (J.el = Be.el, re(m, J, E)), yt.asyncDep.then(() => {
              const xt = () => {
                m.job.flags & 8 || (b && b.pendingBranch ? st(xt, b) : V());
              };
              xt.flags = 48, st(xt, b);
            });
            return;
          }
        }
        let Y = J, $e;
        Fo(m, !1), J ? (J.el = Be.el, re(m, J, E)) : J = Be, oe && Nr(oe), ($e = J.props && J.props.onVnodeBeforeUpdate) && Vt($e, he, J, Be), Fo(m, !0);
        const qe = Zl(m), Ye = m.subTree;
        m.subTree = qe, L(
          Ye,
          qe,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          c(
            Ye.el || Kn(Ye)
          ),
          // anchor may have changed if it's in a fragment
          je(Ye),
          m,
          b,
          v
        ), J.el = qe.el, Y === null && ep(m, qe.el), ae && st(ae, b), ($e = J.props && J.props.onVnodeUpdated) && st(
          () => Vt($e, he, J, Be),
          b
        );
      } else {
        let J;
        const { el: oe, props: ae } = C, { bm: he, m: Be, parent: Y, root: $e, type: qe } = m, Ye = hn(C);
        Fo(m, !1), he && Nr(he), !Ye && (J = ae && ae.onVnodeBeforeMount) && Vt(J, Y, C), Fo(m, !0);
        {
          $e.ce && $e.ce._hasShadowRoot() && $e.ce._injectChildStyle(
            qe,
            m.parent ? m.parent.type : void 0
          );
          const yt = m.subTree = Zl(m);
          L(
            null,
            yt,
            D,
            K,
            m,
            b,
            v
          ), C.el = yt.el;
        }
        if (Be && st(Be, b), !Ye && (J = ae && ae.onVnodeMounted)) {
          const yt = C;
          st(
            () => Vt(J, Y, yt),
            b
          );
        }
        (C.shapeFlag & 256 || Y && hn(Y.vnode) && Y.vnode.shapeFlag & 256) && m.a && st(m.a, b), m.isMounted = !0, C = D = K = null;
      }
    };
    m.scope.on();
    const U = m.effect = new bd(R);
    m.scope.off();
    const V = m.update = U.run.bind(U), ee = m.job = U.runIfDirty.bind(U);
    ee.i = m, ee.id = m.uid, U.scheduler = () => hi(ee), Fo(m, !0), V();
  }, re = (m, C, D) => {
    C.component = m;
    const K = m.vnode.props;
    m.vnode = C, m.next = null, op(m, C.props, K, D), ap(m, C.children, D), eo(), Rd(m), to();
  }, me = (m, C, D, K, b, v, E, R, U = !1) => {
    const V = m && m.children, ee = m ? m.shapeFlag : 0, J = C.children, { patchFlag: oe, shapeFlag: ae } = C;
    if (oe > 0) {
      if (oe & 128) {
        Re(
          V,
          J,
          D,
          K,
          b,
          v,
          E,
          R,
          U
        );
        return;
      } else if (oe & 256) {
        Ue(
          V,
          J,
          D,
          K,
          b,
          v,
          E,
          R,
          U
        );
        return;
      }
    }
    ae & 8 ? (ee & 16 && tt(V, b, v), J !== V && u(D, J)) : ee & 16 ? ae & 16 ? Re(
      V,
      J,
      D,
      K,
      b,
      v,
      E,
      R,
      U
    ) : tt(V, b, v, !0) : (ee & 8 && u(D, ""), ae & 16 && z(
      J,
      D,
      K,
      b,
      v,
      E,
      R,
      U
    ));
  }, Ue = (m, C, D, K, b, v, E, R, U) => {
    m = m || qo, C = C || qo;
    const V = m.length, ee = C.length, J = Math.min(V, ee);
    let oe;
    for (oe = 0; oe < J; oe++) {
      const ae = C[oe] = U ? co(C[oe]) : Kt(C[oe]);
      L(
        m[oe],
        ae,
        D,
        null,
        b,
        v,
        E,
        R,
        U
      );
    }
    V > ee ? tt(
      m,
      b,
      v,
      !0,
      !1,
      J
    ) : z(
      C,
      D,
      K,
      b,
      v,
      E,
      R,
      U,
      J
    );
  }, Re = (m, C, D, K, b, v, E, R, U) => {
    let V = 0;
    const ee = C.length;
    let J = m.length - 1, oe = ee - 1;
    for (; V <= J && V <= oe; ) {
      const ae = m[V], he = C[V] = U ? co(C[V]) : Kt(C[V]);
      if (Go(ae, he))
        L(
          ae,
          he,
          D,
          null,
          b,
          v,
          E,
          R,
          U
        );
      else
        break;
      V++;
    }
    for (; V <= J && V <= oe; ) {
      const ae = m[J], he = C[oe] = U ? co(C[oe]) : Kt(C[oe]);
      if (Go(ae, he))
        L(
          ae,
          he,
          D,
          null,
          b,
          v,
          E,
          R,
          U
        );
      else
        break;
      J--, oe--;
    }
    if (V > J) {
      if (V <= oe) {
        const ae = oe + 1, he = ae < ee ? C[ae].el : K;
        for (; V <= oe; )
          L(
            null,
            C[V] = U ? co(C[V]) : Kt(C[V]),
            D,
            he,
            b,
            v,
            E,
            R,
            U
          ), V++;
      }
    } else if (V > oe)
      for (; V <= J; )
        Fe(m[V], b, v, !0), V++;
    else {
      const ae = V, he = V, Be = /* @__PURE__ */ new Map();
      for (V = he; V <= oe; V++) {
        const ft = C[V] = U ? co(C[V]) : Kt(C[V]);
        ft.key != null && Be.set(ft.key, V);
      }
      let Y, $e = 0;
      const qe = oe - he + 1;
      let Ye = !1, yt = 0;
      const xt = new Array(qe);
      for (V = 0; V < qe; V++) xt[V] = 0;
      for (V = ae; V <= J; V++) {
        const ft = m[V];
        if ($e >= qe) {
          Fe(ft, b, v, !0);
          continue;
        }
        let Qe;
        if (ft.key != null)
          Qe = Be.get(ft.key);
        else
          for (Y = he; Y <= oe; Y++)
            if (xt[Y - he] === 0 && Go(ft, C[Y])) {
              Qe = Y;
              break;
            }
        Qe === void 0 ? Fe(ft, b, v, !0) : (xt[Qe - he] = V + 1, Qe >= yt ? yt = Qe : Ye = !0, L(
          ft,
          C[Qe],
          D,
          null,
          b,
          v,
          E,
          R,
          U
        ), $e++);
      }
      const Ir = Ye ? up(xt) : qo;
      for (Y = Ir.length - 1, V = qe - 1; V >= 0; V--) {
        const ft = he + V, Qe = C[ft], Mo = C[ft + 1], xn = ft + 1 < ee ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Mo.el || Kn(Mo)
        ) : K;
        xt[V] === 0 ? L(
          null,
          Qe,
          D,
          xn,
          b,
          v,
          E,
          R,
          U
        ) : Ye && (Y < 0 || V !== Ir[Y] ? De(Qe, D, xn, 2) : Y--);
      }
    }
  }, De = (m, C, D, K, b = null) => {
    const { el: v, type: E, transition: R, children: U, shapeFlag: V } = m;
    if (V & 6) {
      De(m.component.subTree, C, D, K);
      return;
    }
    if (V & 128) {
      m.suspense.move(C, D, K);
      return;
    }
    if (V & 64) {
      E.move(m, C, D, Tt);
      return;
    }
    if (E === fe) {
      n(v, C, D);
      for (let J = 0; J < U.length; J++)
        De(U[J], C, D, K);
      n(m.anchor, C, D);
      return;
    }
    if (E === Fi) {
      q(m, C, D);
      return;
    }
    if (K !== 2 && V & 1 && R)
      if (K === 0)
        R.persisted && !v[Ot] ? n(v, C, D) : (R.beforeEnter(v), n(v, C, D), st(() => R.enter(v), b));
      else {
        const { leave: J, delayLeave: oe, afterLeave: ae } = R, he = () => {
          m.ctx.isUnmounted ? r(v) : n(v, C, D);
        }, Be = () => {
          const Y = v._isLeaving || !!v[Ot];
          v._isLeaving && v[Ot](
            !0
            /* cancelled */
          ), R.persisted && !Y ? he() : J(v, () => {
            he(), ae && ae();
          });
        };
        oe ? oe(v, he, Be) : Be();
      }
    else
      n(v, C, D);
  }, Fe = (m, C, D, K = !1, b = !1) => {
    const {
      type: v,
      props: E,
      ref: R,
      children: U,
      dynamicChildren: V,
      shapeFlag: ee,
      patchFlag: J,
      dirs: oe,
      cacheIndex: ae,
      memo: he
    } = m;
    if ((J === -2 || V && V.hasOnce) && (b = !1), R != null && (eo(), Hn(R, null, D, m, !0), to()), ae != null && (!m.ctx || m.ctx === C) && (C.renderCache[ae] = void 0), ee & 256 && C.ctx.deactivate(m))
      return;
    const Be = ee & 1 && oe, Y = !hn(m);
    let $e;
    if (Y && ($e = E && E.onVnodeBeforeUnmount) && Vt($e, C, m), ee & 6)
      Ne(m.component, D, K);
    else {
      if (ee & 128) {
        m.suspense.unmount(D, K);
        return;
      }
      Be && Do(m, null, C, "beforeUnmount"), ee & 64 ? m.type.remove(
        m,
        C,
        D,
        Tt,
        K
      ) : V && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !V.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (v !== fe || J > 0 && J & 64) ? tt(
        V,
        C,
        D,
        !1,
        !0
      ) : (v === fe && J & 384 || !b && ee & 16) && tt(U, C, D), K && Ge(m);
    }
    const qe = he != null && ae == null;
    (Y && ($e = E && E.onVnodeUnmounted) || Be || qe) && st(() => {
      $e && Vt($e, C, m), Be && Do(m, null, C, "unmounted"), qe && (m.el = null);
    }, D);
  }, Ge = (m) => {
    const { type: C, el: D, anchor: K, transition: b } = m, v = C === fe;
    if (v && !b) {
      Ce(D, K);
      return;
    }
    if (C === Fi) {
      B(m), b && !b.persisted && b.afterLeave && b.afterLeave();
      return;
    }
    const E = v ? er(m) : m, R = () => {
      v ? c(D) && Ce(D, K) : r(D), b && !b.persisted && b.afterLeave && b.afterLeave();
    };
    if (E && E.shapeFlag & 1 && b && !b.persisted) {
      const { leave: U, delayLeave: V } = b, ee = E.el, J = () => U(ee, R);
      V ? V(ee, R, J) : J();
    } else
      R();
  }, Ce = (m, C) => {
    let D;
    for (; m !== C; )
      D = g(m), r(m), m = D;
    r(C);
  }, Ne = (m, C, D) => {
    const { bum: K, scope: b, job: v, subTree: E, um: R, m: U, a: V } = m;
    Ql(U), Ql(V), K && Nr(K), b.stop(), v ? (v.flags |= 8, Fe(E, m, C, D)) : E && (E.transition = m.vnode.transition, Fe(E, m, C, D)), R && st(R, C);
    const ee = () => {
      m.isUnmounted = !0;
    };
    ee.flags = 16, st(ee, C);
  }, tt = (m, C, D, K = !1, b = !1, v = 0) => {
    for (let E = v; E < m.length; E++)
      Fe(m[E], C, D, K, b);
  }, je = (m) => {
    if (m.shapeFlag & 6)
      return je(m.component.subTree);
    if (m.shapeFlag & 128)
      return m.suspense.next();
    const C = g(m.anchor || m.el), D = C && C[Nd];
    return D ? g(D) : C;
  }, ro = (m, C, D) => {
    const K = m && C._vnode ? void 0 : m && m.component ? m.component.uid : mp();
    gf(() => {
      m == null ? C._vnode && Fe(C._vnode, null, null, !0) : L(
        C._vnode || null,
        m,
        C,
        null,
        null,
        null,
        D
      ), C._vnode = m;
    }, K);
  }, Tt = {
    p: L,
    um: Fe,
    m: De,
    r: Ge,
    mt: te,
    mc: z,
    pc: me,
    pbc: W,
    n: je,
    o: e
  };
  return {
    render: ro,
    hydrate: void 0,
    createApp: Gf(ro)
  };
}
function Di({ type: e, props: t }, o) {
  return o === "svg" && e === "foreignObject" || o === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : o;
}
function Fo({ effect: e, job: t }, o) {
  o ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function dp(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Ga(e, t, o = !1) {
  const n = e.children, r = t.children;
  if (le(n) && le(r))
    for (let i = 0; i < n.length; i++) {
      const a = n[i];
      let l = r[i];
      l.shapeFlag & 1 && !l.dynamicChildren && ((l.patchFlag <= 0 || l.patchFlag === 32) && (l = r[i] = co(r[i]), l.el = a.el), !o && l.patchFlag !== -2 && Ga(a, l)), l.type === vi && (l.patchFlag === -1 && (l = r[i] = co(l)), l.el = a.el), l.type === at && !l.el && (l.el = a.el);
    }
}
function up(e) {
  const t = e.slice(), o = [0];
  let n, r, i, a, l;
  const s = e.length;
  for (n = 0; n < s; n++) {
    const d = e[n];
    if (d !== 0) {
      if (r = o[o.length - 1], e[r] < d) {
        t[n] = r, o.push(n);
        continue;
      }
      for (i = 0, a = o.length - 1; i < a; )
        l = i + a >> 1, e[o[l]] < d ? i = l + 1 : a = l;
      d < e[o[i]] && (i > 0 && (t[n] = o[i - 1]), o[i] = n);
    }
  }
  for (i = o.length, a = o[i - 1]; i-- > 0; )
    o[i] = a, a = t[a];
  return o;
}
function cu(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : cu(t);
}
function Ql(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Kn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Kn(t.subTree);
  const o = e.suspense;
  return o && o.activeBranch ? Kn(o.activeBranch) : null;
}
const fu = (e) => e.__isSuspense, cp = /* @__PURE__ */ Symbol("_deferredEnter");
function fp(e, t) {
  t && t.pendingBranch ? le(e) ? t.effects.push(...e) : t.effects.push(e) : hf(e);
}
const fe = /* @__PURE__ */ Symbol.for("v-fgt"), vi = /* @__PURE__ */ Symbol.for("v-txt"), at = /* @__PURE__ */ Symbol.for("v-cmt"), Fi = /* @__PURE__ */ Symbol.for("v-stc"), go = [];
let _t = null;
function w(e = !1) {
  go.push(_t = e ? null : []);
}
function qa() {
  go.pop(), _t = go[go.length - 1] || null;
}
let or = 1;
function ei(e, t = !1) {
  or += e, e < 0 && _t && t && (_t.hasOnce = !0);
}
function pu(e) {
  return e.dynamicChildren = or > 0 ? _t || qo : null, qa(), or > 0 && _t && _t.push(e), e;
}
function T(e, t, o, n, r, i) {
  return pu(
    h(
      e,
      t,
      o,
      n,
      r,
      i,
      !0
    )
  );
}
function ve(e, t, o, n, r) {
  return pu(
    Q(
      e,
      t,
      o,
      n,
      r,
      !0
    )
  );
}
function bn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Go(e, t) {
  return e.type === t.type && e.key === t.key;
}
const hu = ({ key: e }) => e ?? null, Wr = ({
  ref: e,
  ref_key: t,
  ref_for: o
}) => (typeof e == "number" && (e = "" + e), e != null ? We(e) || /* @__PURE__ */ ct(e) || ke(e) ? { i: it, r: e, k: t, f: !!o } : e : null);
function h(e, t = null, o = null, n = 0, r = null, i = e === fe ? 0 : 1, a = !1, l = !1) {
  const s = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && hu(t),
    ref: t && Wr(t),
    scopeId: Fd,
    slotScopeIds: null,
    children: o,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: i,
    patchFlag: n,
    dynamicProps: r,
    dynamicChildren: null,
    appContext: null,
    ctx: it
  };
  return l ? (ti(s, o), i & 128 && e.normalize(s)) : o && (s.shapeFlag |= We(o) ? 8 : 16), or > 0 && // avoid a block node from tracking itself
  !a && // has current parent block
  _t && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (s.patchFlag > 0 || i & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  s.patchFlag !== 32 && _t.push(s), s;
}
const Q = pp;
function pp(e, t = null, o = null, n = 0, r = null, i = !1) {
  if ((!e || e === Yd) && (e = at), bn(e)) {
    const l = Ao(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return o && ti(l, o), or > 0 && !i && _t && (l.shapeFlag & 6 ? _t[_t.indexOf(e)] = l : _t.push(l)), l.patchFlag = -2, l;
  }
  if ($p(e) && (e = e.__vccOpts), t) {
    t = hp(t);
    let { class: l, style: s } = t;
    l && !We(l) && (t.class = et(l)), ze(s) && (/* @__PURE__ */ Va(s) && !le(s) && (s = Je({}, s)), t.style = Gt(s));
  }
  const a = We(e) ? 1 : fu(e) ? 128 : gi(e) ? 64 : ze(e) ? 4 : ke(e) ? 2 : 0;
  return h(
    e,
    t,
    o,
    n,
    r,
    a,
    i,
    !0
  );
}
function hp(e) {
  return e ? /* @__PURE__ */ Va(e) ? Je({}, e) : iu(e) ? Je({}, e[vu] || e) : e : null;
}
function Ao(e, t, o = !1, n = !1) {
  const { props: r, ref: i, patchFlag: a, children: l, transition: s } = e, d = t ? X(r || {}, t) : r, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: d,
    key: d && hu(d),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      o && i ? le(i) ? i.concat(Wr(t)) : [i, Wr(t)] : Wr(t)
    ) : i,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: l,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== fe ? a === -1 ? 16 : a | 16 : a,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: s,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && Ao(e.ssContent),
    ssFallback: e.ssFallback && Ao(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return s && n && Xo(
    u,
    s.clone(u)
  ), u;
}
function Ae(e = " ", t = 0) {
  return Q(vi, null, e, t);
}
function G(e = "", t = !1) {
  return t ? (w(), ve(at, null, e)) : Q(at, null, e);
}
function Kt(e) {
  return e == null || typeof e == "boolean" ? Q(at) : le(e) ? Q(
    fe,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : bn(e) ? co(e) : Q(vi, null, String(e));
}
function co(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ao(e);
}
function ti(e, t) {
  let o = 0;
  const { shapeFlag: n } = e;
  if (t == null)
    t = null;
  else if (le(t))
    o = 16;
  else if (typeof t == "object")
    if (n & 65) {
      const r = t.default;
      r && (r._c && (r._d = !1), ti(e, r()), r._c && (r._d = !0));
      return;
    } else {
      o = 32;
      const r = t._;
      !r && !iu(t) ? t._ctx = it : r === 3 && it && (it.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (ke(t)) {
    if (n & 65) {
      ti(e, { default: t });
      return;
    }
    t = { default: t, _ctx: it }, o = 32;
  } else
    t = String(t), n & 64 ? (o = 16, t = [Ae(t)]) : o = 8;
  e.children = t, e.shapeFlag |= o;
}
function X(...e) {
  const t = {};
  for (let o = 0; o < e.length; o++) {
    const n = e[o];
    for (const r in n)
      if (r === "class")
        t.class !== n.class && (t.class = et([t.class, n.class]));
      else if (r === "style")
        t.style = Gt([t.style, n.style]);
      else if (li(r)) {
        const i = t[r], a = n[r];
        a && i !== a && !(le(i) && i.includes(a)) ? t[r] = i ? [].concat(i, a) : a : a == null && i == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !si(r) && (t[r] = a);
      } else r !== "" && (t[r] = n[r]);
  }
  return t;
}
function Vt(e, t, o, n = null) {
  zt(e, t, 7, [
    o,
    n
  ]);
}
const gp = /* @__PURE__ */ Qd();
let gu = 0;
function mp() {
  return gu;
}
function bp(e, t, o) {
  const n = e.type, r = (t ? t.appContext : e.appContext) || gp, i = {
    uid: gu++,
    vnode: e,
    type: n,
    parent: t,
    appContext: r,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Fc(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(r.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: lu(n, r),
    emitsOptions: eu(n, r),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: Ve,
    // inheritAttrs
    inheritAttrs: n.inheritAttrs,
    // state
    ctx: Ve,
    data: Ve,
    props: Ve,
    attrs: Ve,
    slots: Ve,
    refs: Ve,
    setupState: Ve,
    setupContext: null,
    // suspense related
    suspense: o,
    suspenseId: o ? o.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return i.ctx = { _: i }, i.root = t ? t.root : i, i.emit = Yf.bind(null, i), e.ce && e.ce(i), i;
}
let ut = null;
const nr = () => ut || it;
let oi, rr;
{
  const e = ci(), t = (o, n) => {
    let r;
    return (r = e[o]) || (r = e[o] = []), r.push(n), (i) => {
      r.length > 1 ? r.forEach((a) => a(i)) : r[0](i);
    };
  };
  oi = t(
    "__VUE_INSTANCE_SETTERS__",
    (o) => ut = o
  ), rr = t(
    "__VUE_SSR_SETTERS__",
    (o) => ir = o
  );
}
const Tr = (e) => {
  const t = ut;
  return oi(e), e.scope.on(), () => {
    e.scope.off(), oi(t);
  };
}, es = () => {
  ut && ut.scope.off(), oi(null);
};
function mu(e) {
  return e.vnode.shapeFlag & 4;
}
let ir = !1;
function vp(e, t = !1, o = !1) {
  t && rr(t);
  const { props: n, children: r } = e.vnode, i = mu(e);
  tp(e, n, i, t), ip(e, r, o || t);
  const a = i ? yp(e, t) : void 0;
  return t && rr(!1), a;
}
function yp(e, t) {
  const o = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, jf);
  const { setup: n } = o;
  if (n) {
    eo();
    const r = e.setupContext = n.length > 1 ? wp(e) : null, i = Tr(e), a = Br(
      n,
      e,
      0,
      [
        e.props,
        r
      ]
    ), l = ud(a);
    if (to(), i(), (l || e.sp) && !hn(e) && Gd(e), l) {
      if (a.then(es, es), t)
        return a.then((s) => {
          rr(!0);
          try {
            ts(e, s, t);
          } finally {
            rr(!1);
          }
        }).catch((s) => {
          pi(s, e, 0, void 0, !0), e.ssrRender = (d, u) => u("<!---->");
        });
      e.asyncDep = a;
    } else
      ts(e, a);
  } else
    bu(e);
}
function ts(e, t, o) {
  ke(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ze(t) && (e.setupState = Ad(t)), bu(e);
}
function bu(e, t, o) {
  const n = e.type;
  e.render || (e.render = n.render || Jt);
  {
    const r = Tr(e);
    eo();
    try {
      Vf(e);
    } finally {
      to(), r();
    }
  }
}
const vu = /* @__PURE__ */ Symbol(), kp = {
  get(e, t) {
    return dt(e, "get", ""), t === vu ? e : e[t];
  }
};
function wp(e) {
  const t = (o) => {
    e.exposed = o || {};
  };
  return {
    attrs: new Proxy(e.attrs, kp),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function yi(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Ad(rf(e.exposed)), {
    get(t, o) {
      if (o in t)
        return t[o];
      if (o in Wn)
        return Wn[o](e);
    },
    has(t, o) {
      return o in t || o in Wn;
    }
  })) : e.proxy;
}
function Cp(e, t = !0) {
  return ke(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function $p(e) {
  return ke(e) && "__vccOpts" in e;
}
const be = (e, t) => /* @__PURE__ */ df(e, t, ir);
function xp(e, t, o) {
  try {
    ei(-1);
    const n = arguments.length;
    return n === 2 ? ze(t) && !le(t) ? bn(t) ? Q(e, null, [t]) : Q(e, t) : Q(e, null, t) : (n > 3 ? o = Array.prototype.slice.call(arguments, 2) : n === 3 && bn(o) && (o = [o]), Q(e, t, o));
  } finally {
    ei(1);
  }
}
const Sp = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ra;
const os = typeof window < "u" && window.trustedTypes;
if (os)
  try {
    ra = /* @__PURE__ */ os.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const yu = ra ? (e) => ra.createHTML(e) : (e) => e, Op = "http://www.w3.org/2000/svg", _p = "http://www.w3.org/1998/Math/MathML", uo = typeof document < "u" ? document : null, ns = uo && /* @__PURE__ */ uo.createElement("template"), Bp = {
  insert: (e, t, o) => {
    t.insertBefore(e, o || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, o, n) => {
    const r = t === "svg" ? uo.createElementNS(Op, e) : t === "mathml" ? uo.createElementNS(_p, e) : o ? uo.createElement(e, { is: o }) : uo.createElement(e);
    return e === "select" && n && n.multiple != null && r.setAttribute("multiple", n.multiple), r;
  },
  createText: (e) => uo.createTextNode(e),
  createComment: (e) => uo.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => uo.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, o, n, r, i) {
    const a = o ? o.previousSibling : t.lastChild;
    if (r && (r === i || r.nextSibling))
      for (; t.insertBefore(r.cloneNode(!0), o), !(r === i || !(r = r.nextSibling)); )
        ;
    else {
      ns.innerHTML = yu(
        n === "svg" ? `<svg>${e}</svg>` : n === "mathml" ? `<math>${e}</math>` : e
      );
      const l = ns.content;
      if (n === "svg" || n === "mathml") {
        const s = l.firstChild;
        for (; s.firstChild; )
          l.appendChild(s.firstChild);
        l.removeChild(s);
      }
      t.insertBefore(l, o);
    }
    return [
      // first
      a ? a.nextSibling : t.firstChild,
      // last
      o ? o.previousSibling : t.lastChild
    ];
  }
}, $o = "transition", Bn = "animation", ar = /* @__PURE__ */ Symbol("_vtc"), ku = {
  name: String,
  type: String,
  css: {
    type: Boolean,
    default: !0
  },
  duration: [String, Number, Object],
  enterFromClass: String,
  enterActiveClass: String,
  enterToClass: String,
  appearFromClass: String,
  appearActiveClass: String,
  appearToClass: String,
  leaveFromClass: String,
  leaveActiveClass: String,
  leaveToClass: String
}, Tp = /* @__PURE__ */ Je(
  {},
  Hd,
  ku
), Ip = (e) => (e.displayName = "Transition", e.props = Tp, e), Ya = /* @__PURE__ */ Ip(
  (e, { slots: t }) => xp(Sf, Lp(e), t)
), jo = (e, t = []) => {
  le(e) ? e.forEach((o) => o(...t)) : e && e(...t);
}, rs = (e) => e ? le(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function Lp(e) {
  const t = {};
  for (const P in e)
    P in ku || (t[P] = e[P]);
  if (e.css === !1)
    return t;
  const {
    name: o = "v",
    type: n,
    duration: r,
    enterFromClass: i = `${o}-enter-from`,
    enterActiveClass: a = `${o}-enter-active`,
    enterToClass: l = `${o}-enter-to`,
    appearFromClass: s = i,
    appearActiveClass: d = a,
    appearToClass: u = l,
    leaveFromClass: c = `${o}-leave-from`,
    leaveActiveClass: g = `${o}-leave-active`,
    leaveToClass: y = `${o}-leave-to`
  } = e, O = Pp(r), L = O && O[0], _ = O && O[1], {
    onBeforeEnter: j,
    onEnter: F,
    onEnterCancelled: q,
    onLeave: B,
    onLeaveCancelled: M,
    onBeforeAppear: H = j,
    onAppear: $ = F,
    onAppearCancelled: z = q
  } = t, Z = (P, I, te, ce) => {
    P._enterResolve = void 0, P._enterCancelled = ce, Vo(P, I ? u : l), Vo(P, I ? d : a), te && te();
  }, W = (P, I) => {
    P._leaveResolve = void 0, P._isLeaving = !1, Vo(P, c), Vo(P, y), Vo(P, g), I && I();
  }, A = (P) => (I, te) => {
    const ce = P ? $ : F, ie = () => {
      I._enterResolve === ie && Z(I, P, te);
    };
    I._enterResolve = ie, jo(ce, [I, ie]), is(() => {
      Vo(I, P ? s : i), I._enterResolve === ie && (lo(I, P ? u : l), rs(ce) || as(I, n, L, ie));
    });
  };
  return Je(t, {
    onBeforeEnter(P) {
      jo(j, [P]), lo(P, i), lo(P, a);
    },
    onBeforeAppear(P) {
      jo(H, [P]), lo(P, s), lo(P, d);
    },
    onEnter: A(!1),
    onAppear: A(!0),
    onLeave(P, I) {
      P._isLeaving = !0;
      const te = () => {
        P._leaveResolve === te && W(P, I);
      };
      P._leaveResolve = te, lo(P, c), P._enterCancelled ? (lo(P, g), ds(P)) : (ds(P), lo(P, g)), is(() => {
        P._leaveResolve === te && (Vo(P, c), lo(P, y), rs(B) || as(P, n, _, te));
      }), jo(B, [P, te]);
    },
    onEnterCancelled(P) {
      Z(P, !1, void 0, !0), jo(q, [P]);
    },
    onAppearCancelled(P) {
      Z(P, !0, void 0, !0), jo(z, [P]);
    },
    onLeaveCancelled(P) {
      W(P), jo(M, [P]);
    }
  });
}
function Pp(e) {
  if (e == null)
    return null;
  if (ze(e))
    return [ji(e.enter), ji(e.leave)];
  {
    const t = ji(e);
    return [t, t];
  }
}
function ji(e) {
  return Tc(e);
}
function lo(e, t) {
  t.split(/\s+/).forEach((o) => o && e.classList.add(o)), (e[ar] || (e[ar] = /* @__PURE__ */ new Set())).add(t);
}
function Vo(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.remove(n));
  const o = e[ar];
  o && (o.delete(t), o.size || (e[ar] = void 0));
}
function is(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let Ap = 0;
function as(e, t, o, n) {
  const r = e._endId = ++Ap, i = () => {
    r === e._endId && n();
  };
  if (o != null)
    return setTimeout(i, o);
  const { type: a, timeout: l, propCount: s } = Ep(e, t);
  if (!a)
    return n();
  const d = a + "end";
  let u = 0;
  const c = () => {
    e.removeEventListener(d, g), i();
  }, g = (y) => {
    y.target === e && ++u >= s && c();
  };
  setTimeout(() => {
    u < s && c();
  }, l + 1), e.addEventListener(d, g);
}
function Ep(e, t) {
  const o = window.getComputedStyle(e), n = (O) => (o[O] || "").split(", "), r = n(`${$o}Delay`), i = n(`${$o}Duration`), a = ls(r, i), l = n(`${Bn}Delay`), s = n(`${Bn}Duration`), d = ls(l, s);
  let u = null, c = 0, g = 0;
  t === $o ? a > 0 && (u = $o, c = a, g = i.length) : t === Bn ? d > 0 && (u = Bn, c = d, g = s.length) : (c = Math.max(a, d), u = c > 0 ? a > d ? $o : Bn : null, g = u ? u === $o ? i.length : s.length : 0);
  const y = u === $o && /\b(?:transform|all)(?:,|$)/.test(
    n(`${$o}Property`).toString()
  );
  return {
    type: u,
    timeout: c,
    propCount: g,
    hasTransform: y
  };
}
function ls(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((o, n) => ss(o) + ss(e[n])));
}
function ss(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function ds(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function zp(e, t, o) {
  const n = e[ar];
  n && (t = (t ? [t, ...n] : [...n]).join(" ")), t == null ? e.removeAttribute("class") : o ? e.setAttribute("class", t) : e.className = t;
}
const ni = /* @__PURE__ */ Symbol("_vod"), wu = /* @__PURE__ */ Symbol("_vsh"), Ho = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, { transition: o }) {
    e[ni] = e.style.display === "none" ? "" : e.style.display, o && t ? o.beforeEnter(e) : Tn(e, t);
  },
  mounted(e, { value: t }, { transition: o }) {
    o && t && o.enter(e);
  },
  updated(e, { value: t, oldValue: o }, { transition: n }) {
    !t != !o && (n ? t ? (n.beforeEnter(e), Tn(e, !0), n.enter(e)) : n.leave(e, () => {
      Tn(e, !1);
    }) : Tn(e, t));
  },
  beforeUnmount(e, { value: t }) {
    Tn(e, t);
  }
};
function Tn(e, t) {
  e.style.display = t ? e[ni] : "none", e[wu] = !t;
}
const Rp = /* @__PURE__ */ Symbol(""), Mp = /(?:^|;)\s*display\s*:/;
function Dp(e, t, o) {
  const n = e.style, r = We(o);
  let i = !1;
  if (o && !r) {
    if (t)
      if (We(t))
        for (const a of t.split(";")) {
          const l = a.slice(0, a.indexOf(":")).trim();
          o[l] == null && En(n, l, "");
        }
      else
        for (const a in t)
          o[a] == null && En(n, a, "");
    for (const a in o) {
      a === "display" && (i = !0);
      const l = o[a];
      l != null ? jp(
        e,
        a,
        !We(t) && t ? t[a] : void 0,
        l
      ) || En(n, a, l) : En(n, a, "");
    }
  } else if (r) {
    if (t !== o) {
      const a = n[Rp];
      a && (o += ";" + a), n.cssText = o, i = Mp.test(o);
    }
  } else t && e.removeAttribute("style");
  ni in e && ((!r || t !== o) && (e[ni] = i ? n.display : ""), e[wu] && (n.display = "none"));
}
const Rr = /\s*!important$/;
function En(e, t, o) {
  if (le(o))
    o.forEach((n) => En(e, t, n));
  else if (o == null && (o = ""), t.startsWith("--"))
    Rr.test(o) ? e.setProperty(t, o.replace(Rr, ""), "important") : e.setProperty(t, o);
  else {
    const n = Fp(e, t);
    Rr.test(o) ? e.setProperty(
      zo(n),
      o.replace(Rr, ""),
      "important"
    ) : e[n] = o;
  }
}
const us = ["Webkit", "Moz", "ms"], Vi = {};
function Fp(e, t) {
  const o = Vi[t];
  if (o)
    return o;
  let n = vt(t);
  if (n !== "filter" && n in e)
    return Vi[t] = n;
  n = ui(n);
  for (let r = 0; r < us.length; r++) {
    const i = us[r] + n;
    if (i in e)
      return Vi[t] = i;
  }
  return t;
}
function jp(e, t, o, n) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && We(n) && o === n;
}
const cs = "http://www.w3.org/1999/xlink";
function fs(e, t, o, n, r, i = Rc(t)) {
  n && t.startsWith("xlink:") ? o == null ? e.removeAttributeNS(cs, t.slice(6, t.length)) : e.setAttributeNS(cs, t, o) : o == null || i && !hd(o) ? e.removeAttribute(t) : e.setAttribute(
    t,
    i ? "" : jt(o) ? String(o) : o
  );
}
function ps(e, t, o, n, r) {
  if (t === "innerHTML" || t === "textContent") {
    o != null && (e[t] = t === "innerHTML" ? yu(o) : o);
    return;
  }
  const i = e.tagName;
  if (t === "value" && i !== "PROGRESS" && // custom elements may use _value internally
  !i.includes("-")) {
    const l = i === "OPTION" ? e.getAttribute("value") || "" : e.value, s = o == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(o);
    (l !== s || !("_value" in e)) && (e.value = s), o == null && e.removeAttribute(t), e._value = o;
    return;
  }
  let a = !1;
  if (o === "" || o == null) {
    const l = typeof e[t];
    l === "boolean" ? o = hd(o) : o == null && l === "string" ? (o = "", a = !0) : l === "number" && (o = 0, a = !0);
  }
  try {
    e[t] = o;
  } catch {
  }
  a && e.removeAttribute(r || t);
}
function Oo(e, t, o, n) {
  e.addEventListener(t, o, n);
}
function Vp(e, t, o, n) {
  e.removeEventListener(t, o, n);
}
const hs = /* @__PURE__ */ Symbol("_vei");
function Np(e, t, o, n, r = null) {
  const i = e[hs] || (e[hs] = {}), a = i[t];
  if (n && a)
    a.value = n;
  else {
    const [l, s] = Kp(t);
    if (n) {
      const d = i[t] = qp(
        n,
        r
      );
      Oo(e, l, d, s);
    } else a && (Vp(e, l, a, s), i[t] = void 0);
  }
}
const Hp = /(Once|Passive|Capture)$/, Wp = /^on:?(?:Once|Passive|Capture)$/;
function Kp(e) {
  let t, o;
  for (; (o = e.match(Hp)) && !Wp.test(e); )
    t || (t = {}), e = e.slice(0, e.length - o[1].length), t[o[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : zo(e.slice(2)), t];
}
let Ni = 0;
const Up = /* @__PURE__ */ Promise.resolve(), Gp = () => Ni || (Up.then(() => Ni = 0), Ni = Date.now());
function qp(e, t) {
  const o = (n) => {
    if (!n._vts)
      n._vts = Date.now();
    else if (n._vts <= o.attached)
      return;
    const r = o.value;
    if (le(r)) {
      const i = n.stopImmediatePropagation;
      n.stopImmediatePropagation = () => {
        i.call(n), n._stopped = !0;
      };
      const a = r.slice(), l = [n];
      for (let s = 0; s < a.length && !n._stopped; s++) {
        const d = a[s];
        d && zt(
          d,
          t,
          5,
          l
        );
      }
    } else
      zt(
        r,
        t,
        5,
        [n]
      );
  };
  return o.value = e, o.attached = Gp(), o;
}
const gs = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Yp = (e, t, o, n, r, i) => {
  const a = r === "svg";
  t === "class" ? zp(e, n, a) : t === "style" ? Dp(e, o, n) : li(t) ? si(t) || Np(e, t, o, n, i) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Zp(e, t, n, a)) ? (ps(e, t, n), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && fs(e, t, n, a, i, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Xp(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !We(n))) ? ps(e, vt(t), n, i, t) : (t === "true-value" ? e._trueValue = n : t === "false-value" && (e._falseValue = n), fs(e, t, n, a));
};
function Zp(e, t, o, n) {
  if (n)
    return !!(t === "innerHTML" || t === "textContent" || t in e && gs(t) && ke(o));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const r = e.tagName;
    if (r === "IMG" || r === "VIDEO" || r === "CANVAS" || r === "SOURCE")
      return !1;
  }
  return gs(t) && We(o) ? !1 : t in e;
}
function Xp(e, t) {
  const o = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!o)
    return !1;
  const n = vt(t);
  return Array.isArray(o) ? o.some((r) => vt(r) === n) : Object.keys(o).some((r) => vt(r) === n);
}
const vn = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return le(t) ? (o) => Nr(t, o) : t;
};
function Jp(e) {
  e.target.composing = !0;
}
function ms(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Zt = /* @__PURE__ */ Symbol("_assign"), Mr = /* @__PURE__ */ Symbol("_initialValue");
function Hi(e, t, o) {
  return t && (e = e.trim()), o && (e = _r(e)), e;
}
const Un = {
  created(e, { modifiers: { lazy: t, trim: o, number: n } }, r) {
    e.parentNode && (e.type === "text" ? e[Mr] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Mr] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Zt] = vn(r);
    const i = n || r.props && r.props.type === "number";
    Oo(e, t ? "change" : "input", (a) => {
      a.target.composing || e[Zt](Hi(e.value, o, i));
    }), (o || i) && Oo(e, "change", () => {
      e.value = Hi(e.value, o, i);
    }), t || (Oo(e, "compositionstart", Jp), Oo(e, "compositionend", ms), Oo(e, "change", ms));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: o, number: n } }) {
    const r = t ?? "", i = e[Mr];
    delete e[Mr], i !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== i ? e[Zt](Hi(e.value, o, n)) : e.value = r;
  },
  beforeUpdate(e, { value: t, oldValue: o, modifiers: { lazy: n, trim: r, number: i } }, a) {
    if (e[Zt] = vn(a), e.composing) return;
    const l = (i || e.type === "number") && !/^0\d/.test(e.value) ? _r(e.value) : e.value, s = t ?? "";
    if (l === s)
      return;
    const d = e.getRootNode();
    (d instanceof Document || d instanceof ShadowRoot) && d.activeElement === e && e.type !== "range" && (n && t === o || r && e.value.trim() === s) || (e.value = s);
  }
}, Qp = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, o) {
    e[Zt] = vn(o), Oo(e, "change", () => {
      const n = e._modelValue, r = lr(e), i = e.checked, a = e[Zt];
      if (le(n)) {
        const l = Ea(n, r), s = l !== -1;
        if (i && !s)
          a(n.concat(r));
        else if (!i && s) {
          const d = [...n];
          d.splice(l, 1), a(d);
        }
      } else if (bo(n)) {
        const l = new Set(n);
        i ? l.add(r) : l.delete(r), a(l);
      } else
        a(Cu(e, i));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: bs,
  beforeUpdate(e, t, o) {
    e[Zt] = vn(o), bs(e, t, o);
  }
};
function bs(e, { value: t, oldValue: o }, n) {
  e._modelValue = t;
  let r;
  if (le(t))
    r = Ea(t, n.props.value) > -1;
  else if (bo(t))
    r = t.has(n.props.value);
  else {
    if (t === o) return;
    r = vo(t, Cu(e, !0));
  }
  e.checked !== r && (e.checked = r);
}
const eh = {
  // <select multiple> value need to be deep traversed
  deep: !0,
  created(e, { value: t, modifiers: { number: o } }, n) {
    e._modelValue = t, Oo(e, "change", () => {
      const r = Array.prototype.filter.call(e.options, (s) => s.selected).map(
        (s) => o ? _r(lr(s)) : lr(s)
      ), i = e.multiple, a = i ? bo(e._modelValue) ? new Set(r) : r : r[0], l = e._pendingValue = [
        i,
        i ? le(a) ? r.slice() : r : a
      ];
      try {
        e[Zt](a);
      } finally {
        wt(() => {
          e._pendingValue === l && (e._pendingValue = void 0);
        });
      }
    }), e[Zt] = vn(n);
  },
  // set value in mounted & updated because <select> relies on its children
  // <option>s.
  mounted(e, { value: t, modifiers: { number: o } }) {
    vs(e, t, o);
  },
  beforeUpdate(e, { value: t }, o) {
    e._modelValue = t, e[Zt] = vn(o);
  },
  updated(e, { value: t, modifiers: { number: o } }) {
    const n = e._pendingValue;
    e._pendingValue = void 0, (!n || n[0] !== e.multiple || !th(t, n[1], n[0])) && vs(e, t, o);
  }
};
function th(e, t, o) {
  if (!o || le(e)) return vo(e, t);
  if (bo(e)) {
    if (e.size !== t.length) return !1;
    for (const n of t)
      if (!e.has(n)) return !1;
    return !0;
  }
  return !1;
}
function vs(e, t, o = !1) {
  const n = e.multiple, r = le(t);
  if (!(n && !r && !bo(t))) {
    for (let i = 0, a = e.options.length; i < a; i++) {
      const l = e.options[i], s = lr(l);
      if (n)
        if (r) {
          const d = typeof s;
          d === "string" || d === "number" ? l.selected = t.some((u) => String(u) === String(s)) : l.selected = Ea(t, s) > -1;
        } else
          l.selected = t.has(s) || o && typeof s == "string" && t.has(_r(s));
      else if (vo(lr(l), t)) {
        e.selectedIndex !== i && (e.selectedIndex = i);
        return;
      }
    }
    !n && e.selectedIndex !== -1 && (e.selectedIndex = -1);
  }
}
function lr(e) {
  return "_value" in e ? e._value : e.value;
}
function Cu(e, t) {
  const o = t ? "_trueValue" : "_falseValue";
  return o in e ? e[o] : t;
}
const oh = ["ctrl", "shift", "alt", "meta"], nh = {
  stop: (e) => e.stopPropagation(),
  prevent: (e) => e.preventDefault(),
  self: (e) => e.target !== e.currentTarget,
  ctrl: (e) => !e.ctrlKey,
  shift: (e) => !e.shiftKey,
  alt: (e) => !e.altKey,
  meta: (e) => !e.metaKey,
  left: (e) => "button" in e && e.button !== 0,
  middle: (e) => "button" in e && e.button !== 1,
  right: (e) => "button" in e && e.button !== 2,
  exact: (e, t) => oh.some((o) => e[`${o}Key`] && !t.includes(o))
}, Xt = (e, t) => {
  if (!e) return e;
  const o = e._withMods || (e._withMods = {}), n = t.join(".");
  return o[n] || (o[n] = ((r, ...i) => {
    for (let a = 0; a < t.length; a++) {
      const l = nh[t[a]];
      if (l && l(r, t)) return;
    }
    return e(r, ...i);
  }));
}, rh = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, Gn = (e, t) => {
  const o = e._withKeys || (e._withKeys = {}), n = t.join(".");
  return o[n] || (o[n] = ((r) => {
    if (!("key" in r))
      return;
    const i = zo(r.key);
    if (t.some(
      (a) => a === i || rh[a] === i
    ))
      return e(r);
  }));
}, ih = /* @__PURE__ */ Je({ patchProp: Yp }, Bp);
let ys;
function ah() {
  return ys || (ys = lp(ih));
}
const lh = ((...e) => {
  const t = ah().createApp(...e), { mount: o } = t;
  return t.mount = (n) => {
    const r = dh(n);
    if (!r) return;
    const i = t._component;
    !ke(i) && !i.render && !i.template && (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
    const a = o(r, !1, sh(r));
    return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
  }, t;
});
function sh(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function dh(e) {
  return We(e) ? document.querySelector(e) : e;
}
const Ke = /* @__PURE__ */ Gr(window.wbLocale.language);
window.addEventListener("wb:language", () => {
  Ke.value = window.wbLocale.language;
});
function f(e, ...t) {
  return Ke.value, window.wt(e, ...t);
}
var uh = Object.defineProperty, ks = Object.getOwnPropertySymbols, ch = Object.prototype.hasOwnProperty, fh = Object.prototype.propertyIsEnumerable, ws = (e, t, o) => t in e ? uh(e, t, { enumerable: !0, configurable: !0, writable: !0, value: o }) : e[t] = o, ph = (e, t) => {
  for (var o in t || (t = {})) ch.call(t, o) && ws(e, o, t[o]);
  if (ks) for (var o of ks(t)) fh.call(t, o) && ws(e, o, t[o]);
  return e;
};
function on(e) {
  return e == null || e === "" || Array.isArray(e) && e.length === 0 || !(e instanceof Date) && typeof e == "object" && Object.keys(e).length === 0;
}
function ia(e, t, o = /* @__PURE__ */ new WeakSet()) {
  if (e === t) return !0;
  if (!e || !t || typeof e != "object" || typeof t != "object" || o.has(e) || o.has(t)) return !1;
  o.add(e).add(t);
  let n = Array.isArray(e), r = Array.isArray(t), i, a, l;
  if (n && r) {
    if (a = e.length, a != t.length) return !1;
    for (i = a; i-- !== 0; ) if (!ia(e[i], t[i], o)) return !1;
    return !0;
  }
  if (n != r) return !1;
  let s = e instanceof Date, d = t instanceof Date;
  if (s != d) return !1;
  if (s && d) return e.getTime() == t.getTime();
  let u = e instanceof RegExp, c = t instanceof RegExp;
  if (u != c) return !1;
  if (u && c) return e.toString() == t.toString();
  let g = Object.keys(e);
  if (a = g.length, a !== Object.keys(t).length) return !1;
  for (i = a; i-- !== 0; ) if (!Object.prototype.hasOwnProperty.call(t, g[i])) return !1;
  for (i = a; i-- !== 0; ) if (l = g[i], !ia(e[l], t[l], o)) return !1;
  return !0;
}
function hh(e, t) {
  return ia(e, t);
}
function ki(e) {
  return typeof e == "function" && "call" in e && "apply" in e;
}
function _e(e) {
  return !on(e);
}
function fo(e, t) {
  if (!e || !t) return null;
  try {
    let o = e[t];
    if (_e(o)) return o;
  } catch {
  }
  if (Object.keys(e).length) {
    if (ki(t)) return t(e);
    if (t.indexOf(".") === -1) return e[t];
    {
      let o = t.split("."), n = e;
      for (let r = 0, i = o.length; r < i; ++r) {
        if (n == null) return null;
        n = n[o[r]];
      }
      return n;
    }
  }
  return null;
}
function Za(e, t, o) {
  return o ? fo(e, o) === fo(t, o) : hh(e, t);
}
function Qt(e, t = !0) {
  return e instanceof Object && e.constructor === Object && (t || Object.keys(e).length !== 0);
}
function $u(e = {}, t = {}) {
  let o = ph({}, e);
  return Object.keys(t).forEach((n) => {
    let r = n;
    Qt(t[r]) && r in e && Qt(e[r]) ? o[r] = $u(e[r], t[r]) : o[r] = t[r];
  }), o;
}
function Xa(...e) {
  return e.reduce((t, o, n) => n === 0 ? o : $u(t, o), {});
}
function Cs(e, t) {
  let o = -1;
  if (_e(e)) try {
    o = e.findLastIndex(t);
  } catch {
    o = e.lastIndexOf([...e].reverse().find(t));
  }
  return o;
}
function Bt(e, ...t) {
  return ki(e) ? e(...t) : e;
}
function Ct(e, t = !0) {
  return typeof e == "string" && (t || e !== "");
}
function qt(e) {
  return Ct(e) ? e.replace(/(-|_)/g, "").toLowerCase() : e;
}
function Ja(e, t = "", o = {}) {
  let n = qt(t).split("."), r = n.shift();
  if (r) {
    if (Qt(e)) {
      let i = Object.keys(e).find((a) => qt(a) === r) || "";
      return Ja(Bt(e[i], o), n.join("."), o);
    }
    return;
  }
  return Bt(e, o);
}
function xu(e, t = !0) {
  return Array.isArray(e) && (t || e.length !== 0);
}
function gh(e) {
  return _e(e) && !isNaN(e);
}
function mh(e = "") {
  return _e(e) && e.length === 1 && !!e.match(/\S| /);
}
function Jo(e, t) {
  if (t) {
    let o = t.test(e);
    return t.lastIndex = 0, o;
  }
  return !1;
}
function bh(...e) {
  return Xa(...e);
}
function qn(e) {
  return e && e.replace(/\/\*(?:(?!\*\/)[\s\S])*\*\/|[\r\n\t]+/g, "").replace(/ {2,}/g, " ").replace(/ ([{:}]) /g, "$1").replace(/([;,]) /g, "$1").replace(/ !/g, "!").replace(/: /g, ":").trim();
}
function Pt(e) {
  if (e && /[\xC0-\xFF\u0100-\u017E]/.test(e)) {
    let t = { A: /[\xC0-\xC5\u0100\u0102\u0104]/g, AE: /[\xC6]/g, C: /[\xC7\u0106\u0108\u010A\u010C]/g, D: /[\xD0\u010E\u0110]/g, E: /[\xC8-\xCB\u0112\u0114\u0116\u0118\u011A]/g, G: /[\u011C\u011E\u0120\u0122]/g, H: /[\u0124\u0126]/g, I: /[\xCC-\xCF\u0128\u012A\u012C\u012E\u0130]/g, IJ: /[\u0132]/g, J: /[\u0134]/g, K: /[\u0136]/g, L: /[\u0139\u013B\u013D\u013F\u0141]/g, N: /[\xD1\u0143\u0145\u0147\u014A]/g, O: /[\xD2-\xD6\xD8\u014C\u014E\u0150]/g, OE: /[\u0152]/g, R: /[\u0154\u0156\u0158]/g, S: /[\u015A\u015C\u015E\u0160]/g, T: /[\u0162\u0164\u0166]/g, U: /[\xD9-\xDC\u0168\u016A\u016C\u016E\u0170\u0172]/g, W: /[\u0174]/g, Y: /[\xDD\u0176\u0178]/g, Z: /[\u0179\u017B\u017D]/g, a: /[\xE0-\xE5\u0101\u0103\u0105]/g, ae: /[\xE6]/g, c: /[\xE7\u0107\u0109\u010B\u010D]/g, d: /[\u010F\u0111]/g, e: /[\xE8-\xEB\u0113\u0115\u0117\u0119\u011B]/g, g: /[\u011D\u011F\u0121\u0123]/g, i: /[\xEC-\xEF\u0129\u012B\u012D\u012F\u0131]/g, ij: /[\u0133]/g, j: /[\u0135]/g, k: /[\u0137,\u0138]/g, l: /[\u013A\u013C\u013E\u0140\u0142]/g, n: /[\xF1\u0144\u0146\u0148\u014B]/g, p: /[\xFE]/g, o: /[\xF2-\xF6\xF8\u014D\u014F\u0151]/g, oe: /[\u0153]/g, r: /[\u0155\u0157\u0159]/g, s: /[\u015B\u015D\u015F\u0161]/g, t: /[\u0163\u0165\u0167]/g, u: /[\xF9-\xFC\u0169\u016B\u016D\u016F\u0171\u0173]/g, w: /[\u0175]/g, y: /[\xFD\xFF\u0177]/g, z: /[\u017A\u017C\u017E]/g };
    for (let o in t) e = e.replace(t[o], o);
  }
  return e;
}
function vh(e) {
  return Ct(e, !1) ? e[0].toUpperCase() + e.slice(1) : e;
}
function Su(e) {
  return Ct(e) ? e.replace(/(_)/g, "-").replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase() : e;
}
function Qa() {
  let e = /* @__PURE__ */ new Map();
  return { on(t, o) {
    let n = e.get(t);
    return n ? n.push(o) : n = [o], e.set(t, n), this;
  }, off(t, o) {
    let n = e.get(t);
    return n && n.splice(n.indexOf(o) >>> 0, 1), this;
  }, emit(t, o) {
    let n = e.get(t);
    n && n.forEach((r) => {
      r(o);
    });
  }, clear() {
    e.clear();
  } };
}
function bt(...e) {
  if (e) {
    let t = [];
    for (let o = 0; o < e.length; o++) {
      let n = e[o];
      if (!n) continue;
      let r = typeof n;
      if (r === "string" || r === "number") t.push(n);
      else if (r === "object") {
        let i = Array.isArray(n) ? [bt(...n)] : Object.entries(n).map(([a, l]) => l ? a : void 0);
        t = i.length ? t.concat(i.filter((a) => !!a)) : t;
      }
    }
    return t.join(" ").trim();
  }
}
function yh(e, t) {
  return e ? e.classList ? e.classList.contains(t) : new RegExp("(^| )" + t + "( |$)", "gi").test(e.className) : !1;
}
function sr(e, t) {
  if (e && t) {
    let o = (n) => {
      yh(e, n) || (e.classList ? e.classList.add(n) : e.className += " " + n);
    };
    [t].flat().filter(Boolean).forEach((n) => n.split(" ").forEach(o));
  }
}
function kh() {
  return window.innerWidth - document.documentElement.offsetWidth;
}
function wh(e) {
  typeof e == "string" ? sr(document.body, e || "p-overflow-hidden") : (e != null && e.variableName && document.body.style.setProperty(e.variableName, kh() + "px"), sr(document.body, (e == null ? void 0 : e.className) || "p-overflow-hidden"));
}
function Yn(e, t) {
  if (e && t) {
    let o = (n) => {
      e.classList ? e.classList.remove(n) : e.className = e.className.replace(new RegExp("(^|\\b)" + n.split(" ").join("|") + "(\\b|$)", "gi"), " ");
    };
    [t].flat().filter(Boolean).forEach((n) => n.split(" ").forEach(o));
  }
}
function Ch(e) {
  typeof e == "string" ? Yn(document.body, e || "p-overflow-hidden") : (e != null && e.variableName && document.body.style.removeProperty(e.variableName), Yn(document.body, (e == null ? void 0 : e.className) || "p-overflow-hidden"));
}
function aa(e) {
  for (let t of document == null ? void 0 : document.styleSheets) try {
    for (let o of t == null ? void 0 : t.cssRules) for (let n of o == null ? void 0 : o.style) if (e.test(n)) return { name: n, value: o.style.getPropertyValue(n).trim() };
  } catch {
  }
  return null;
}
function Ou(e) {
  let t = { width: 0, height: 0 };
  if (e) {
    let [o, n] = [e.style.visibility, e.style.display], r = e.getBoundingClientRect();
    e.style.visibility = "hidden", e.style.display = "block", t.width = r.width || e.offsetWidth, t.height = r.height || e.offsetHeight, e.style.display = n, e.style.visibility = o;
  }
  return t;
}
function el() {
  let e = window, t = document, o = t.documentElement, n = t.getElementsByTagName("body")[0], r = e.innerWidth || o.clientWidth || n.clientWidth, i = e.innerHeight || o.clientHeight || n.clientHeight;
  return { width: r, height: i };
}
function la(e) {
  return e ? Math.abs(e.scrollLeft) : 0;
}
function $h() {
  let e = document.documentElement;
  return (window.pageXOffset || la(e)) - (e.clientLeft || 0);
}
function xh() {
  let e = document.documentElement;
  return (window.pageYOffset || e.scrollTop) - (e.clientTop || 0);
}
function sa(e) {
  return e ? getComputedStyle(e).direction === "rtl" : !1;
}
function _u(e, t, o = !0) {
  var n, r, i, a;
  if (e) {
    let l = e.offsetParent ? { width: e.offsetWidth, height: e.offsetHeight } : Ou(e), s = l.height, d = l.width, u = t.offsetHeight, c = t.offsetWidth, g = t.getBoundingClientRect(), y = xh(), O = $h(), L = el(), _, j, F = "top";
    g.top + u + s > L.height ? (_ = g.top + y - s, F = "bottom", _ < 0 && (_ = y)) : _ = u + g.top + y, g.left + d > L.width ? j = Math.max(0, g.left + O + c - d) : j = g.left + O, sa(e) ? e.style.insetInlineEnd = j + "px" : e.style.insetInlineStart = j + "px", e.style.top = _ + "px", e.style.transformOrigin = F, o && (e.style.marginTop = F === "bottom" ? `calc(${(r = (n = aa(/-anchor-gutter$/)) == null ? void 0 : n.value) != null ? r : "2px"} * -1)` : (a = (i = aa(/-anchor-gutter$/)) == null ? void 0 : i.value) != null ? a : "");
  }
}
function tl(e, t) {
  e && (typeof t == "string" ? e.style.cssText = t : Object.entries(t || {}).forEach(([o, n]) => e.style[o] = n));
}
function wi(e, t) {
  return e instanceof HTMLElement ? e.offsetWidth : 0;
}
function Sh(e, t, o = !0, n = void 0) {
  var r;
  if (e) {
    let i = e.offsetParent ? { width: e.offsetWidth, height: e.offsetHeight } : Ou(e), a = t.offsetHeight, l = t.getBoundingClientRect(), s = el(), d, u, c = n ?? "top";
    if (!n && l.top + a + i.height > s.height ? (d = -1 * i.height, c = "bottom", l.top + d < 0 && (d = -1 * l.top)) : d = a, i.width > s.width ? u = l.left * -1 : l.left + i.width > s.width ? u = (l.left + i.width - s.width) * -1 : u = 0, e.style.top = d + "px", e.style.insetInlineStart = u + "px", e.style.transformOrigin = c, o) {
      let g = (r = aa(/-anchor-gutter$/)) == null ? void 0 : r.value;
      e.style.marginTop = c === "bottom" ? `calc(${g ?? "2px"} * -1)` : g ?? "";
    }
  }
}
function Bu(e) {
  if (e) {
    let t = e.parentNode;
    return t && t instanceof ShadowRoot && t.host && (t = t.host), t;
  }
  return null;
}
function Oh(e) {
  return !!(e !== null && typeof e < "u" && e.nodeName && Bu(e));
}
function nn(e) {
  return typeof Element < "u" ? e instanceof Element : e !== null && typeof e == "object" && e.nodeType === 1 && typeof e.nodeName == "string";
}
function ri(e, t = {}) {
  if (nn(e)) {
    let o = (n, r) => {
      var i, a;
      let l = (i = e == null ? void 0 : e.$attrs) != null && i[n] ? [(a = e == null ? void 0 : e.$attrs) == null ? void 0 : a[n]] : [];
      return [r].flat().reduce((s, d) => {
        if (d != null) {
          let u = typeof d;
          if (u === "string" || u === "number") s.push(d);
          else if (u === "object") {
            let c = Array.isArray(d) ? o(n, d) : Object.entries(d).map(([g, y]) => n === "style" && (y || y === 0) ? `${g.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}:${y}` : y ? g : void 0);
            s = c.length ? s.concat(c.filter((g) => !!g)) : s;
          }
        }
        return s;
      }, l);
    };
    Object.entries(t).forEach(([n, r]) => {
      if (r != null) {
        let i = n.match(/^on(.+)/);
        i ? e.addEventListener(i[1].toLowerCase(), r) : n === "p-bind" || n === "pBind" ? ri(e, r) : (r = n === "class" ? [...new Set(o("class", r))].join(" ").trim() : n === "style" ? o("style", r).join(";").trim() : r, (e.$attrs = e.$attrs || {}) && (e.$attrs[n] = r), e.setAttribute(n, r));
      }
    });
  }
}
function Tu(e, t = {}, ...o) {
  {
    let n = document.createElement(e);
    return ri(n, t), n.append(...o), n;
  }
}
function _h(e, t) {
  return nn(e) ? Array.from(e.querySelectorAll(t)) : [];
}
function Eo(e, t) {
  return nn(e) ? e.matches(t) ? e : e.querySelector(t) : null;
}
function nt(e, t) {
  e && document.activeElement !== e && e.focus(t);
}
function zn(e, t) {
  if (nn(e)) {
    let o = e.getAttribute(t);
    return isNaN(o) ? o === "true" || o === "false" ? o === "true" : o : +o;
  }
}
function ol(e, t = "") {
  let o = _h(e, `button:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            [href]:not([tabindex = "-1"]):not([style*="display:none"]):not([hidden])${t},
            input:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            select:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            textarea:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            [tabIndex]:not([tabIndex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            [contenteditable]:not([tabIndex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t}`), n = [];
  for (let r of o) getComputedStyle(r).display != "none" && getComputedStyle(r).visibility != "hidden" && n.push(r);
  return n;
}
function dn(e, t) {
  let o = ol(e, t);
  return o.length > 0 ? o[0] : null;
}
function _o(e) {
  if (e) {
    let t = e.offsetHeight, o = getComputedStyle(e);
    return t -= parseFloat(o.paddingTop) + parseFloat(o.paddingBottom) + parseFloat(o.borderTopWidth) + parseFloat(o.borderBottomWidth), t;
  }
  return 0;
}
function Iu(e, t) {
  let o = ol(e, t);
  return o.length > 0 ? o[o.length - 1] : null;
}
function Yo(e) {
  if (e) {
    let t = e.getBoundingClientRect();
    return { top: t.top + (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0), left: t.left + (window.pageXOffset || la(document.documentElement) || la(document.body) || 0) };
  }
  return { top: "auto", left: "auto" };
}
function nl(e, t) {
  return e ? e.offsetHeight : 0;
}
function Lu(e, t = []) {
  let o = Bu(e);
  return o === null ? t : Lu(o, t.concat([o]));
}
function Bh(e) {
  let t = [];
  if (e) {
    let o = Lu(e), n = /(auto|scroll)/, r = (i) => {
      try {
        let a = window.getComputedStyle(i, null);
        return n.test(a.getPropertyValue("overflow")) || n.test(a.getPropertyValue("overflowX")) || n.test(a.getPropertyValue("overflowY"));
      } catch {
        return !1;
      }
    };
    for (let i of o) {
      let a = i.nodeType === 1 && i.dataset.scrollselectors;
      if (a) {
        let l = a.split(",");
        for (let s of l) {
          let d = Eo(i, s);
          d && r(d) && t.push(d);
        }
      }
      i.nodeType !== 9 && r(i) && t.push(i);
    }
  }
  return t;
}
function Yt(e) {
  if (e) {
    let t = e.offsetWidth, o = getComputedStyle(e);
    return t -= parseFloat(o.paddingLeft) + parseFloat(o.paddingRight) + parseFloat(o.borderLeftWidth) + parseFloat(o.borderRightWidth), t;
  }
  return 0;
}
function Th() {
  return /(android)/i.test(navigator.userAgent);
}
function rl() {
  return !!(typeof window < "u" && window.document && window.document.createElement);
}
function $s(e, t = "") {
  return nn(e) ? e.matches(`button:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            [href][clientHeight][clientWidth]:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            input:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            select:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            textarea:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            [tabIndex]:not([tabIndex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
            [contenteditable]:not([tabIndex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t}`) : !1;
}
function ii(e) {
  return !!(e && e.offsetParent != null);
}
function Pu() {
  return "ontouchstart" in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
}
function il(e, t = "", o) {
  nn(e) && o !== null && o !== void 0 && e.setAttribute(t, o);
}
var Dr = {};
function Ih(e = "pui_id_") {
  return Object.hasOwn(Dr, e) || (Dr[e] = 0), Dr[e]++, `${e}${Dr[e]}`;
}
function Lh() {
  let e = [], t = (a, l, s = 999) => {
    let d = r(a, l, s), u = d.value + (d.key === a ? 0 : s) + 1;
    return e.push({ key: a, value: u }), u;
  }, o = (a) => {
    e = e.filter((l) => l.value !== a);
  }, n = (a, l) => r(a).value, r = (a, l, s = 0) => [...e].reverse().find((d) => !0) || { key: a, value: s }, i = (a) => a && parseInt(a.style.zIndex, 10) || 0;
  return { get: i, set: (a, l, s) => {
    l && (l.style.zIndex = String(t(a, !0, s)));
  }, clear: (a) => {
    a && (o(i(a)), a.style.zIndex = "");
  }, getCurrent: (a) => n(a) };
}
var mo = Lh(), Ph = Object.defineProperty, Ah = Object.defineProperties, Eh = Object.getOwnPropertyDescriptors, ai = Object.getOwnPropertySymbols, Au = Object.prototype.hasOwnProperty, Eu = Object.prototype.propertyIsEnumerable, xs = (e, t, o) => t in e ? Ph(e, t, { enumerable: !0, configurable: !0, writable: !0, value: o }) : e[t] = o, Dt = (e, t) => {
  for (var o in t || (t = {})) Au.call(t, o) && xs(e, o, t[o]);
  if (ai) for (var o of ai(t)) Eu.call(t, o) && xs(e, o, t[o]);
  return e;
}, Wi = (e, t) => Ah(e, Eh(t)), so = (e, t) => {
  var o = {};
  for (var n in e) Au.call(e, n) && t.indexOf(n) < 0 && (o[n] = e[n]);
  if (e != null && ai) for (var n of ai(e)) t.indexOf(n) < 0 && Eu.call(e, n) && (o[n] = e[n]);
  return o;
};
function zh(...e) {
  return Xa(...e);
}
var Rh = Qa(), rt = Rh, dr = /{([^}]*)}/g, zu = /(\d+\s+[\+\-\*\/]\s+\d+)/g, Ru = /var\([^)]+\)/g;
function Ss(e) {
  return Ct(e) ? e.replace(/[A-Z]/g, (t, o) => o === 0 ? t : "." + t.toLowerCase()).toLowerCase() : e;
}
function Mh(e) {
  return Qt(e) && e.hasOwnProperty("$value") && e.hasOwnProperty("$type") ? e.$value : e;
}
function Dh(e) {
  return e.replaceAll(/ /g, "").replace(/[^\w]/g, "-");
}
function da(e = "", t = "") {
  return Dh(`${Ct(e, !1) && Ct(t, !1) ? `${e}-` : e}${t}`);
}
function Mu(e = "", t = "") {
  return `--${da(e, t)}`;
}
function Fh(e = "") {
  let t = (e.match(/{/g) || []).length, o = (e.match(/}/g) || []).length;
  return (t + o) % 2 !== 0;
}
function Du(e, t = "", o = "", n = [], r) {
  if (Ct(e)) {
    let i = e.trim();
    if (Fh(i)) return;
    if (Jo(i, dr)) {
      let a = i.replaceAll(dr, (l) => {
        let s = l.replace(/{|}/g, "").split(".").filter((d) => !n.some((u) => Jo(d, u)));
        return `var(${Mu(o, Su(s.join("-")))}${_e(r) ? `, ${r}` : ""})`;
      });
      return Jo(a.replace(Ru, "0"), zu) ? `calc(${a})` : a;
    }
    return i;
  } else if (gh(e)) return e;
}
function jh(e, t, o) {
  Ct(t, !1) && e.push(`${t}:${o};`);
}
function un(e, t) {
  return e ? `${e}{${t}}` : "";
}
function Fu(e, t) {
  if (e.indexOf("dt(") === -1) return e;
  function o(a, l) {
    let s = [], d = 0, u = "", c = null, g = 0;
    for (; d <= a.length; ) {
      let y = a[d];
      if ((y === '"' || y === "'" || y === "`") && a[d - 1] !== "\\" && (c = c === y ? null : y), !c && (y === "(" && g++, y === ")" && g--, (y === "," || d === a.length) && g === 0)) {
        let O = u.trim();
        O.startsWith("dt(") ? s.push(Fu(O, l)) : s.push(n(O)), u = "", d++;
        continue;
      }
      y !== void 0 && (u += y), d++;
    }
    return s;
  }
  function n(a) {
    let l = a[0];
    if ((l === '"' || l === "'" || l === "`") && a[a.length - 1] === l) return a.slice(1, -1);
    let s = Number(a);
    return isNaN(s) ? a : s;
  }
  let r = [], i = [];
  for (let a = 0; a < e.length; a++) if (e[a] === "d" && e.slice(a, a + 3) === "dt(") i.push(a), a += 2;
  else if (e[a] === ")" && i.length > 0) {
    let l = i.pop();
    i.length === 0 && r.push([l, a]);
  }
  if (!r.length) return e;
  for (let a = r.length - 1; a >= 0; a--) {
    let [l, s] = r[a], d = e.slice(l + 3, s), u = o(d, t), c = t(...u);
    e = e.slice(0, l) + c + e.slice(s + 1);
  }
  return e;
}
var al = (e) => {
  var t;
  let o = Ee.getTheme(), n = ua(o, e, void 0, "variable"), r = (t = n == null ? void 0 : n.match(/--[\w-]+/g)) == null ? void 0 : t[0], i = ua(o, e, void 0, "value");
  return { name: r, variable: n, value: i };
}, Qo = (...e) => ua(Ee.getTheme(), ...e), ua = (e = {}, t, o, n) => {
  if (t) {
    let { variable: r, options: i } = Ee.defaults || {}, { prefix: a, transform: l } = (e == null ? void 0 : e.options) || i || {}, s = Jo(t, dr) ? t : `{${t}}`;
    return n === "value" || on(n) && l === "strict" ? Ee.getTokenValue(t) : Du(s, void 0, a, [r.excludedKeyRegex], o);
  }
  return "";
};
function Fr(e, ...t) {
  if (e instanceof Array) {
    let o = e.reduce((n, r, i) => {
      var a;
      return n + r + ((a = Bt(t[i], { dt: Qo })) != null ? a : "");
    }, "");
    return Fu(o, Qo);
  }
  return Bt(e, { dt: Qo });
}
function Vh(e, t = {}) {
  let o = Ee.defaults.variable, { prefix: n = o.prefix, selector: r = o.selector, excludedKeyRegex: i = o.excludedKeyRegex } = t, a = [], l = [], s = [{ node: e, path: n }];
  for (; s.length; ) {
    let { node: u, path: c } = s.pop();
    for (let g in u) {
      let y = u[g], O = Mh(y), L = Jo(g, i) ? da(c) : da(c, Su(g));
      if (Qt(O)) s.push({ node: O, path: L });
      else {
        let _ = Mu(L), j = Du(O, L, n, [i]);
        jh(l, _, j);
        let F = L;
        n && F.startsWith(n + "-") && (F = F.slice(n.length + 1)), a.push(F.replace(/-/g, "."));
      }
    }
  }
  let d = l.join("");
  return { value: l, tokens: a, declarations: d, css: un(r, d) };
}
var Rt = { regex: { rules: { class: { pattern: /^\.([a-zA-Z][\w-]*)$/, resolve(e) {
  return { type: "class", selector: e, matched: this.pattern.test(e.trim()) };
} }, attr: { pattern: /^\[(.*)\]$/, resolve(e) {
  return { type: "attr", selector: `:root${e},:host${e}`, matched: this.pattern.test(e.trim()) };
} }, media: { pattern: /^@media (.*)$/, resolve(e) {
  return { type: "media", selector: e, matched: this.pattern.test(e.trim()) };
} }, system: { pattern: /^system$/, resolve(e) {
  return { type: "system", selector: "@media (prefers-color-scheme: dark)", matched: this.pattern.test(e.trim()) };
} }, custom: { resolve(e) {
  return { type: "custom", selector: e, matched: !0 };
} } }, resolve(e) {
  let t = Object.keys(this.rules).filter((o) => o !== "custom").map((o) => this.rules[o]);
  return [e].flat().map((o) => {
    var n;
    return (n = t.map((r) => r.resolve(o)).find((r) => r.matched)) != null ? n : this.rules.custom.resolve(o);
  });
} }, _toVariables(e, t) {
  return Vh(e, { prefix: t == null ? void 0 : t.prefix });
}, getCommon({ name: e = "", theme: t = {}, params: o, set: n, defaults: r }) {
  var i, a, l, s, d, u, c;
  let { preset: g, options: y } = t, O, L, _, j, F, q, B;
  if (_e(g) && y.transform !== "strict") {
    let { primitive: M, semantic: H, extend: $ } = g, z = H || {}, { colorScheme: Z } = z, W = so(z, ["colorScheme"]), A = $ || {}, { colorScheme: P } = A, I = so(A, ["colorScheme"]), te = Z || {}, { dark: ce } = te, ie = so(te, ["dark"]), re = P || {}, { dark: me } = re, Ue = so(re, ["dark"]), Re = _e(M) ? this._toVariables({ primitive: M }, y) : {}, De = _e(W) ? this._toVariables({ semantic: W }, y) : {}, Fe = _e(ie) ? this._toVariables({ light: ie }, y) : {}, Ge = _e(ce) ? this._toVariables({ dark: ce }, y) : {}, Ce = _e(I) ? this._toVariables({ semantic: I }, y) : {}, Ne = _e(Ue) ? this._toVariables({ light: Ue }, y) : {}, tt = _e(me) ? this._toVariables({ dark: me }, y) : {}, [je, ro] = [(i = Re.declarations) != null ? i : "", Re.tokens], [Tt, Ro] = [(a = De.declarations) != null ? a : "", De.tokens || []], [m, C] = [(l = Fe.declarations) != null ? l : "", Fe.tokens || []], [D, K] = [(s = Ge.declarations) != null ? s : "", Ge.tokens || []], [b, v] = [(d = Ce.declarations) != null ? d : "", Ce.tokens || []], [E, R] = [(u = Ne.declarations) != null ? u : "", Ne.tokens || []], [U, V] = [(c = tt.declarations) != null ? c : "", tt.tokens || []];
    O = this.transformCSS(e, je, "light", "variable", y, n, r), L = ro;
    let ee = this.transformCSS(e, `${Tt}${m}`, "light", "variable", y, n, r), J = this.transformCSS(e, `${D}`, "dark", "variable", y, n, r);
    _ = `${ee}${J}`, j = [.../* @__PURE__ */ new Set([...Ro, ...C, ...K])];
    let oe = this.transformCSS(e, `${b}${E}color-scheme:light`, "light", "variable", y, n, r), ae = this.transformCSS(e, `${U}color-scheme:dark`, "dark", "variable", y, n, r);
    F = `${oe}${ae}`, q = [.../* @__PURE__ */ new Set([...v, ...R, ...V])], B = Bt(g.css, { dt: Qo });
  }
  return { primitive: { css: O, tokens: L }, semantic: { css: _, tokens: j }, global: { css: F, tokens: q }, style: B };
}, getPreset({ name: e = "", preset: t = {}, options: o, params: n, set: r, defaults: i, selector: a }) {
  var l, s, d;
  let u, c, g;
  if (_e(t) && o.transform !== "strict") {
    let y = e.replace("-directive", ""), O = t, { colorScheme: L, extend: _, css: j } = O, F = so(O, ["colorScheme", "extend", "css"]), q = _ || {}, { colorScheme: B } = q, M = so(q, ["colorScheme"]), H = L || {}, { dark: $ } = H, z = so(H, ["dark"]), Z = B || {}, { dark: W } = Z, A = so(Z, ["dark"]), P = _e(F) ? this._toVariables({ [y]: Dt(Dt({}, F), M) }, o) : {}, I = _e(z) ? this._toVariables({ [y]: Dt(Dt({}, z), A) }, o) : {}, te = _e($) ? this._toVariables({ [y]: Dt(Dt({}, $), W) }, o) : {}, [ce, ie] = [(l = P.declarations) != null ? l : "", P.tokens || []], [re, me] = [(s = I.declarations) != null ? s : "", I.tokens || []], [Ue, Re] = [(d = te.declarations) != null ? d : "", te.tokens || []], De = this.transformCSS(y, `${ce}${re}`, "light", "variable", o, r, i, a), Fe = this.transformCSS(y, Ue, "dark", "variable", o, r, i, a);
    u = `${De}${Fe}`, c = [.../* @__PURE__ */ new Set([...ie, ...me, ...Re])], g = Bt(j, { dt: Qo });
  }
  return { css: u, tokens: c, style: g };
}, getPresetC({ name: e = "", theme: t = {}, params: o, set: n, defaults: r }) {
  var i;
  let { preset: a, options: l } = t, s = (i = a == null ? void 0 : a.components) == null ? void 0 : i[e];
  return this.getPreset({ name: e, preset: s, options: l, params: o, set: n, defaults: r });
}, getPresetD({ name: e = "", theme: t = {}, params: o, set: n, defaults: r }) {
  var i, a;
  let l = e.replace("-directive", ""), { preset: s, options: d } = t, u = ((i = s == null ? void 0 : s.components) == null ? void 0 : i[l]) || ((a = s == null ? void 0 : s.directives) == null ? void 0 : a[l]);
  return this.getPreset({ name: l, preset: u, options: d, params: o, set: n, defaults: r });
}, applyDarkColorScheme(e) {
  return !(e.darkModeSelector === "none" || e.darkModeSelector === !1);
}, getColorSchemeOption(e, t) {
  var o;
  return this.applyDarkColorScheme(e) ? this.regex.resolve(e.darkModeSelector === !0 ? t.options.darkModeSelector : (o = e.darkModeSelector) != null ? o : t.options.darkModeSelector) : [];
}, getLayerOrder(e, t = {}, o, n) {
  let { cssLayer: r } = t;
  return r ? `@layer ${Bt(r.order || r.name || "primeui", o)}` : "";
}, getCommonStyleSheet({ name: e = "", theme: t = {}, params: o, props: n = {}, set: r, defaults: i }) {
  let a = this.getCommon({ name: e, theme: t, params: o, set: r, defaults: i }), l = Object.entries(n).reduce((s, [d, u]) => s.push(`${d}="${u}"`) && s, []).join(" ");
  return Object.entries(a || {}).reduce((s, [d, u]) => {
    if (Qt(u) && Object.hasOwn(u, "css")) {
      let c = qn(u.css), g = `${d}-variables`;
      s.push(`<style type="text/css" data-primevue-style-id="${g}" ${l}>${c}</style>`);
    }
    return s;
  }, []).join("");
}, getStyleSheet({ name: e = "", theme: t = {}, params: o, props: n = {}, set: r, defaults: i }) {
  var a;
  let l = { name: e, theme: t, params: o, set: r, defaults: i }, s = (a = e.includes("-directive") ? this.getPresetD(l) : this.getPresetC(l)) == null ? void 0 : a.css, d = Object.entries(n).reduce((u, [c, g]) => u.push(`${c}="${g}"`) && u, []).join(" ");
  return s ? `<style type="text/css" data-primevue-style-id="${e}-variables" ${d}>${qn(s)}</style>` : "";
}, createTokens(e = {}, t, o = "", n = "", r = {}) {
  let i = function(l, s = {}, d = []) {
    if (d.includes(this.path)) return console.warn(`Circular reference detected at ${this.path}`), { colorScheme: l, path: this.path, paths: s, value: void 0 };
    d.push(this.path), s.name = this.path, s.binding || (s.binding = {});
    let u = this.value;
    if (typeof this.value == "string" && dr.test(this.value)) {
      let c = this.value.trim().replace(dr, (g) => {
        var y;
        let O = g.slice(1, -1), L = this.tokens[O];
        if (!L) return console.warn(`Token not found for path: ${O}`), "__UNRESOLVED__";
        let _ = L.computed(l, s, d);
        return Array.isArray(_) && _.length === 2 ? `light-dark(${_[0].value},${_[1].value})` : (y = _ == null ? void 0 : _.value) != null ? y : "__UNRESOLVED__";
      });
      u = zu.test(c.replace(Ru, "0")) ? `calc(${c})` : c;
    }
    return on(s.binding) && delete s.binding, d.pop(), { colorScheme: l, path: this.path, paths: s, value: u.includes("__UNRESOLVED__") ? void 0 : u };
  }, a = (l, s, d) => {
    Object.entries(l).forEach(([u, c]) => {
      let g = Jo(u, t.variable.excludedKeyRegex) ? s : s ? `${s}.${Ss(u)}` : Ss(u), y = d ? `${d}.${u}` : u;
      Qt(c) ? a(c, g, y) : (r[g] || (r[g] = { paths: [], computed: (O, L = {}, _ = []) => {
        if (r[g].paths.length === 1) return r[g].paths[0].computed(r[g].paths[0].scheme, L.binding, _);
        if (O && O !== "none") for (let j = 0; j < r[g].paths.length; j++) {
          let F = r[g].paths[j];
          if (F.scheme === O) return F.computed(O, L.binding, _);
        }
        return r[g].paths.map((j) => j.computed(j.scheme, L[j.scheme], _));
      } }), r[g].paths.push({ path: y, value: c, scheme: y.includes("colorScheme.light") ? "light" : y.includes("colorScheme.dark") ? "dark" : "none", computed: i, tokens: r }));
    });
  };
  return a(e, o, n), r;
}, getTokenValue(e, t, o) {
  var n;
  let r = ((l) => l.split(".").filter((s) => !Jo(s.toLowerCase(), o.variable.excludedKeyRegex)).join("."))(t), i = t.includes("colorScheme.light") ? "light" : t.includes("colorScheme.dark") ? "dark" : void 0, a = [(n = e[r]) == null ? void 0 : n.computed(i)].flat().filter((l) => l);
  return a.length === 1 ? a[0].value : a.reduce((l = {}, s) => {
    let d = s, { colorScheme: u } = d, c = so(d, ["colorScheme"]);
    return l[u] = c, l;
  }, void 0);
}, getSelectorRule(e, t, o, n) {
  return o === "class" || o === "attr" ? un(_e(t) ? `${e}${t},${e} ${t}` : e, n) : un(e, un(t ?? ":root,:host", n));
}, transformCSS(e, t, o, n, r = {}, i, a, l) {
  if (_e(t)) {
    let { cssLayer: s } = r;
    if (n !== "style") {
      let d = this.getColorSchemeOption(r, a);
      t = o === "dark" ? d.reduce((u, { type: c, selector: g }) => (_e(g) && (u += g.includes("[CSS]") ? g.replace("[CSS]", t) : this.getSelectorRule(g, l, c, t)), u), "") : un(l ?? ":root,:host", t);
    }
    if (s) {
      let d = { name: "primeui" };
      Qt(s) && (d.name = Bt(s.name, { name: e, type: n })), _e(d.name) && (t = un(`@layer ${d.name}`, t), i == null || i.layerNames(d.name));
    }
    return t;
  }
  return "";
} }, Ee = { defaults: { variable: { prefix: "p", selector: ":root,:host", excludedKeyRegex: /^(primitive|semantic|components|directives|variables|colorscheme|light|dark|common|root|states|extend|css)$/gi }, options: { prefix: "p", darkModeSelector: "system", cssLayer: !1 } }, _theme: void 0, _layerNames: /* @__PURE__ */ new Set(), _loadedStyleNames: /* @__PURE__ */ new Set(), _loadingStyles: /* @__PURE__ */ new Set(), _tokens: {}, update(e = {}) {
  let { theme: t } = e;
  t && (this._theme = Wi(Dt({}, t), { options: Dt(Dt({}, this.defaults.options), t.options) }), this._tokens = Rt.createTokens(this.preset, this.defaults), this.clearLoadedStyleNames());
}, get theme() {
  return this._theme;
}, get preset() {
  var e;
  return ((e = this.theme) == null ? void 0 : e.preset) || {};
}, get options() {
  var e;
  return ((e = this.theme) == null ? void 0 : e.options) || {};
}, get tokens() {
  return this._tokens;
}, getTheme() {
  return this.theme;
}, setTheme(e) {
  this.update({ theme: e }), rt.emit("theme:change", e);
}, getPreset() {
  return this.preset;
}, setPreset(e) {
  this._theme = Wi(Dt({}, this.theme), { preset: e }), this._tokens = Rt.createTokens(e, this.defaults), this.clearLoadedStyleNames(), rt.emit("preset:change", e), rt.emit("theme:change", this.theme);
}, getOptions() {
  return this.options;
}, setOptions(e) {
  this._theme = Wi(Dt({}, this.theme), { options: e }), this.clearLoadedStyleNames(), rt.emit("options:change", e), rt.emit("theme:change", this.theme);
}, getLayerNames() {
  return [...this._layerNames];
}, setLayerNames(e) {
  this._layerNames.add(e);
}, getLoadedStyleNames() {
  return this._loadedStyleNames;
}, isStyleNameLoaded(e) {
  return this._loadedStyleNames.has(e);
}, setLoadedStyleName(e) {
  this._loadedStyleNames.add(e);
}, deleteLoadedStyleName(e) {
  this._loadedStyleNames.delete(e);
}, clearLoadedStyleNames() {
  this._loadedStyleNames.clear();
}, getTokenValue(e) {
  return Rt.getTokenValue(this.tokens, e, this.defaults);
}, getCommon(e = "", t) {
  return Rt.getCommon({ name: e, theme: this.theme, params: t, defaults: this.defaults, set: { layerNames: this.setLayerNames.bind(this) } });
}, getComponent(e = "", t) {
  let o = { name: e, theme: this.theme, params: t, defaults: this.defaults, set: { layerNames: this.setLayerNames.bind(this) } };
  return Rt.getPresetC(o);
}, getDirective(e = "", t) {
  let o = { name: e, theme: this.theme, params: t, defaults: this.defaults, set: { layerNames: this.setLayerNames.bind(this) } };
  return Rt.getPresetD(o);
}, getCustomPreset(e = "", t, o, n) {
  let r = { name: e, preset: t, options: this.options, selector: o, params: n, defaults: this.defaults, set: { layerNames: this.setLayerNames.bind(this) } };
  return Rt.getPreset(r);
}, getLayerOrderCSS(e = "") {
  return Rt.getLayerOrder(e, this.options, { names: this.getLayerNames() }, this.defaults);
}, transformCSS(e = "", t, o = "style", n) {
  return Rt.transformCSS(e, t, n, o, this.options, { layerNames: this.setLayerNames.bind(this) }, this.defaults);
}, getCommonStyleSheet(e = "", t, o = {}) {
  return Rt.getCommonStyleSheet({ name: e, theme: this.theme, params: t, props: o, defaults: this.defaults, set: { layerNames: this.setLayerNames.bind(this) } });
}, getStyleSheet(e, t, o = {}) {
  return Rt.getStyleSheet({ name: e, theme: this.theme, params: t, props: o, defaults: this.defaults, set: { layerNames: this.setLayerNames.bind(this) } });
}, onStyleMounted(e) {
  this._loadingStyles.add(e);
}, onStyleUpdated(e) {
  this._loadingStyles.add(e);
}, onStyleLoaded(e, { name: t }) {
  this._loadingStyles.size && (this._loadingStyles.delete(t), rt.emit(`theme:${t}:load`, e), !this._loadingStyles.size && rt.emit("theme:load"));
} };
function Nh(...e) {
  let t = Xa(...e);
  return Ee.setPreset(t), t;
}
var lt = {
  STARTS_WITH: "startsWith",
  CONTAINS: "contains",
  NOT_CONTAINS: "notContains",
  ENDS_WITH: "endsWith",
  EQUALS: "equals",
  NOT_EQUALS: "notEquals",
  LESS_THAN: "lt",
  LESS_THAN_OR_EQUAL_TO: "lte",
  GREATER_THAN: "gt",
  GREATER_THAN_OR_EQUAL_TO: "gte",
  DATE_IS: "dateIs",
  DATE_IS_NOT: "dateIsNot",
  DATE_BEFORE: "dateBefore",
  DATE_AFTER: "dateAfter"
};
function Os(e, t) {
  var o = typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
  if (!o) {
    if (Array.isArray(e) || (o = Hh(e)) || t) {
      o && (e = o);
      var n = 0, r = function() {
      };
      return { s: r, n: function() {
        return n >= e.length ? { done: !0 } : { done: !1, value: e[n++] };
      }, e: function(d) {
        throw d;
      }, f: r };
    }
    throw new TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
  }
  var i, a = !0, l = !1;
  return { s: function() {
    o = o.call(e);
  }, n: function() {
    var d = o.next();
    return a = d.done, d;
  }, e: function(d) {
    l = !0, i = d;
  }, f: function() {
    try {
      a || o.return == null || o.return();
    } finally {
      if (l) throw i;
    }
  } };
}
function Hh(e, t) {
  if (e) {
    if (typeof e == "string") return _s(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _s(e, t) : void 0;
  }
}
function _s(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
var Wh = {
  filter: function(t, o, n, r, i) {
    var a = [];
    if (!t)
      return a;
    var l = Os(t), s;
    try {
      for (l.s(); !(s = l.n()).done; ) {
        var d = s.value;
        if (typeof d == "string") {
          if (this.filters[r](d, n, i)) {
            a.push(d);
            continue;
          }
        } else {
          var u = Os(o), c;
          try {
            for (u.s(); !(c = u.n()).done; ) {
              var g = c.value, y = fo(d, g);
              if (this.filters[r](y, n, i)) {
                a.push(d);
                break;
              }
            }
          } catch (O) {
            u.e(O);
          } finally {
            u.f();
          }
        }
      }
    } catch (O) {
      l.e(O);
    } finally {
      l.f();
    }
    return a;
  },
  filters: {
    startsWith: function(t, o, n) {
      if (o == null || o === "")
        return !0;
      if (t == null)
        return !1;
      var r = Pt(o.toString()).toLocaleLowerCase(n), i = Pt(t.toString()).toLocaleLowerCase(n);
      return i.slice(0, r.length) === r;
    },
    contains: function(t, o, n) {
      if (o == null || o === "")
        return !0;
      if (t == null)
        return !1;
      var r = Pt(o.toString()).toLocaleLowerCase(n), i = Pt(t.toString()).toLocaleLowerCase(n);
      return i.indexOf(r) !== -1;
    },
    notContains: function(t, o, n) {
      if (o == null || o === "")
        return !0;
      if (t == null)
        return !1;
      var r = Pt(o.toString()).toLocaleLowerCase(n), i = Pt(t.toString()).toLocaleLowerCase(n);
      return i.indexOf(r) === -1;
    },
    endsWith: function(t, o, n) {
      if (o == null || o === "")
        return !0;
      if (t == null)
        return !1;
      var r = Pt(o.toString()).toLocaleLowerCase(n), i = Pt(t.toString()).toLocaleLowerCase(n);
      return i.indexOf(r, i.length - r.length) !== -1;
    },
    equals: function(t, o, n) {
      return o == null || o === "" ? !0 : t == null ? !1 : t.getTime && o.getTime ? t.getTime() === o.getTime() : Pt(t.toString()).toLocaleLowerCase(n) == Pt(o.toString()).toLocaleLowerCase(n);
    },
    notEquals: function(t, o, n) {
      return o == null || o === "" ? !1 : t == null ? !0 : t.getTime && o.getTime ? t.getTime() !== o.getTime() : Pt(t.toString()).toLocaleLowerCase(n) != Pt(o.toString()).toLocaleLowerCase(n);
    },
    in: function(t, o) {
      if (o == null || o.length === 0)
        return !0;
      for (var n = 0; n < o.length; n++)
        if (Za(t, o[n]))
          return !0;
      return !1;
    },
    between: function(t, o) {
      return o == null || o[0] == null || o[1] == null ? !0 : t == null ? !1 : t.getTime ? o[0].getTime() <= t.getTime() && t.getTime() <= o[1].getTime() : o[0] <= t && t <= o[1];
    },
    lt: function(t, o) {
      return o == null ? !0 : t == null ? !1 : t.getTime && o.getTime ? t.getTime() < o.getTime() : t < o;
    },
    lte: function(t, o) {
      return o == null ? !0 : t == null ? !1 : t.getTime && o.getTime ? t.getTime() <= o.getTime() : t <= o;
    },
    gt: function(t, o) {
      return o == null ? !0 : t == null ? !1 : t.getTime && o.getTime ? t.getTime() > o.getTime() : t > o;
    },
    gte: function(t, o) {
      return o == null ? !0 : t == null ? !1 : t.getTime && o.getTime ? t.getTime() >= o.getTime() : t >= o;
    },
    dateIs: function(t, o) {
      return o == null ? !0 : t == null ? !1 : (typeof t == "string" && (t = new Date(t)), typeof o == "string" && (o = new Date(o)), t.toDateString() === o.toDateString());
    },
    dateIsNot: function(t, o) {
      return o == null ? !0 : t == null ? !1 : (typeof t == "string" && (t = new Date(t)), typeof o == "string" && (o = new Date(o)), t.toDateString() !== o.toDateString());
    },
    dateBefore: function(t, o) {
      return o == null ? !0 : t == null ? !1 : (typeof t == "string" && (t = new Date(t)), typeof o == "string" && (o = new Date(o)), t.getTime() < o.getTime());
    },
    dateAfter: function(t, o) {
      return o == null ? !0 : t == null ? !1 : (typeof t == "string" && (t = new Date(t)), typeof o == "string" && (o = new Date(o)), t.getTime() > o.getTime());
    }
  },
  register: function(t, o) {
    this.filters[t] = o;
  }
}, Kh = `
    *,
    ::before,
    ::after {
        box-sizing: border-box;
    }

    .p-collapsible-enter-active {
        animation: p-animate-collapsible-expand 0.2s ease-out;
        overflow: hidden;
    }

    .p-collapsible-leave-active {
        animation: p-animate-collapsible-collapse 0.2s ease-out;
        overflow: hidden;
    }

    @keyframes p-animate-collapsible-expand {
        from {
            grid-template-rows: 0fr;
        }
        to {
            grid-template-rows: 1fr;
        }
    }

    @keyframes p-animate-collapsible-collapse {
        from {
            grid-template-rows: 1fr;
        }
        to {
            grid-template-rows: 0fr;
        }
    }

    .p-disabled,
    .p-disabled * {
        cursor: default;
        pointer-events: none;
        user-select: none;
    }

    .p-disabled,
    .p-component:disabled {
        opacity: dt('disabled.opacity');
    }

    .pi {
        font-size: dt('icon.size');
    }

    .p-icon {
        width: dt('icon.size');
        height: dt('icon.size');
    }

    .p-overlay-mask {
        background: var(--px-mask-background, dt('mask.background'));
        color: dt('mask.color');
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
    }

    .p-overlay-mask-enter-active {
        animation: p-animate-overlay-mask-enter dt('mask.transition.duration') forwards;
    }

    .p-overlay-mask-leave-active {
        animation: p-animate-overlay-mask-leave dt('mask.transition.duration') forwards;
    }

    @keyframes p-animate-overlay-mask-enter {
        from {
            background: transparent;
        }
        to {
            background: var(--px-mask-background, dt('mask.background'));
        }
    }
    @keyframes p-animate-overlay-mask-leave {
        from {
            background: var(--px-mask-background, dt('mask.background'));
        }
        to {
            background: transparent;
        }
    }

    .p-anchored-overlay-enter-active {
        animation: p-animate-anchored-overlay-enter 300ms cubic-bezier(.19,1,.22,1);
    }

    .p-anchored-overlay-leave-active {
        animation: p-animate-anchored-overlay-leave 300ms cubic-bezier(.19,1,.22,1);
    }

    @keyframes p-animate-anchored-overlay-enter {
        from {
            opacity: 0;
            transform: scale(0.93);
        }
    }

    @keyframes p-animate-anchored-overlay-leave {
        to {
            opacity: 0;
            transform: scale(0.93);
        }
    }
`;
function ur(e) {
  "@babel/helpers - typeof";
  return ur = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, ur(e);
}
function Bs(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Ts(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Bs(Object(o), !0).forEach(function(n) {
      Uh(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : Bs(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function Uh(e, t, o) {
  return (t = Gh(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function Gh(e) {
  var t = qh(e, "string");
  return ur(t) == "symbol" ? t : t + "";
}
function qh(e, t) {
  if (ur(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (ur(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Yh(e) {
  var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !0;
  nr() && nr().components ? kn(e) : t ? e() : wt(e);
}
var Zh = 0;
function Xh(e) {
  var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, o = /* @__PURE__ */ ne(!1), n = /* @__PURE__ */ ne(e), r = /* @__PURE__ */ ne(null), i = rl() ? window.document : void 0, a = t.document, l = a === void 0 ? i : a, s = t.immediate, d = s === void 0 ? !0 : s, u = t.manual, c = u === void 0 ? !1 : u, g = t.name, y = g === void 0 ? "style_".concat(++Zh) : g, O = t.id, L = O === void 0 ? void 0 : O, _ = t.media, j = _ === void 0 ? void 0 : _, F = t.nonce, q = F === void 0 ? void 0 : F, B = t.first, M = B === void 0 ? !1 : B, H = t.onMounted, $ = H === void 0 ? void 0 : H, z = t.onUpdated, Z = z === void 0 ? void 0 : z, W = t.onLoad, A = W === void 0 ? void 0 : W, P = t.props, I = P === void 0 ? {} : P, te = function() {
  }, ce = function(me) {
    var Ue = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
    if (l) {
      var Re = Ts(Ts({}, I), Ue), De = Re.name || y, Fe = Re.id || L, Ge = Re.nonce || q;
      r.value = l.querySelector('style[data-primevue-style-id="'.concat(De, '"]')) || l.getElementById(Fe) || l.createElement("style"), r.value.isConnected || (n.value = me || e, ri(r.value, {
        type: "text/css",
        id: Fe,
        media: j,
        nonce: Ge
      }), M ? l.head.prepend(r.value) : l.head.appendChild(r.value), il(r.value, "data-primevue-style-id", De), ri(r.value, Re), r.value.onload = function(Ce) {
        return A == null ? void 0 : A(Ce, {
          name: De
        });
      }, $ == null || $(De)), !o.value && (te = Me(n, function(Ce) {
        r.value.textContent = Ce, Z == null || Z(De);
      }, {
        immediate: !0
      }), o.value = !0);
    }
  }, ie = function() {
    !l || !o.value || (te(), Oh(r.value) && l.head.removeChild(r.value), o.value = !1, r.value = null);
  };
  return d && !c && Yh(ce), {
    id: L,
    name: y,
    el: r,
    css: n,
    unload: ie,
    load: ce,
    isLoaded: /* @__PURE__ */ Ur(o)
  };
}
function cr(e) {
  "@babel/helpers - typeof";
  return cr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, cr(e);
}
var Is, Ls, Ps, As;
function Es(e, t) {
  return tg(e) || eg(e, t) || Qh(e, t) || Jh();
}
function Jh() {
  throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Qh(e, t) {
  if (e) {
    if (typeof e == "string") return zs(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? zs(e, t) : void 0;
  }
}
function zs(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function eg(e, t) {
  var o = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
  if (o != null) {
    var n, r, i, a, l = [], s = !0, d = !1;
    try {
      if (i = (o = o.call(e)).next, t !== 0) for (; !(s = (n = i.call(o)).done) && (l.push(n.value), l.length !== t); s = !0) ;
    } catch (u) {
      d = !0, r = u;
    } finally {
      try {
        if (!s && o.return != null && (a = o.return(), Object(a) !== a)) return;
      } finally {
        if (d) throw r;
      }
    }
    return l;
  }
}
function tg(e) {
  if (Array.isArray(e)) return e;
}
function Rs(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Ki(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Rs(Object(o), !0).forEach(function(n) {
      og(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : Rs(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function og(e, t, o) {
  return (t = ng(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function ng(e) {
  var t = rg(e, "string");
  return cr(t) == "symbol" ? t : t + "";
}
function rg(e, t) {
  if (cr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (cr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function jr(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var ig = function(t) {
  var o = t.dt;
  return `
.p-hidden-accessible {
    border: 0;
    clip: rect(0 0 0 0);
    height: 1px;
    margin: -1px;
    opacity: 0;
    overflow: hidden;
    padding: 0;
    pointer-events: none;
    position: absolute;
    white-space: nowrap;
    width: 1px;
}

.p-overflow-hidden {
    overflow: hidden;
    padding-right: `.concat(o("scrollbar.width"), `;
}
`);
}, ag = {}, lg = {}, Se = {
  name: "base",
  css: ig,
  style: Kh,
  classes: ag,
  inlineStyles: lg,
  load: function(t) {
    var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : function(i) {
      return i;
    }, r = n(Fr(Is || (Is = jr(["", ""])), t));
    return _e(r) ? Xh(qn(r), Ki({
      name: this.name
    }, o)) : {};
  },
  loadCSS: function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
    return this.load(this.css, t);
  },
  loadStyle: function() {
    var t = this, o = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "";
    return this.load(this.style, o, function() {
      var r = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "";
      return Ee.transformCSS(o.name || t.name, "".concat(r).concat(Fr(Ls || (Ls = jr(["", ""])), n)));
    });
  },
  getCommonTheme: function(t) {
    return Ee.getCommon(this.name, t);
  },
  getComponentTheme: function(t) {
    return Ee.getComponent(this.name, t);
  },
  getDirectiveTheme: function(t) {
    return Ee.getDirective(this.name, t);
  },
  getPresetTheme: function(t, o, n) {
    return Ee.getCustomPreset(this.name, t, o, n);
  },
  getLayerOrderThemeCSS: function() {
    return Ee.getLayerOrderCSS(this.name);
  },
  getStyleSheet: function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
    if (this.css) {
      var n = Bt(this.css, {
        dt: Qo
      }) || "", r = qn(Fr(Ps || (Ps = jr(["", "", ""])), n, t)), i = Object.entries(o).reduce(function(a, l) {
        var s = Es(l, 2), d = s[0], u = s[1];
        return a.push("".concat(d, '="').concat(u, '"')) && a;
      }, []).join(" ");
      return _e(r) ? '<style type="text/css" data-primevue-style-id="'.concat(this.name, '" ').concat(i, ">").concat(r, "</style>") : "";
    }
    return "";
  },
  getCommonThemeStyleSheet: function(t) {
    var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
    return Ee.getCommonStyleSheet(this.name, t, o);
  },
  getThemeStyleSheet: function(t) {
    var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, n = [Ee.getStyleSheet(this.name, t, o)];
    if (this.style) {
      var r = this.name === "base" ? "global-style" : "".concat(this.name, "-style"), i = Fr(As || (As = jr(["", ""])), Bt(this.style, {
        dt: Qo
      })), a = qn(Ee.transformCSS(r, i)), l = Object.entries(o).reduce(function(s, d) {
        var u = Es(d, 2), c = u[0], g = u[1];
        return s.push("".concat(c, '="').concat(g, '"')) && s;
      }, []).join(" ");
      _e(a) && n.push('<style type="text/css" data-primevue-style-id="'.concat(r, '" ').concat(l, ">").concat(a, "</style>"));
    }
    return n.join("");
  },
  extend: function(t) {
    return Ki(Ki({}, this), {}, {
      css: void 0,
      style: void 0
    }, t);
  }
}, To = Qa();
function fr(e) {
  "@babel/helpers - typeof";
  return fr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, fr(e);
}
function Ms(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Vr(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ms(Object(o), !0).forEach(function(n) {
      sg(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : Ms(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function sg(e, t, o) {
  return (t = dg(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function dg(e) {
  var t = ug(e, "string");
  return fr(t) == "symbol" ? t : t + "";
}
function ug(e, t) {
  if (fr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (fr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var cg = {
  ripple: !1,
  inputStyle: null,
  inputVariant: null,
  locale: {
    startsWith: "Starts with",
    contains: "Contains",
    notContains: "Not contains",
    endsWith: "Ends with",
    equals: "Equals",
    notEquals: "Not equals",
    noFilter: "No Filter",
    lt: "Less than",
    lte: "Less than or equal to",
    gt: "Greater than",
    gte: "Greater than or equal to",
    dateIs: "Date is",
    dateIsNot: "Date is not",
    dateBefore: "Date is before",
    dateAfter: "Date is after",
    clear: "Clear",
    apply: "Apply",
    matchAll: "Match All",
    matchAny: "Match Any",
    addRule: "Add Rule",
    removeRule: "Remove Rule",
    accept: "Yes",
    reject: "No",
    choose: "Choose",
    upload: "Upload",
    cancel: "Cancel",
    completed: "Completed",
    pending: "Pending",
    fileSizeTypes: ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"],
    dayNames: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    dayNamesShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    dayNamesMin: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
    monthNames: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    monthNamesShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    chooseYear: "Choose Year",
    chooseMonth: "Choose Month",
    chooseDate: "Choose Date",
    prevDecade: "Previous Decade",
    nextDecade: "Next Decade",
    prevYear: "Previous Year",
    nextYear: "Next Year",
    prevMonth: "Previous Month",
    nextMonth: "Next Month",
    prevHour: "Previous Hour",
    nextHour: "Next Hour",
    prevMinute: "Previous Minute",
    nextMinute: "Next Minute",
    prevSecond: "Previous Second",
    nextSecond: "Next Second",
    am: "am",
    pm: "pm",
    today: "Today",
    weekHeader: "Wk",
    firstDayOfWeek: 0,
    showMonthAfterYear: !1,
    dateFormat: "mm/dd/yy",
    weak: "Weak",
    medium: "Medium",
    strong: "Strong",
    passwordPrompt: "Enter a password",
    emptyFilterMessage: "No results found",
    searchMessage: "{0} results are available",
    selectionMessage: "{0} items selected",
    emptySelectionMessage: "No selected item",
    emptySearchMessage: "No results found",
    fileChosenMessage: "{0} files",
    noFileChosenMessage: "No file chosen",
    emptyMessage: "No available options",
    aria: {
      trueLabel: "True",
      falseLabel: "False",
      nullLabel: "Not Selected",
      star: "1 star",
      stars: "{star} stars",
      selectAll: "All items selected",
      unselectAll: "All items unselected",
      close: "Close",
      previous: "Previous",
      next: "Next",
      navigation: "Navigation",
      scrollTop: "Scroll Top",
      moveTop: "Move Top",
      moveUp: "Move Up",
      moveDown: "Move Down",
      moveBottom: "Move Bottom",
      moveToTarget: "Move to Target",
      moveToSource: "Move to Source",
      moveAllToTarget: "Move All to Target",
      moveAllToSource: "Move All to Source",
      pageLabel: "Page {page}",
      firstPageLabel: "First Page",
      lastPageLabel: "Last Page",
      nextPageLabel: "Next Page",
      prevPageLabel: "Previous Page",
      rowsPerPageLabel: "Rows per page",
      jumpToPageDropdownLabel: "Jump to Page Dropdown",
      jumpToPageInputLabel: "Jump to Page Input",
      selectRow: "Row Selected",
      unselectRow: "Row Unselected",
      expandRow: "Row Expanded",
      collapseRow: "Row Collapsed",
      showFilterMenu: "Show Filter Menu",
      hideFilterMenu: "Hide Filter Menu",
      filterOperator: "Filter Operator",
      filterConstraint: "Filter Constraint",
      editRow: "Row Edit",
      saveEdit: "Save Edit",
      cancelEdit: "Cancel Edit",
      listView: "List View",
      gridView: "Grid View",
      slide: "Slide",
      slideNumber: "{slideNumber}",
      zoomImage: "Zoom Image",
      zoomIn: "Zoom In",
      zoomOut: "Zoom Out",
      rotateRight: "Rotate Right",
      rotateLeft: "Rotate Left",
      listLabel: "Option List"
    }
  },
  filterMatchModeOptions: {
    text: [lt.STARTS_WITH, lt.CONTAINS, lt.NOT_CONTAINS, lt.ENDS_WITH, lt.EQUALS, lt.NOT_EQUALS],
    numeric: [lt.EQUALS, lt.NOT_EQUALS, lt.LESS_THAN, lt.LESS_THAN_OR_EQUAL_TO, lt.GREATER_THAN, lt.GREATER_THAN_OR_EQUAL_TO],
    date: [lt.DATE_IS, lt.DATE_IS_NOT, lt.DATE_BEFORE, lt.DATE_AFTER]
  },
  zIndex: {
    modal: 1100,
    overlay: 1e3,
    menu: 1e3,
    tooltip: 1100
  },
  theme: void 0,
  unstyled: !1,
  pt: void 0,
  ptOptions: {
    mergeSections: !0,
    mergeProps: !1
  },
  csp: {
    nonce: void 0
  }
}, fg = Symbol();
function pg(e, t) {
  var o = {
    config: /* @__PURE__ */ tn(t)
  };
  return e.config.globalProperties.$primevue = o, e.provide(fg, o), hg(), gg(e, o), o;
}
var pn = [];
function hg() {
  rt.clear(), pn.forEach(function(e) {
    return e == null ? void 0 : e();
  }), pn = [];
}
function gg(e, t) {
  var o = /* @__PURE__ */ ne(!1), n = function() {
    var d;
    if (((d = t.config) === null || d === void 0 ? void 0 : d.theme) !== "none" && !Ee.isStyleNameLoaded("common")) {
      var u, c, g = ((u = Se.getCommonTheme) === null || u === void 0 ? void 0 : u.call(Se)) || {}, y = g.primitive, O = g.semantic, L = g.global, _ = g.style, j = {
        nonce: (c = t.config) === null || c === void 0 || (c = c.csp) === null || c === void 0 ? void 0 : c.nonce
      };
      Se.load(y == null ? void 0 : y.css, Vr({
        name: "primitive-variables"
      }, j)), Se.load(O == null ? void 0 : O.css, Vr({
        name: "semantic-variables"
      }, j)), Se.load(L == null ? void 0 : L.css, Vr({
        name: "global-variables"
      }, j)), Se.loadStyle(Vr({
        name: "global-style"
      }, j), _), Ee.setLoadedStyleName("common");
    }
  };
  rt.on("theme:change", function(s) {
    o.value || (e.config.globalProperties.$primevue.config.theme = s, o.value = !0);
  });
  var r = Me(t.config, function(s, d) {
    To.emit("config:change", {
      newValue: s,
      oldValue: d
    });
  }, {
    immediate: !0,
    deep: !0
  }), i = Me(function() {
    return t.config.ripple;
  }, function(s, d) {
    To.emit("config:ripple:change", {
      newValue: s,
      oldValue: d
    });
  }, {
    immediate: !0,
    deep: !0
  }), a = Me(function() {
    return t.config.theme;
  }, function(s, d) {
    o.value || Ee.setTheme(s), t.config.unstyled || n(), o.value = !1, To.emit("config:theme:change", {
      newValue: s,
      oldValue: d
    });
  }, {
    immediate: !0,
    deep: !1
  }), l = Me(function() {
    return t.config.unstyled;
  }, function(s, d) {
    !s && t.config.theme && n(), To.emit("config:unstyled:change", {
      newValue: s,
      oldValue: d
    });
  }, {
    immediate: !0,
    deep: !0
  });
  pn.push(r), pn.push(i), pn.push(a), pn.push(l);
}
var mg = {
  install: function(t, o) {
    var n = bh(cg, o);
    pg(t, n);
  }
}, Bo = {
  _loadedStyleNames: /* @__PURE__ */ new Set(),
  getLoadedStyleNames: function() {
    return this._loadedStyleNames;
  },
  isStyleNameLoaded: function(t) {
    return this._loadedStyleNames.has(t);
  },
  setLoadedStyleName: function(t) {
    this._loadedStyleNames.add(t);
  },
  deleteLoadedStyleName: function(t) {
    this._loadedStyleNames.delete(t);
  },
  clearLoadedStyleNames: function() {
    this._loadedStyleNames.clear();
  }
};
function bg() {
  var e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "pc", t = Of();
  return "".concat(e).concat(t.replace("v-", "").replaceAll("-", "_"));
}
var Ds = Se.extend({
  name: "common"
});
function pr(e) {
  "@babel/helpers - typeof";
  return pr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, pr(e);
}
function vg(e) {
  return Nu(e) || yg(e) || Vu(e) || ju();
}
function yg(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function In(e, t) {
  return Nu(e) || kg(e, t) || Vu(e, t) || ju();
}
function ju() {
  throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Vu(e, t) {
  if (e) {
    if (typeof e == "string") return ca(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? ca(e, t) : void 0;
  }
}
function ca(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function kg(e, t) {
  var o = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
  if (o != null) {
    var n, r, i, a, l = [], s = !0, d = !1;
    try {
      if (i = (o = o.call(e)).next, t === 0) {
        if (Object(o) !== o) return;
        s = !1;
      } else for (; !(s = (n = i.call(o)).done) && (l.push(n.value), l.length !== t); s = !0) ;
    } catch (u) {
      d = !0, r = u;
    } finally {
      try {
        if (!s && o.return != null && (a = o.return(), Object(a) !== a)) return;
      } finally {
        if (d) throw r;
      }
    }
    return l;
  }
}
function Nu(e) {
  if (Array.isArray(e)) return e;
}
function Fs(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Oe(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Fs(Object(o), !0).forEach(function(n) {
      Rn(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : Fs(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function Rn(e, t, o) {
  return (t = wg(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function wg(e) {
  var t = Cg(e, "string");
  return pr(t) == "symbol" ? t : t + "";
}
function Cg(e, t) {
  if (pr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (pr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var $t = {
  name: "BaseComponent",
  props: {
    pt: {
      type: Object,
      default: void 0
    },
    ptOptions: {
      type: Object,
      default: void 0
    },
    unstyled: {
      type: Boolean,
      default: void 0
    },
    dt: {
      type: Object,
      default: void 0
    }
  },
  inject: {
    $parentInstance: {
      default: void 0
    }
  },
  watch: {
    isUnstyled: {
      immediate: !0,
      handler: function(t) {
        rt.off("theme:change", this._loadCoreStyles), t || (this._loadCoreStyles(), this._themeChangeListener(this._loadCoreStyles));
      }
    },
    dt: {
      immediate: !0,
      handler: function(t, o) {
        var n = this;
        rt.off("theme:change", this._themeScopedListener), t ? (this._loadScopedThemeStyles(t), this._themeScopedListener = function() {
          return n._loadScopedThemeStyles(t);
        }, this._themeChangeListener(this._themeScopedListener)) : this._unloadScopedThemeStyles();
      }
    }
  },
  scopedStyleEl: void 0,
  rootEl: void 0,
  uid: void 0,
  $attrSelector: void 0,
  beforeCreate: function() {
    var t, o, n, r, i, a, l, s, d, u, c, g = (t = this.pt) === null || t === void 0 ? void 0 : t._usept, y = g ? (o = this.pt) === null || o === void 0 || (o = o.originalValue) === null || o === void 0 ? void 0 : o[this.$.type.name] : void 0, O = g ? (n = this.pt) === null || n === void 0 || (n = n.value) === null || n === void 0 ? void 0 : n[this.$.type.name] : this.pt;
    (r = O || y) === null || r === void 0 || (r = r.hooks) === null || r === void 0 || (i = r.onBeforeCreate) === null || i === void 0 || i.call(r);
    var L = (a = this.$primevueConfig) === null || a === void 0 || (a = a.pt) === null || a === void 0 ? void 0 : a._usept, _ = L ? (l = this.$primevue) === null || l === void 0 || (l = l.config) === null || l === void 0 || (l = l.pt) === null || l === void 0 ? void 0 : l.originalValue : void 0, j = L ? (s = this.$primevue) === null || s === void 0 || (s = s.config) === null || s === void 0 || (s = s.pt) === null || s === void 0 ? void 0 : s.value : (d = this.$primevue) === null || d === void 0 || (d = d.config) === null || d === void 0 ? void 0 : d.pt;
    (u = j || _) === null || u === void 0 || (u = u[this.$.type.name]) === null || u === void 0 || (u = u.hooks) === null || u === void 0 || (c = u.onBeforeCreate) === null || c === void 0 || c.call(u), this.$attrSelector = bg(), this.uid = this.$attrs.id || this.$attrSelector.replace("pc", "pv_id_");
  },
  created: function() {
    this._hook("onCreated");
  },
  beforeMount: function() {
    var t;
    this.rootEl = Eo(nn(this.$el) ? this.$el : (t = this.$el) === null || t === void 0 ? void 0 : t.parentElement, "[".concat(this.$attrSelector, "]")), this.rootEl && (this.rootEl.$pc = Oe({
      name: this.$.type.name,
      attrSelector: this.$attrSelector
    }, this.$params)), this._loadStyles(), this._hook("onBeforeMount");
  },
  mounted: function() {
    this._hook("onMounted");
  },
  beforeUpdate: function() {
    this._hook("onBeforeUpdate");
  },
  updated: function() {
    this._hook("onUpdated");
  },
  beforeUnmount: function() {
    this._hook("onBeforeUnmount");
  },
  unmounted: function() {
    this._removeThemeListeners(), this._unloadScopedThemeStyles(), this._hook("onUnmounted");
  },
  methods: {
    _hook: function(t) {
      if (!this.$options.hostName) {
        var o = this._usePT(this._getPT(this.pt, this.$.type.name), this._getOptionValue, "hooks.".concat(t)), n = this._useDefaultPT(this._getOptionValue, "hooks.".concat(t));
        o == null || o(), n == null || n();
      }
    },
    _mergeProps: function(t) {
      for (var o = arguments.length, n = new Array(o > 1 ? o - 1 : 0), r = 1; r < o; r++)
        n[r - 1] = arguments[r];
      return ki(t) ? t.apply(void 0, n) : X.apply(void 0, n);
    },
    _load: function() {
      Bo.isStyleNameLoaded("base") || (Se.loadCSS(this.$styleOptions), this._loadGlobalStyles(), Bo.setLoadedStyleName("base")), this._loadThemeStyles();
    },
    _loadStyles: function() {
      this._load(), this._themeChangeListener(this._load);
    },
    _loadCoreStyles: function() {
      var t, o;
      !Bo.isStyleNameLoaded((t = this.$style) === null || t === void 0 ? void 0 : t.name) && (o = this.$style) !== null && o !== void 0 && o.name && (Ds.loadCSS(this.$styleOptions), this.$options.style && this.$style.loadCSS(this.$styleOptions), Bo.setLoadedStyleName(this.$style.name));
    },
    _loadGlobalStyles: function() {
      var t = this._useGlobalPT(this._getOptionValue, "global.css", this.$params);
      _e(t) && Se.load(t, Oe({
        name: "global"
      }, this.$styleOptions));
    },
    _loadThemeStyles: function() {
      var t, o;
      if (!(this.isUnstyled || this.$theme === "none")) {
        if (!Ee.isStyleNameLoaded("common")) {
          var n, r, i = ((n = this.$style) === null || n === void 0 || (r = n.getCommonTheme) === null || r === void 0 ? void 0 : r.call(n)) || {}, a = i.primitive, l = i.semantic, s = i.global, d = i.style;
          Se.load(a == null ? void 0 : a.css, Oe({
            name: "primitive-variables"
          }, this.$styleOptions)), Se.load(l == null ? void 0 : l.css, Oe({
            name: "semantic-variables"
          }, this.$styleOptions)), Se.load(s == null ? void 0 : s.css, Oe({
            name: "global-variables"
          }, this.$styleOptions)), Se.loadStyle(Oe({
            name: "global-style"
          }, this.$styleOptions), d), Ee.setLoadedStyleName("common");
        }
        if (!Ee.isStyleNameLoaded((t = this.$style) === null || t === void 0 ? void 0 : t.name) && (o = this.$style) !== null && o !== void 0 && o.name) {
          var u, c, g, y, O = ((u = this.$style) === null || u === void 0 || (c = u.getComponentTheme) === null || c === void 0 ? void 0 : c.call(u)) || {}, L = O.css, _ = O.style;
          (g = this.$style) === null || g === void 0 || g.load(L, Oe({
            name: "".concat(this.$style.name, "-variables")
          }, this.$styleOptions)), (y = this.$style) === null || y === void 0 || y.loadStyle(Oe({
            name: "".concat(this.$style.name, "-style")
          }, this.$styleOptions), _), Ee.setLoadedStyleName(this.$style.name);
        }
        if (!Ee.isStyleNameLoaded("layer-order")) {
          var j, F, q = (j = this.$style) === null || j === void 0 || (F = j.getLayerOrderThemeCSS) === null || F === void 0 ? void 0 : F.call(j);
          Se.load(q, Oe({
            name: "layer-order",
            first: !0
          }, this.$styleOptions)), Ee.setLoadedStyleName("layer-order");
        }
      }
    },
    _loadScopedThemeStyles: function(t) {
      var o, n, r, i = ((o = this.$style) === null || o === void 0 || (n = o.getPresetTheme) === null || n === void 0 ? void 0 : n.call(o, t, "[".concat(this.$attrSelector, "]"))) || {}, a = i.css, l = (r = this.$style) === null || r === void 0 ? void 0 : r.load(a, Oe({
        name: "".concat(this.$attrSelector, "-").concat(this.$style.name)
      }, this.$styleOptions));
      this.scopedStyleEl = l.el;
    },
    _unloadScopedThemeStyles: function() {
      var t;
      (t = this.scopedStyleEl) === null || t === void 0 || (t = t.value) === null || t === void 0 || t.remove();
    },
    _themeChangeListener: function() {
      var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : function() {
      };
      Bo.clearLoadedStyleNames(), rt.on("theme:change", t);
    },
    _removeThemeListeners: function() {
      rt.off("theme:change", this._loadCoreStyles), rt.off("theme:change", this._load), rt.off("theme:change", this._themeScopedListener);
    },
    _getHostInstance: function(t) {
      return t ? this.$options.hostName ? t.$.type.name === this.$options.hostName ? t : this._getHostInstance(t.$parentInstance) : t.$parentInstance : void 0;
    },
    _getPropValue: function(t) {
      var o;
      return this[t] || ((o = this._getHostInstance(this)) === null || o === void 0 ? void 0 : o[t]);
    },
    _getOptionValue: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "", n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
      return Ja(t, o, n);
    },
    _getPTValue: function() {
      var t, o = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "", r = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {}, i = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : !0, a = /./g.test(n) && !!r[n.split(".")[0]], l = this._getPropValue("ptOptions") || ((t = this.$primevueConfig) === null || t === void 0 ? void 0 : t.ptOptions) || {}, s = l.mergeSections, d = s === void 0 ? !0 : s, u = l.mergeProps, c = u === void 0 ? !1 : u, g = i ? a ? this._useGlobalPT(this._getPTClassValue, n, r) : this._useDefaultPT(this._getPTClassValue, n, r) : void 0, y = a ? void 0 : this._getPTSelf(o, this._getPTClassValue, n, Oe(Oe({}, r), {}, {
        global: g || {}
      })), O = this._getPTDatasets(n);
      return d || !d && y ? c ? this._mergeProps(c, g, y, O) : Oe(Oe(Oe({}, g), y), O) : Oe(Oe({}, y), O);
    },
    _getPTSelf: function() {
      for (var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, o = arguments.length, n = new Array(o > 1 ? o - 1 : 0), r = 1; r < o; r++)
        n[r - 1] = arguments[r];
      return X(
        this._usePT.apply(this, [this._getPT(t, this.$name)].concat(n)),
        // Exp; <component :pt="{}"
        this._usePT.apply(this, [this.$_attrsPT].concat(n))
        // Exp; <component :pt:[passthrough_key]:[attribute]="{value}" or <component :pt:[passthrough_key]="() =>{value}"
      );
    },
    _getPTDatasets: function() {
      var t, o, n = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", r = "data-pc-", i = n === "root" && _e((t = this.pt) === null || t === void 0 ? void 0 : t["data-pc-section"]);
      return n !== "transition" && Oe(Oe({}, n === "root" && Oe(Oe(Rn({}, "".concat(r, "name"), qt(i ? (o = this.pt) === null || o === void 0 ? void 0 : o["data-pc-section"] : this.$.type.name)), i && Rn({}, "".concat(r, "extend"), qt(this.$.type.name))), {}, Rn({}, "".concat(this.$attrSelector), ""))), {}, Rn({}, "".concat(r, "section"), qt(n)));
    },
    _getPTClassValue: function() {
      var t = this._getOptionValue.apply(this, arguments);
      return Ct(t) || xu(t) ? {
        class: t
      } : t;
    },
    _getPT: function(t) {
      var o = this, n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "", r = arguments.length > 2 ? arguments[2] : void 0, i = function(l) {
        var s, d = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1, u = r ? r(l) : l, c = qt(n), g = qt(o.$name);
        return (s = d ? c !== g ? u == null ? void 0 : u[c] : void 0 : u == null ? void 0 : u[c]) !== null && s !== void 0 ? s : u;
      };
      return t != null && t.hasOwnProperty("_usept") ? {
        _usept: t._usept,
        originalValue: i(t.originalValue),
        value: i(t.value)
      } : i(t, !0);
    },
    _usePT: function(t, o, n, r) {
      var i = function(L) {
        return o(L, n, r);
      };
      if (t != null && t.hasOwnProperty("_usept")) {
        var a, l = t._usept || ((a = this.$primevueConfig) === null || a === void 0 ? void 0 : a.ptOptions) || {}, s = l.mergeSections, d = s === void 0 ? !0 : s, u = l.mergeProps, c = u === void 0 ? !1 : u, g = i(t.originalValue), y = i(t.value);
        return g === void 0 && y === void 0 ? void 0 : Ct(y) ? y : Ct(g) ? g : d || !d && y ? c ? this._mergeProps(c, g, y) : Oe(Oe({}, g), y) : y;
      }
      return i(t);
    },
    _useGlobalPT: function(t, o, n) {
      return this._usePT(this.globalPT, t, o, n);
    },
    _useDefaultPT: function(t, o, n) {
      return this._usePT(this.defaultPT, t, o, n);
    },
    ptm: function() {
      var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
      return this._getPTValue(this.pt, t, Oe(Oe({}, this.$params), o));
    },
    ptmi: function() {
      var t, o = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, r = X(this.$_attrsWithoutPT, this.ptm(o, n));
      return r != null && r.hasOwnProperty("id") && ((t = r.id) !== null && t !== void 0 || (r.id = this.$id)), r;
    },
    ptmo: function() {
      var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "", n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
      return this._getPTValue(t, o, Oe({
        instance: this
      }, n), !1);
    },
    cx: function() {
      var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
      return this.isUnstyled ? void 0 : this._getOptionValue(this.$style.classes, t, Oe(Oe({}, this.$params), o));
    },
    sx: function() {
      var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !0, n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
      if (o) {
        var r = this._getOptionValue(this.$style.inlineStyles, t, Oe(Oe({}, this.$params), n)), i = this._getOptionValue(Ds.inlineStyles, t, Oe(Oe({}, this.$params), n));
        return [i, r];
      }
    }
  },
  computed: {
    globalPT: function() {
      var t, o = this;
      return this._getPT((t = this.$primevueConfig) === null || t === void 0 ? void 0 : t.pt, void 0, function(n) {
        return Bt(n, {
          instance: o
        });
      });
    },
    defaultPT: function() {
      var t, o = this;
      return this._getPT((t = this.$primevueConfig) === null || t === void 0 ? void 0 : t.pt, void 0, function(n) {
        return o._getOptionValue(n, o.$name, Oe({}, o.$params)) || Bt(n, Oe({}, o.$params));
      });
    },
    isUnstyled: function() {
      var t;
      return this.unstyled !== void 0 ? this.unstyled : (t = this.$primevueConfig) === null || t === void 0 ? void 0 : t.unstyled;
    },
    $id: function() {
      return this.$attrs.id || this.uid;
    },
    $inProps: function() {
      var t, o = Object.keys(((t = this.$.vnode) === null || t === void 0 ? void 0 : t.props) || {});
      return Object.fromEntries(Object.entries(this.$props).filter(function(n) {
        var r = In(n, 1), i = r[0];
        return o == null ? void 0 : o.includes(i);
      }));
    },
    $theme: function() {
      var t;
      return (t = this.$primevueConfig) === null || t === void 0 ? void 0 : t.theme;
    },
    $style: function() {
      return Oe(Oe({
        classes: void 0,
        inlineStyles: void 0,
        load: function() {
        },
        loadCSS: function() {
        },
        loadStyle: function() {
        }
      }, (this._getHostInstance(this) || {}).$style), this.$options.style);
    },
    $styleOptions: function() {
      var t;
      return {
        nonce: (t = this.$primevueConfig) === null || t === void 0 || (t = t.csp) === null || t === void 0 ? void 0 : t.nonce
      };
    },
    $primevueConfig: function() {
      var t;
      return (t = this.$primevue) === null || t === void 0 ? void 0 : t.config;
    },
    $name: function() {
      return this.$options.hostName || this.$.type.name;
    },
    $params: function() {
      var t = this._getHostInstance(this) || this.$parent;
      return {
        instance: this,
        props: this.$props,
        state: this.$data,
        attrs: this.$attrs,
        parent: {
          instance: t,
          props: t == null ? void 0 : t.$props,
          state: t == null ? void 0 : t.$data,
          attrs: t == null ? void 0 : t.$attrs
        }
      };
    },
    $_attrsPT: function() {
      return Object.entries(this.$attrs || {}).filter(function(t) {
        var o = In(t, 1), n = o[0];
        return n == null ? void 0 : n.startsWith("pt:");
      }).reduce(function(t, o) {
        var n = In(o, 2), r = n[0], i = n[1], a = r.split(":"), l = vg(a), s = ca(l).slice(1);
        return s == null || s.reduce(function(d, u, c, g) {
          return !d[u] && (d[u] = c === g.length - 1 ? i : {}), d[u];
        }, t), t;
      }, {});
    },
    $_attrsWithoutPT: function() {
      return Object.entries(this.$attrs || {}).filter(function(t) {
        var o = In(t, 1), n = o[0];
        return !(n != null && n.startsWith("pt:"));
      }).reduce(function(t, o) {
        var n = In(o, 2), r = n[0], i = n[1];
        return t[r] = i, t;
      }, {});
    }
  }
}, $g = `
.p-icon {
    display: inline-block;
    vertical-align: baseline;
    flex-shrink: 0;
}

.p-icon-spin {
    -webkit-animation: p-icon-spin 2s infinite linear;
    animation: p-icon-spin 2s infinite linear;
}

@-webkit-keyframes p-icon-spin {
    0% {
        -webkit-transform: rotate(0deg);
        transform: rotate(0deg);
    }
    100% {
        -webkit-transform: rotate(359deg);
        transform: rotate(359deg);
    }
}

@keyframes p-icon-spin {
    0% {
        -webkit-transform: rotate(0deg);
        transform: rotate(0deg);
    }
    100% {
        -webkit-transform: rotate(359deg);
        transform: rotate(359deg);
    }
}
`, xg = Se.extend({
  name: "baseicon",
  css: $g
});
function hr(e) {
  "@babel/helpers - typeof";
  return hr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, hr(e);
}
function js(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Vs(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? js(Object(o), !0).forEach(function(n) {
      Sg(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : js(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function Sg(e, t, o) {
  return (t = Og(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function Og(e) {
  var t = _g(e, "string");
  return hr(t) == "symbol" ? t : t + "";
}
function _g(e, t) {
  if (hr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (hr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var no = {
  name: "BaseIcon",
  extends: $t,
  props: {
    label: {
      type: String,
      default: void 0
    },
    spin: {
      type: Boolean,
      default: !1
    }
  },
  style: xg,
  provide: function() {
    return {
      $pcIcon: this,
      $parentInstance: this
    };
  },
  methods: {
    pti: function() {
      var t = on(this.label);
      return Vs(Vs({}, !this.isUnstyled && {
        class: ["p-icon", {
          "p-icon-spin": this.spin
        }]
      }), {}, {
        role: t ? void 0 : "img",
        "aria-label": t ? void 0 : this.label,
        "aria-hidden": t
      });
    }
  }
}, Ci = {
  name: "SpinnerIcon",
  extends: no
};
function Bg(e) {
  return Pg(e) || Lg(e) || Ig(e) || Tg();
}
function Tg() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Ig(e, t) {
  if (e) {
    if (typeof e == "string") return fa(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? fa(e, t) : void 0;
  }
}
function Lg(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function Pg(e) {
  if (Array.isArray(e)) return fa(e);
}
function fa(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function Ag(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), Bg(t[0] || (t[0] = [h("path", {
    d: "M6.99701 14C5.85441 13.999 4.72939 13.7186 3.72012 13.1832C2.71084 12.6478 1.84795 11.8737 1.20673 10.9284C0.565504 9.98305 0.165424 8.89526 0.041387 7.75989C-0.0826496 6.62453 0.073125 5.47607 0.495122 4.4147C0.917119 3.35333 1.59252 2.4113 2.46241 1.67077C3.33229 0.930247 4.37024 0.413729 5.4857 0.166275C6.60117 -0.0811796 7.76026 -0.0520535 8.86188 0.251112C9.9635 0.554278 10.9742 1.12227 11.8057 1.90555C11.915 2.01493 11.9764 2.16319 11.9764 2.31778C11.9764 2.47236 11.915 2.62062 11.8057 2.73C11.7521 2.78503 11.688 2.82877 11.6171 2.85864C11.5463 2.8885 11.4702 2.90389 11.3933 2.90389C11.3165 2.90389 11.2404 2.8885 11.1695 2.85864C11.0987 2.82877 11.0346 2.78503 10.9809 2.73C9.9998 1.81273 8.73246 1.26138 7.39226 1.16876C6.05206 1.07615 4.72086 1.44794 3.62279 2.22152C2.52471 2.99511 1.72683 4.12325 1.36345 5.41602C1.00008 6.70879 1.09342 8.08723 1.62775 9.31926C2.16209 10.5513 3.10478 11.5617 4.29713 12.1803C5.48947 12.7989 6.85865 12.988 8.17414 12.7157C9.48963 12.4435 10.6711 11.7264 11.5196 10.6854C12.3681 9.64432 12.8319 8.34282 12.8328 7C12.8328 6.84529 12.8943 6.69692 13.0038 6.58752C13.1132 6.47812 13.2616 6.41667 13.4164 6.41667C13.5712 6.41667 13.7196 6.47812 13.8291 6.58752C13.9385 6.69692 14 6.84529 14 7C14 8.85651 13.2622 10.637 11.9489 11.9497C10.6356 13.2625 8.85432 14 6.99701 14Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
Ci.render = Ag;
var Eg = `
    .p-badge {
        display: inline-flex;
        border-radius: dt('badge.border.radius');
        align-items: center;
        justify-content: center;
        padding: dt('badge.padding');
        background: dt('badge.primary.background');
        color: dt('badge.primary.color');
        font-size: dt('badge.font.size');
        font-weight: dt('badge.font.weight');
        min-width: dt('badge.min.width');
        height: dt('badge.height');
    }

    .p-badge-dot {
        width: dt('badge.dot.size');
        min-width: dt('badge.dot.size');
        height: dt('badge.dot.size');
        border-radius: 50%;
        padding: 0;
    }

    .p-badge-circle {
        padding: 0;
        border-radius: 50%;
    }

    .p-badge-secondary {
        background: dt('badge.secondary.background');
        color: dt('badge.secondary.color');
    }

    .p-badge-success {
        background: dt('badge.success.background');
        color: dt('badge.success.color');
    }

    .p-badge-info {
        background: dt('badge.info.background');
        color: dt('badge.info.color');
    }

    .p-badge-warn {
        background: dt('badge.warn.background');
        color: dt('badge.warn.color');
    }

    .p-badge-danger {
        background: dt('badge.danger.background');
        color: dt('badge.danger.color');
    }

    .p-badge-contrast {
        background: dt('badge.contrast.background');
        color: dt('badge.contrast.color');
    }

    .p-badge-sm {
        font-size: dt('badge.sm.font.size');
        min-width: dt('badge.sm.min.width');
        height: dt('badge.sm.height');
    }

    .p-badge-lg {
        font-size: dt('badge.lg.font.size');
        min-width: dt('badge.lg.min.width');
        height: dt('badge.lg.height');
    }

    .p-badge-xl {
        font-size: dt('badge.xl.font.size');
        min-width: dt('badge.xl.min.width');
        height: dt('badge.xl.height');
    }
`, zg = {
  root: function(t) {
    var o = t.props, n = t.instance;
    return ["p-badge p-component", {
      "p-badge-circle": _e(o.value) && String(o.value).length === 1,
      "p-badge-dot": on(o.value) && !n.$slots.default,
      "p-badge-sm": o.size === "small",
      "p-badge-lg": o.size === "large",
      "p-badge-xl": o.size === "xlarge",
      "p-badge-info": o.severity === "info",
      "p-badge-success": o.severity === "success",
      "p-badge-warn": o.severity === "warn",
      "p-badge-danger": o.severity === "danger",
      "p-badge-secondary": o.severity === "secondary",
      "p-badge-contrast": o.severity === "contrast"
    }];
  }
}, Rg = Se.extend({
  name: "badge",
  style: Eg,
  classes: zg
}), Mg = {
  name: "BaseBadge",
  extends: $t,
  props: {
    value: {
      type: [String, Number],
      default: null
    },
    severity: {
      type: String,
      default: null
    },
    size: {
      type: String,
      default: null
    }
  },
  style: Rg,
  provide: function() {
    return {
      $pcBadge: this,
      $parentInstance: this
    };
  }
};
function gr(e) {
  "@babel/helpers - typeof";
  return gr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, gr(e);
}
function Ns(e, t, o) {
  return (t = Dg(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function Dg(e) {
  var t = Fg(e, "string");
  return gr(t) == "symbol" ? t : t + "";
}
function Fg(e, t) {
  if (gr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (gr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Hu = {
  name: "Badge",
  extends: Mg,
  inheritAttrs: !1,
  computed: {
    dataP: function() {
      return bt(Ns(Ns({
        circle: this.value != null && String(this.value).length === 1,
        empty: this.value == null && !this.$slots.default
      }, this.severity, this.severity), this.size, this.size));
    }
  }
}, jg = ["data-p"];
function Vg(e, t, o, n, r, i) {
  return w(), T("span", X({
    class: e.cx("root"),
    "data-p": i.dataP
  }, e.ptmi("root")), [ye(e.$slots, "default", {}, function() {
    return [Ae(x(e.value), 1)];
  })], 16, jg);
}
Hu.render = Vg;
function mr(e) {
  "@babel/helpers - typeof";
  return mr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, mr(e);
}
function Hs(e, t) {
  return Kg(e) || Wg(e, t) || Hg(e, t) || Ng();
}
function Ng() {
  throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Hg(e, t) {
  if (e) {
    if (typeof e == "string") return Ws(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? Ws(e, t) : void 0;
  }
}
function Ws(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function Wg(e, t) {
  var o = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
  if (o != null) {
    var n, r, i, a, l = [], s = !0, d = !1;
    try {
      if (i = (o = o.call(e)).next, t !== 0) for (; !(s = (n = i.call(o)).done) && (l.push(n.value), l.length !== t); s = !0) ;
    } catch (u) {
      d = !0, r = u;
    } finally {
      try {
        if (!s && o.return != null && (a = o.return(), Object(a) !== a)) return;
      } finally {
        if (d) throw r;
      }
    }
    return l;
  }
}
function Kg(e) {
  if (Array.isArray(e)) return e;
}
function Ks(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Te(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ks(Object(o), !0).forEach(function(n) {
      pa(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : Ks(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function pa(e, t, o) {
  return (t = Ug(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function Ug(e) {
  var t = Gg(e, "string");
  return mr(t) == "symbol" ? t : t + "";
}
function Gg(e, t) {
  if (mr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (mr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var we = {
  _getMeta: function() {
    return [Qt(arguments.length <= 0 ? void 0 : arguments[0]) || arguments.length <= 0 ? void 0 : arguments[0], Bt(Qt(arguments.length <= 0 ? void 0 : arguments[0]) ? arguments.length <= 0 ? void 0 : arguments[0] : arguments.length <= 1 ? void 0 : arguments[1])];
  },
  _getConfig: function(t, o) {
    var n, r, i;
    return (n = (t == null || (r = t.instance) === null || r === void 0 ? void 0 : r.$primevue) || (o == null || (i = o.ctx) === null || i === void 0 || (i = i.appContext) === null || i === void 0 || (i = i.config) === null || i === void 0 || (i = i.globalProperties) === null || i === void 0 ? void 0 : i.$primevue)) === null || n === void 0 ? void 0 : n.config;
  },
  _getOptionValue: Ja,
  _getPTValue: function() {
    var t, o, n = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, i = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : "", a = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : {}, l = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : !0, s = function() {
      var F = we._getOptionValue.apply(we, arguments);
      return Ct(F) || xu(F) ? {
        class: F
      } : F;
    }, d = ((t = n.binding) === null || t === void 0 || (t = t.value) === null || t === void 0 ? void 0 : t.ptOptions) || ((o = n.$primevueConfig) === null || o === void 0 ? void 0 : o.ptOptions) || {}, u = d.mergeSections, c = u === void 0 ? !0 : u, g = d.mergeProps, y = g === void 0 ? !1 : g, O = l ? we._useDefaultPT(n, n.defaultPT(), s, i, a) : void 0, L = we._usePT(n, we._getPT(r, n.$name), s, i, Te(Te({}, a), {}, {
      global: O || {}
    })), _ = we._getPTDatasets(n, i);
    return c || !c && L ? y ? we._mergeProps(n, y, O, L, _) : Te(Te(Te({}, O), L), _) : Te(Te({}, L), _);
  },
  _getPTDatasets: function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "", n = "data-pc-";
    return Te(Te({}, o === "root" && pa({}, "".concat(n, "name"), qt(t.$name))), {}, pa({}, "".concat(n, "section"), qt(o)));
  },
  _getPT: function(t) {
    var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "", n = arguments.length > 2 ? arguments[2] : void 0, r = function(a) {
      var l, s = n ? n(a) : a, d = qt(o);
      return (l = s == null ? void 0 : s[d]) !== null && l !== void 0 ? l : s;
    };
    return t && Object.hasOwn(t, "_usept") ? {
      _usept: t._usept,
      originalValue: r(t.originalValue),
      value: r(t.value)
    } : r(t);
  },
  _usePT: function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, o = arguments.length > 1 ? arguments[1] : void 0, n = arguments.length > 2 ? arguments[2] : void 0, r = arguments.length > 3 ? arguments[3] : void 0, i = arguments.length > 4 ? arguments[4] : void 0, a = function(_) {
      return n(_, r, i);
    };
    if (o && Object.hasOwn(o, "_usept")) {
      var l, s = o._usept || ((l = t.$primevueConfig) === null || l === void 0 ? void 0 : l.ptOptions) || {}, d = s.mergeSections, u = d === void 0 ? !0 : d, c = s.mergeProps, g = c === void 0 ? !1 : c, y = a(o.originalValue), O = a(o.value);
      return y === void 0 && O === void 0 ? void 0 : Ct(O) ? O : Ct(y) ? y : u || !u && O ? g ? we._mergeProps(t, g, y, O) : Te(Te({}, y), O) : O;
    }
    return a(o);
  },
  _useDefaultPT: function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, n = arguments.length > 2 ? arguments[2] : void 0, r = arguments.length > 3 ? arguments[3] : void 0, i = arguments.length > 4 ? arguments[4] : void 0;
    return we._usePT(t, o, n, r, i);
  },
  _loadStyles: function() {
    var t, o = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, n = arguments.length > 1 ? arguments[1] : void 0, r = arguments.length > 2 ? arguments[2] : void 0, i = we._getConfig(n, r), a = {
      nonce: i == null || (t = i.csp) === null || t === void 0 ? void 0 : t.nonce
    };
    we._loadCoreStyles(o, a), we._loadThemeStyles(o, a), we._loadScopedThemeStyles(o, a), we._removeThemeListeners(o), o.$loadStyles = function() {
      return we._loadThemeStyles(o, a);
    }, we._themeChangeListener(o.$loadStyles);
  },
  _loadCoreStyles: function() {
    var t, o, n = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, r = arguments.length > 1 ? arguments[1] : void 0;
    if (!Bo.isStyleNameLoaded((t = n.$style) === null || t === void 0 ? void 0 : t.name) && (o = n.$style) !== null && o !== void 0 && o.name) {
      var i;
      Se.loadCSS(r), (i = n.$style) === null || i === void 0 || i.loadCSS(r), Bo.setLoadedStyleName(n.$style.name);
    }
  },
  _loadThemeStyles: function() {
    var t, o, n, r = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, i = arguments.length > 1 ? arguments[1] : void 0;
    if (!(r != null && r.isUnstyled() || (r == null || (t = r.theme) === null || t === void 0 ? void 0 : t.call(r)) === "none")) {
      if (!Ee.isStyleNameLoaded("common")) {
        var a, l, s = ((a = r.$style) === null || a === void 0 || (l = a.getCommonTheme) === null || l === void 0 ? void 0 : l.call(a)) || {}, d = s.primitive, u = s.semantic, c = s.global, g = s.style;
        Se.load(d == null ? void 0 : d.css, Te({
          name: "primitive-variables"
        }, i)), Se.load(u == null ? void 0 : u.css, Te({
          name: "semantic-variables"
        }, i)), Se.load(c == null ? void 0 : c.css, Te({
          name: "global-variables"
        }, i)), Se.loadStyle(Te({
          name: "global-style"
        }, i), g), Ee.setLoadedStyleName("common");
      }
      if (!Ee.isStyleNameLoaded((o = r.$style) === null || o === void 0 ? void 0 : o.name) && (n = r.$style) !== null && n !== void 0 && n.name) {
        var y, O, L, _, j = ((y = r.$style) === null || y === void 0 || (O = y.getDirectiveTheme) === null || O === void 0 ? void 0 : O.call(y)) || {}, F = j.css, q = j.style;
        (L = r.$style) === null || L === void 0 || L.load(F, Te({
          name: "".concat(r.$style.name, "-variables")
        }, i)), (_ = r.$style) === null || _ === void 0 || _.loadStyle(Te({
          name: "".concat(r.$style.name, "-style")
        }, i), q), Ee.setLoadedStyleName(r.$style.name);
      }
      if (!Ee.isStyleNameLoaded("layer-order")) {
        var B, M, H = (B = r.$style) === null || B === void 0 || (M = B.getLayerOrderThemeCSS) === null || M === void 0 ? void 0 : M.call(B);
        Se.load(H, Te({
          name: "layer-order",
          first: !0
        }, i)), Ee.setLoadedStyleName("layer-order");
      }
    }
  },
  _loadScopedThemeStyles: function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, o = arguments.length > 1 ? arguments[1] : void 0, n = t.preset();
    if (n && t.$attrSelector) {
      var r, i, a, l = ((r = t.$style) === null || r === void 0 || (i = r.getPresetTheme) === null || i === void 0 ? void 0 : i.call(r, n, "[".concat(t.$attrSelector, "]"))) || {}, s = l.css, d = (a = t.$style) === null || a === void 0 ? void 0 : a.load(s, Te({
        name: "".concat(t.$attrSelector, "-").concat(t.$style.name)
      }, o));
      t.scopedStyleEl = d.el;
    }
  },
  _themeChangeListener: function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : function() {
    };
    Bo.clearLoadedStyleNames(), rt.on("theme:change", t);
  },
  _removeThemeListeners: function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
    rt.off("theme:change", t.$loadStyles), t.$loadStyles = void 0;
  },
  _hook: function(t, o, n, r, i, a) {
    var l, s, d = "on".concat(vh(o)), u = we._getConfig(r, i), c = n == null ? void 0 : n.$instance, g = we._usePT(c, we._getPT(r == null || (l = r.value) === null || l === void 0 ? void 0 : l.pt, t), we._getOptionValue, "hooks.".concat(d)), y = we._useDefaultPT(c, u == null || (s = u.pt) === null || s === void 0 || (s = s.directives) === null || s === void 0 ? void 0 : s[t], we._getOptionValue, "hooks.".concat(d)), O = {
      el: n,
      binding: r,
      vnode: i,
      prevVnode: a
    };
    g == null || g(c, O), y == null || y(c, O);
  },
  /* eslint-disable-next-line no-unused-vars */
  _mergeProps: function() {
    for (var t = arguments.length > 1 ? arguments[1] : void 0, o = arguments.length, n = new Array(o > 2 ? o - 2 : 0), r = 2; r < o; r++)
      n[r - 2] = arguments[r];
    return ki(t) ? t.apply(void 0, n) : X.apply(void 0, n);
  },
  _extend: function(t) {
    var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, n = function(l, s, d, u, c) {
      var g, y, O, L;
      s._$instances = s._$instances || {};
      var _ = we._getConfig(d, u), j = s._$instances[t] || {}, F = on(j) ? Te(Te({}, o), o == null ? void 0 : o.methods) : {};
      s._$instances[t] = Te(Te({}, j), {}, {
        /* new instance variables to pass in directive methods */
        $name: t,
        $host: s,
        $binding: d,
        $modifiers: d == null ? void 0 : d.modifiers,
        $value: d == null ? void 0 : d.value,
        $el: j.$el || s || void 0,
        $style: Te({
          classes: void 0,
          inlineStyles: void 0,
          load: function() {
          },
          loadCSS: function() {
          },
          loadStyle: function() {
          }
        }, o == null ? void 0 : o.style),
        $primevueConfig: _,
        $attrSelector: (g = s.$pd) === null || g === void 0 || (g = g[t]) === null || g === void 0 ? void 0 : g.attrSelector,
        /* computed instance variables */
        defaultPT: function() {
          return we._getPT(_ == null ? void 0 : _.pt, void 0, function(B) {
            var M;
            return B == null || (M = B.directives) === null || M === void 0 ? void 0 : M[t];
          });
        },
        isUnstyled: function() {
          var B, M;
          return ((B = s._$instances[t]) === null || B === void 0 || (B = B.$binding) === null || B === void 0 || (B = B.value) === null || B === void 0 ? void 0 : B.unstyled) !== void 0 ? (M = s._$instances[t]) === null || M === void 0 || (M = M.$binding) === null || M === void 0 || (M = M.value) === null || M === void 0 ? void 0 : M.unstyled : _ == null ? void 0 : _.unstyled;
        },
        theme: function() {
          var B;
          return (B = s._$instances[t]) === null || B === void 0 || (B = B.$primevueConfig) === null || B === void 0 ? void 0 : B.theme;
        },
        preset: function() {
          var B;
          return (B = s._$instances[t]) === null || B === void 0 || (B = B.$binding) === null || B === void 0 || (B = B.value) === null || B === void 0 ? void 0 : B.dt;
        },
        /* instance's methods */
        ptm: function() {
          var B, M = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", H = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
          return we._getPTValue(s._$instances[t], (B = s._$instances[t]) === null || B === void 0 || (B = B.$binding) === null || B === void 0 || (B = B.value) === null || B === void 0 ? void 0 : B.pt, M, Te({}, H));
        },
        ptmo: function() {
          var B = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, M = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "", H = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
          return we._getPTValue(s._$instances[t], B, M, H, !1);
        },
        cx: function() {
          var B, M, H = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", $ = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
          return (B = s._$instances[t]) !== null && B !== void 0 && B.isUnstyled() ? void 0 : we._getOptionValue((M = s._$instances[t]) === null || M === void 0 || (M = M.$style) === null || M === void 0 ? void 0 : M.classes, H, Te({}, $));
        },
        sx: function() {
          var B, M = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", H = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !0, $ = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
          return H ? we._getOptionValue((B = s._$instances[t]) === null || B === void 0 || (B = B.$style) === null || B === void 0 ? void 0 : B.inlineStyles, M, Te({}, $)) : void 0;
        }
      }, F), s.$instance = s._$instances[t], (y = (O = s.$instance)[l]) === null || y === void 0 || y.call(O, s, d, u, c), s["$".concat(t)] = s.$instance, we._hook(t, l, s, d, u, c), s.$pd || (s.$pd = {}), s.$pd[t] = Te(Te({}, (L = s.$pd) === null || L === void 0 ? void 0 : L[t]), {}, {
        name: t,
        instance: s._$instances[t]
      });
    }, r = function(l) {
      var s, d, u, c = l._$instances[t], g = c == null ? void 0 : c.watch, y = function(_) {
        var j, F = _.newValue, q = _.oldValue;
        return g == null || (j = g.config) === null || j === void 0 ? void 0 : j.call(c, F, q);
      }, O = function(_) {
        var j, F = _.newValue, q = _.oldValue;
        return g == null || (j = g["config.ripple"]) === null || j === void 0 ? void 0 : j.call(c, F, q);
      };
      c.$watchersCallback = {
        config: y,
        "config.ripple": O
      }, g == null || (s = g.config) === null || s === void 0 || s.call(c, c == null ? void 0 : c.$primevueConfig), To.on("config:change", y), g == null || (d = g["config.ripple"]) === null || d === void 0 || d.call(c, c == null || (u = c.$primevueConfig) === null || u === void 0 ? void 0 : u.ripple), To.on("config:ripple:change", O);
    }, i = function(l) {
      var s = l._$instances[t].$watchersCallback;
      s && (To.off("config:change", s.config), To.off("config:ripple:change", s["config.ripple"]), l._$instances[t].$watchersCallback = void 0);
    };
    return {
      created: function(l, s, d, u) {
        l.$pd || (l.$pd = {}), l.$pd[t] = {
          name: t,
          attrSelector: Ih("pd")
        }, n("created", l, s, d, u);
      },
      beforeMount: function(l, s, d, u) {
        var c;
        we._loadStyles((c = l.$pd[t]) === null || c === void 0 ? void 0 : c.instance, s, d), n("beforeMount", l, s, d, u), r(l);
      },
      mounted: function(l, s, d, u) {
        var c;
        we._loadStyles((c = l.$pd[t]) === null || c === void 0 ? void 0 : c.instance, s, d), n("mounted", l, s, d, u);
      },
      beforeUpdate: function(l, s, d, u) {
        n("beforeUpdate", l, s, d, u);
      },
      updated: function(l, s, d, u) {
        var c;
        we._loadStyles((c = l.$pd[t]) === null || c === void 0 ? void 0 : c.instance, s, d), n("updated", l, s, d, u);
      },
      beforeUnmount: function(l, s, d, u) {
        var c;
        i(l), we._removeThemeListeners((c = l.$pd[t]) === null || c === void 0 ? void 0 : c.instance), n("beforeUnmount", l, s, d, u);
      },
      unmounted: function(l, s, d, u) {
        var c;
        (c = l.$pd[t]) === null || c === void 0 || (c = c.instance) === null || c === void 0 || (c = c.scopedStyleEl) === null || c === void 0 || (c = c.value) === null || c === void 0 || c.remove(), n("unmounted", l, s, d, u);
      }
    };
  },
  extend: function() {
    var t = we._getMeta.apply(we, arguments), o = Hs(t, 2), n = o[0], r = o[1];
    return Te({
      extend: function() {
        var a = we._getMeta.apply(we, arguments), l = Hs(a, 2), s = l[0], d = l[1];
        return we.extend(s, Te(Te(Te({}, r), r == null ? void 0 : r.methods), d));
      }
    }, we._extend(n, r));
  }
}, qg = `
    .p-ink {
        display: block;
        position: absolute;
        background: dt('ripple.background');
        border-radius: 100%;
        transform: scale(0);
        pointer-events: none;
    }

    .p-ink-active {
        animation: ripple 0.4s linear;
    }

    @keyframes ripple {
        100% {
            opacity: 0;
            transform: scale(2.5);
        }
    }
`, Yg = {
  root: "p-ink"
}, Zg = Se.extend({
  name: "ripple-directive",
  style: qg,
  classes: Yg
}), Xg = we.extend({
  style: Zg
});
function br(e) {
  "@babel/helpers - typeof";
  return br = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, br(e);
}
function Jg(e) {
  return om(e) || tm(e) || em(e) || Qg();
}
function Qg() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function em(e, t) {
  if (e) {
    if (typeof e == "string") return ha(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? ha(e, t) : void 0;
  }
}
function tm(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function om(e) {
  if (Array.isArray(e)) return ha(e);
}
function ha(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function Us(e, t, o) {
  return (t = nm(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function nm(e) {
  var t = rm(e, "string");
  return br(t) == "symbol" ? t : t + "";
}
function rm(e, t) {
  if (br(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (br(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var $n = Xg.extend("ripple", {
  watch: {
    "config.ripple": function(t) {
      t ? (this.createRipple(this.$host), this.bindEvents(this.$host), this.$host.setAttribute("data-pd-ripple", !0), this.$host.style.overflow = "hidden", this.$host.style.position = "relative") : (this.remove(this.$host), this.$host.removeAttribute("data-pd-ripple"));
    }
  },
  unmounted: function(t) {
    this.remove(t);
  },
  timeout: void 0,
  methods: {
    bindEvents: function(t) {
      t.addEventListener("mousedown", this.onMouseDown.bind(this));
    },
    unbindEvents: function(t) {
      t.removeEventListener("mousedown", this.onMouseDown.bind(this));
    },
    createRipple: function(t) {
      var o = this.getInk(t);
      o || (o = Tu("span", Us(Us({
        role: "presentation",
        "aria-hidden": !0,
        "data-p-ink": !0,
        "data-p-ink-active": !1,
        class: !this.isUnstyled() && this.cx("root"),
        onAnimationEnd: this.onAnimationEnd.bind(this)
      }, this.$attrSelector, ""), "p-bind", this.ptm("root"))), t.appendChild(o), this.$el = o);
    },
    remove: function(t) {
      var o = this.getInk(t);
      o && (this.$host.style.overflow = "", this.$host.style.position = "", this.unbindEvents(t), o.removeEventListener("animationend", this.onAnimationEnd), o.remove());
    },
    onMouseDown: function(t) {
      var o = this, n = t.currentTarget, r = this.getInk(n);
      if (!(!r || getComputedStyle(r, null).display === "none")) {
        if (!this.isUnstyled() && Yn(r, "p-ink-active"), r.setAttribute("data-p-ink-active", "false"), !_o(r) && !Yt(r)) {
          var i = Math.max(wi(n), nl(n));
          r.style.height = i + "px", r.style.width = i + "px";
        }
        var a = Yo(n), l = t.pageX - a.left + document.body.scrollTop - Yt(r) / 2, s = t.pageY - a.top + document.body.scrollLeft - _o(r) / 2;
        r.style.top = s + "px", r.style.left = l + "px", !this.isUnstyled() && sr(r, "p-ink-active"), r.setAttribute("data-p-ink-active", "true"), this.timeout = setTimeout(function() {
          r && (!o.isUnstyled() && Yn(r, "p-ink-active"), r.setAttribute("data-p-ink-active", "false"));
        }, 401);
      }
    },
    onAnimationEnd: function(t) {
      this.timeout && clearTimeout(this.timeout), !this.isUnstyled() && Yn(t.currentTarget, "p-ink-active"), t.currentTarget.setAttribute("data-p-ink-active", "false");
    },
    getInk: function(t) {
      return t && t.children ? Jg(t.children).find(function(o) {
        return zn(o, "data-pc-name") === "ripple";
      }) : void 0;
    }
  }
}), im = `
    .p-button {
        display: inline-flex;
        cursor: pointer;
        user-select: none;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        position: relative;
        color: dt('button.primary.color');
        background: dt('button.primary.background');
        border: 1px solid dt('button.primary.border.color');
        padding: dt('button.padding.y') dt('button.padding.x');
        font-size: 1rem;
        font-family: inherit;
        font-feature-settings: inherit;
        transition:
            background dt('button.transition.duration'),
            color dt('button.transition.duration'),
            border-color dt('button.transition.duration'),
            outline-color dt('button.transition.duration'),
            box-shadow dt('button.transition.duration');
        border-radius: dt('button.border.radius');
        outline-color: transparent;
        gap: dt('button.gap');
    }

    .p-button:disabled {
        cursor: default;
    }

    .p-button-icon-right {
        order: 1;
    }

    .p-button-icon-right:dir(rtl) {
        order: -1;
    }

    .p-button:not(.p-button-vertical) .p-button-icon:not(.p-button-icon-right):dir(rtl) {
        order: 1;
    }

    .p-button-icon-bottom {
        order: 2;
    }

    .p-button-icon-only {
        width: dt('button.icon.only.width');
        padding-inline-start: 0;
        padding-inline-end: 0;
        gap: 0;
    }

    .p-button-icon-only.p-button-rounded {
        border-radius: 50%;
        height: dt('button.icon.only.width');
    }

    .p-button-icon-only .p-button-label {
        visibility: hidden;
        width: 0;
    }

    .p-button-icon-only::after {
        content: " ";
        visibility: hidden;
        width: 0;
    }

    .p-button-sm {
        font-size: dt('button.sm.font.size');
        padding: dt('button.sm.padding.y') dt('button.sm.padding.x');
    }

    .p-button-sm .p-button-icon {
        font-size: dt('button.sm.font.size');
    }

    .p-button-sm.p-button-icon-only {
        width: dt('button.sm.icon.only.width');
    }

    .p-button-sm.p-button-icon-only.p-button-rounded {
        height: dt('button.sm.icon.only.width');
    }

    .p-button-lg {
        font-size: dt('button.lg.font.size');
        padding: dt('button.lg.padding.y') dt('button.lg.padding.x');
    }

    .p-button-lg .p-button-icon {
        font-size: dt('button.lg.font.size');
    }

    .p-button-lg.p-button-icon-only {
        width: dt('button.lg.icon.only.width');
    }

    .p-button-lg.p-button-icon-only.p-button-rounded {
        height: dt('button.lg.icon.only.width');
    }

    .p-button-vertical {
        flex-direction: column;
    }

    .p-button-label {
        font-weight: dt('button.label.font.weight');
    }

    .p-button-fluid {
        width: 100%;
    }

    .p-button-fluid.p-button-icon-only {
        width: dt('button.icon.only.width');
    }

    .p-button:not(:disabled):hover {
        background: dt('button.primary.hover.background');
        border: 1px solid dt('button.primary.hover.border.color');
        color: dt('button.primary.hover.color');
    }

    .p-button:not(:disabled):active {
        background: dt('button.primary.active.background');
        border: 1px solid dt('button.primary.active.border.color');
        color: dt('button.primary.active.color');
    }

    .p-button:focus-visible {
        box-shadow: dt('button.primary.focus.ring.shadow');
        outline: dt('button.focus.ring.width') dt('button.focus.ring.style') dt('button.primary.focus.ring.color');
        outline-offset: dt('button.focus.ring.offset');
    }

    .p-button .p-badge {
        min-width: dt('button.badge.size');
        height: dt('button.badge.size');
        line-height: dt('button.badge.size');
    }

    .p-button-raised {
        box-shadow: dt('button.raised.shadow');
    }

    .p-button-rounded {
        border-radius: dt('button.rounded.border.radius');
    }

    .p-button-secondary {
        background: dt('button.secondary.background');
        border: 1px solid dt('button.secondary.border.color');
        color: dt('button.secondary.color');
    }

    .p-button-secondary:not(:disabled):hover {
        background: dt('button.secondary.hover.background');
        border: 1px solid dt('button.secondary.hover.border.color');
        color: dt('button.secondary.hover.color');
    }

    .p-button-secondary:not(:disabled):active {
        background: dt('button.secondary.active.background');
        border: 1px solid dt('button.secondary.active.border.color');
        color: dt('button.secondary.active.color');
    }

    .p-button-secondary:focus-visible {
        outline-color: dt('button.secondary.focus.ring.color');
        box-shadow: dt('button.secondary.focus.ring.shadow');
    }

    .p-button-success {
        background: dt('button.success.background');
        border: 1px solid dt('button.success.border.color');
        color: dt('button.success.color');
    }

    .p-button-success:not(:disabled):hover {
        background: dt('button.success.hover.background');
        border: 1px solid dt('button.success.hover.border.color');
        color: dt('button.success.hover.color');
    }

    .p-button-success:not(:disabled):active {
        background: dt('button.success.active.background');
        border: 1px solid dt('button.success.active.border.color');
        color: dt('button.success.active.color');
    }

    .p-button-success:focus-visible {
        outline-color: dt('button.success.focus.ring.color');
        box-shadow: dt('button.success.focus.ring.shadow');
    }

    .p-button-info {
        background: dt('button.info.background');
        border: 1px solid dt('button.info.border.color');
        color: dt('button.info.color');
    }

    .p-button-info:not(:disabled):hover {
        background: dt('button.info.hover.background');
        border: 1px solid dt('button.info.hover.border.color');
        color: dt('button.info.hover.color');
    }

    .p-button-info:not(:disabled):active {
        background: dt('button.info.active.background');
        border: 1px solid dt('button.info.active.border.color');
        color: dt('button.info.active.color');
    }

    .p-button-info:focus-visible {
        outline-color: dt('button.info.focus.ring.color');
        box-shadow: dt('button.info.focus.ring.shadow');
    }

    .p-button-warn {
        background: dt('button.warn.background');
        border: 1px solid dt('button.warn.border.color');
        color: dt('button.warn.color');
    }

    .p-button-warn:not(:disabled):hover {
        background: dt('button.warn.hover.background');
        border: 1px solid dt('button.warn.hover.border.color');
        color: dt('button.warn.hover.color');
    }

    .p-button-warn:not(:disabled):active {
        background: dt('button.warn.active.background');
        border: 1px solid dt('button.warn.active.border.color');
        color: dt('button.warn.active.color');
    }

    .p-button-warn:focus-visible {
        outline-color: dt('button.warn.focus.ring.color');
        box-shadow: dt('button.warn.focus.ring.shadow');
    }

    .p-button-help {
        background: dt('button.help.background');
        border: 1px solid dt('button.help.border.color');
        color: dt('button.help.color');
    }

    .p-button-help:not(:disabled):hover {
        background: dt('button.help.hover.background');
        border: 1px solid dt('button.help.hover.border.color');
        color: dt('button.help.hover.color');
    }

    .p-button-help:not(:disabled):active {
        background: dt('button.help.active.background');
        border: 1px solid dt('button.help.active.border.color');
        color: dt('button.help.active.color');
    }

    .p-button-help:focus-visible {
        outline-color: dt('button.help.focus.ring.color');
        box-shadow: dt('button.help.focus.ring.shadow');
    }

    .p-button-danger {
        background: dt('button.danger.background');
        border: 1px solid dt('button.danger.border.color');
        color: dt('button.danger.color');
    }

    .p-button-danger:not(:disabled):hover {
        background: dt('button.danger.hover.background');
        border: 1px solid dt('button.danger.hover.border.color');
        color: dt('button.danger.hover.color');
    }

    .p-button-danger:not(:disabled):active {
        background: dt('button.danger.active.background');
        border: 1px solid dt('button.danger.active.border.color');
        color: dt('button.danger.active.color');
    }

    .p-button-danger:focus-visible {
        outline-color: dt('button.danger.focus.ring.color');
        box-shadow: dt('button.danger.focus.ring.shadow');
    }

    .p-button-contrast {
        background: dt('button.contrast.background');
        border: 1px solid dt('button.contrast.border.color');
        color: dt('button.contrast.color');
    }

    .p-button-contrast:not(:disabled):hover {
        background: dt('button.contrast.hover.background');
        border: 1px solid dt('button.contrast.hover.border.color');
        color: dt('button.contrast.hover.color');
    }

    .p-button-contrast:not(:disabled):active {
        background: dt('button.contrast.active.background');
        border: 1px solid dt('button.contrast.active.border.color');
        color: dt('button.contrast.active.color');
    }

    .p-button-contrast:focus-visible {
        outline-color: dt('button.contrast.focus.ring.color');
        box-shadow: dt('button.contrast.focus.ring.shadow');
    }

    .p-button-outlined {
        background: transparent;
        border-color: dt('button.outlined.primary.border.color');
        color: dt('button.outlined.primary.color');
    }

    .p-button-outlined:not(:disabled):hover {
        background: dt('button.outlined.primary.hover.background');
        border-color: dt('button.outlined.primary.border.color');
        color: dt('button.outlined.primary.color');
    }

    .p-button-outlined:not(:disabled):active {
        background: dt('button.outlined.primary.active.background');
        border-color: dt('button.outlined.primary.border.color');
        color: dt('button.outlined.primary.color');
    }

    .p-button-outlined.p-button-secondary {
        border-color: dt('button.outlined.secondary.border.color');
        color: dt('button.outlined.secondary.color');
    }

    .p-button-outlined.p-button-secondary:not(:disabled):hover {
        background: dt('button.outlined.secondary.hover.background');
        border-color: dt('button.outlined.secondary.border.color');
        color: dt('button.outlined.secondary.color');
    }

    .p-button-outlined.p-button-secondary:not(:disabled):active {
        background: dt('button.outlined.secondary.active.background');
        border-color: dt('button.outlined.secondary.border.color');
        color: dt('button.outlined.secondary.color');
    }

    .p-button-outlined.p-button-success {
        border-color: dt('button.outlined.success.border.color');
        color: dt('button.outlined.success.color');
    }

    .p-button-outlined.p-button-success:not(:disabled):hover {
        background: dt('button.outlined.success.hover.background');
        border-color: dt('button.outlined.success.border.color');
        color: dt('button.outlined.success.color');
    }

    .p-button-outlined.p-button-success:not(:disabled):active {
        background: dt('button.outlined.success.active.background');
        border-color: dt('button.outlined.success.border.color');
        color: dt('button.outlined.success.color');
    }

    .p-button-outlined.p-button-info {
        border-color: dt('button.outlined.info.border.color');
        color: dt('button.outlined.info.color');
    }

    .p-button-outlined.p-button-info:not(:disabled):hover {
        background: dt('button.outlined.info.hover.background');
        border-color: dt('button.outlined.info.border.color');
        color: dt('button.outlined.info.color');
    }

    .p-button-outlined.p-button-info:not(:disabled):active {
        background: dt('button.outlined.info.active.background');
        border-color: dt('button.outlined.info.border.color');
        color: dt('button.outlined.info.color');
    }

    .p-button-outlined.p-button-warn {
        border-color: dt('button.outlined.warn.border.color');
        color: dt('button.outlined.warn.color');
    }

    .p-button-outlined.p-button-warn:not(:disabled):hover {
        background: dt('button.outlined.warn.hover.background');
        border-color: dt('button.outlined.warn.border.color');
        color: dt('button.outlined.warn.color');
    }

    .p-button-outlined.p-button-warn:not(:disabled):active {
        background: dt('button.outlined.warn.active.background');
        border-color: dt('button.outlined.warn.border.color');
        color: dt('button.outlined.warn.color');
    }

    .p-button-outlined.p-button-help {
        border-color: dt('button.outlined.help.border.color');
        color: dt('button.outlined.help.color');
    }

    .p-button-outlined.p-button-help:not(:disabled):hover {
        background: dt('button.outlined.help.hover.background');
        border-color: dt('button.outlined.help.border.color');
        color: dt('button.outlined.help.color');
    }

    .p-button-outlined.p-button-help:not(:disabled):active {
        background: dt('button.outlined.help.active.background');
        border-color: dt('button.outlined.help.border.color');
        color: dt('button.outlined.help.color');
    }

    .p-button-outlined.p-button-danger {
        border-color: dt('button.outlined.danger.border.color');
        color: dt('button.outlined.danger.color');
    }

    .p-button-outlined.p-button-danger:not(:disabled):hover {
        background: dt('button.outlined.danger.hover.background');
        border-color: dt('button.outlined.danger.border.color');
        color: dt('button.outlined.danger.color');
    }

    .p-button-outlined.p-button-danger:not(:disabled):active {
        background: dt('button.outlined.danger.active.background');
        border-color: dt('button.outlined.danger.border.color');
        color: dt('button.outlined.danger.color');
    }

    .p-button-outlined.p-button-contrast {
        border-color: dt('button.outlined.contrast.border.color');
        color: dt('button.outlined.contrast.color');
    }

    .p-button-outlined.p-button-contrast:not(:disabled):hover {
        background: dt('button.outlined.contrast.hover.background');
        border-color: dt('button.outlined.contrast.border.color');
        color: dt('button.outlined.contrast.color');
    }

    .p-button-outlined.p-button-contrast:not(:disabled):active {
        background: dt('button.outlined.contrast.active.background');
        border-color: dt('button.outlined.contrast.border.color');
        color: dt('button.outlined.contrast.color');
    }

    .p-button-outlined.p-button-plain {
        border-color: dt('button.outlined.plain.border.color');
        color: dt('button.outlined.plain.color');
    }

    .p-button-outlined.p-button-plain:not(:disabled):hover {
        background: dt('button.outlined.plain.hover.background');
        border-color: dt('button.outlined.plain.border.color');
        color: dt('button.outlined.plain.color');
    }

    .p-button-outlined.p-button-plain:not(:disabled):active {
        background: dt('button.outlined.plain.active.background');
        border-color: dt('button.outlined.plain.border.color');
        color: dt('button.outlined.plain.color');
    }

    .p-button-text {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.primary.color');
    }

    .p-button-text:not(:disabled):hover {
        background: dt('button.text.primary.hover.background');
        border-color: transparent;
        color: dt('button.text.primary.color');
    }

    .p-button-text:not(:disabled):active {
        background: dt('button.text.primary.active.background');
        border-color: transparent;
        color: dt('button.text.primary.color');
    }

    .p-button-text.p-button-secondary {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.secondary.color');
    }

    .p-button-text.p-button-secondary:not(:disabled):hover {
        background: dt('button.text.secondary.hover.background');
        border-color: transparent;
        color: dt('button.text.secondary.color');
    }

    .p-button-text.p-button-secondary:not(:disabled):active {
        background: dt('button.text.secondary.active.background');
        border-color: transparent;
        color: dt('button.text.secondary.color');
    }

    .p-button-text.p-button-success {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.success.color');
    }

    .p-button-text.p-button-success:not(:disabled):hover {
        background: dt('button.text.success.hover.background');
        border-color: transparent;
        color: dt('button.text.success.color');
    }

    .p-button-text.p-button-success:not(:disabled):active {
        background: dt('button.text.success.active.background');
        border-color: transparent;
        color: dt('button.text.success.color');
    }

    .p-button-text.p-button-info {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.info.color');
    }

    .p-button-text.p-button-info:not(:disabled):hover {
        background: dt('button.text.info.hover.background');
        border-color: transparent;
        color: dt('button.text.info.color');
    }

    .p-button-text.p-button-info:not(:disabled):active {
        background: dt('button.text.info.active.background');
        border-color: transparent;
        color: dt('button.text.info.color');
    }

    .p-button-text.p-button-warn {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.warn.color');
    }

    .p-button-text.p-button-warn:not(:disabled):hover {
        background: dt('button.text.warn.hover.background');
        border-color: transparent;
        color: dt('button.text.warn.color');
    }

    .p-button-text.p-button-warn:not(:disabled):active {
        background: dt('button.text.warn.active.background');
        border-color: transparent;
        color: dt('button.text.warn.color');
    }

    .p-button-text.p-button-help {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.help.color');
    }

    .p-button-text.p-button-help:not(:disabled):hover {
        background: dt('button.text.help.hover.background');
        border-color: transparent;
        color: dt('button.text.help.color');
    }

    .p-button-text.p-button-help:not(:disabled):active {
        background: dt('button.text.help.active.background');
        border-color: transparent;
        color: dt('button.text.help.color');
    }

    .p-button-text.p-button-danger {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.danger.color');
    }

    .p-button-text.p-button-danger:not(:disabled):hover {
        background: dt('button.text.danger.hover.background');
        border-color: transparent;
        color: dt('button.text.danger.color');
    }

    .p-button-text.p-button-danger:not(:disabled):active {
        background: dt('button.text.danger.active.background');
        border-color: transparent;
        color: dt('button.text.danger.color');
    }

    .p-button-text.p-button-contrast {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.contrast.color');
    }

    .p-button-text.p-button-contrast:not(:disabled):hover {
        background: dt('button.text.contrast.hover.background');
        border-color: transparent;
        color: dt('button.text.contrast.color');
    }

    .p-button-text.p-button-contrast:not(:disabled):active {
        background: dt('button.text.contrast.active.background');
        border-color: transparent;
        color: dt('button.text.contrast.color');
    }

    .p-button-text.p-button-plain {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.plain.color');
    }

    .p-button-text.p-button-plain:not(:disabled):hover {
        background: dt('button.text.plain.hover.background');
        border-color: transparent;
        color: dt('button.text.plain.color');
    }

    .p-button-text.p-button-plain:not(:disabled):active {
        background: dt('button.text.plain.active.background');
        border-color: transparent;
        color: dt('button.text.plain.color');
    }

    .p-button-link {
        background: transparent;
        border-color: transparent;
        color: dt('button.link.color');
    }

    .p-button-link:not(:disabled):hover {
        background: transparent;
        border-color: transparent;
        color: dt('button.link.hover.color');
    }

    .p-button-link:not(:disabled):hover .p-button-label {
        text-decoration: underline;
    }

    .p-button-link:not(:disabled):active {
        background: transparent;
        border-color: transparent;
        color: dt('button.link.active.color');
    }
`;
function vr(e) {
  "@babel/helpers - typeof";
  return vr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, vr(e);
}
function Nt(e, t, o) {
  return (t = am(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function am(e) {
  var t = lm(e, "string");
  return vr(t) == "symbol" ? t : t + "";
}
function lm(e, t) {
  if (vr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (vr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var sm = {
  root: function(t) {
    var o = t.instance, n = t.props;
    return ["p-button p-component", Nt(Nt(Nt(Nt(Nt(Nt(Nt(Nt(Nt({
      "p-button-icon-only": o.hasIcon && !n.label && !n.badge,
      "p-button-vertical": (n.iconPos === "top" || n.iconPos === "bottom") && n.label,
      "p-button-loading": n.loading,
      "p-button-link": n.link || n.variant === "link"
    }, "p-button-".concat(n.severity), n.severity), "p-button-raised", n.raised), "p-button-rounded", n.rounded), "p-button-text", n.text || n.variant === "text"), "p-button-outlined", n.outlined || n.variant === "outlined"), "p-button-sm", n.size === "small"), "p-button-lg", n.size === "large"), "p-button-plain", n.plain), "p-button-fluid", o.hasFluid)];
  },
  loadingIcon: "p-button-loading-icon",
  icon: function(t) {
    var o = t.props;
    return ["p-button-icon", Nt({}, "p-button-icon-".concat(o.iconPos), o.label)];
  },
  label: "p-button-label"
}, dm = Se.extend({
  name: "button",
  style: im,
  classes: sm
}), um = {
  name: "BaseButton",
  extends: $t,
  props: {
    label: {
      type: String,
      default: null
    },
    icon: {
      type: String,
      default: null
    },
    iconPos: {
      type: String,
      default: "left"
    },
    iconClass: {
      type: [String, Object],
      default: null
    },
    badge: {
      type: String,
      default: null
    },
    badgeClass: {
      type: [String, Object],
      default: null
    },
    badgeSeverity: {
      type: String,
      default: "secondary"
    },
    loading: {
      type: Boolean,
      default: !1
    },
    loadingIcon: {
      type: String,
      default: void 0
    },
    as: {
      type: [String, Object],
      default: "BUTTON"
    },
    asChild: {
      type: Boolean,
      default: !1
    },
    link: {
      type: Boolean,
      default: !1
    },
    severity: {
      type: String,
      default: null
    },
    raised: {
      type: Boolean,
      default: !1
    },
    rounded: {
      type: Boolean,
      default: !1
    },
    text: {
      type: Boolean,
      default: !1
    },
    outlined: {
      type: Boolean,
      default: !1
    },
    size: {
      type: String,
      default: null
    },
    variant: {
      type: String,
      default: null
    },
    plain: {
      type: Boolean,
      default: !1
    },
    fluid: {
      type: Boolean,
      default: null
    }
  },
  style: dm,
  provide: function() {
    return {
      $pcButton: this,
      $parentInstance: this
    };
  }
};
function yr(e) {
  "@babel/helpers - typeof";
  return yr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, yr(e);
}
function kt(e, t, o) {
  return (t = cm(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function cm(e) {
  var t = fm(e, "string");
  return yr(t) == "symbol" ? t : t + "";
}
function fm(e, t) {
  if (yr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (yr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var pe = {
  name: "Button",
  extends: um,
  inheritAttrs: !1,
  inject: {
    $pcFluid: {
      default: null
    }
  },
  methods: {
    getPTOptions: function(t) {
      var o = t === "root" ? this.ptmi : this.ptm;
      return o(t, {
        context: {
          disabled: this.disabled
        }
      });
    }
  },
  computed: {
    disabled: function() {
      return this.$attrs.disabled || this.$attrs.disabled === "" || this.loading;
    },
    defaultAriaLabel: function() {
      return this.label ? this.label + (this.badge ? " " + this.badge : "") : this.$attrs.ariaLabel;
    },
    hasIcon: function() {
      return this.icon || this.$slots.icon;
    },
    attrs: function() {
      return X(this.asAttrs, this.a11yAttrs, this.getPTOptions("root"));
    },
    asAttrs: function() {
      return this.as === "BUTTON" ? {
        type: "button",
        disabled: this.disabled
      } : void 0;
    },
    a11yAttrs: function() {
      return {
        "aria-label": this.defaultAriaLabel,
        "data-pc-name": "button",
        "data-p-disabled": this.disabled,
        "data-p-severity": this.severity
      };
    },
    hasFluid: function() {
      return on(this.fluid) ? !!this.$pcFluid : this.fluid;
    },
    dataP: function() {
      return bt(kt(kt(kt(kt(kt(kt(kt(kt(kt(kt({}, this.size, this.size), "icon-only", this.hasIcon && !this.label && !this.badge), "loading", this.loading), "fluid", this.hasFluid), "rounded", this.rounded), "raised", this.raised), "outlined", this.outlined || this.variant === "outlined"), "text", this.text || this.variant === "text"), "link", this.link || this.variant === "link"), "vertical", (this.iconPos === "top" || this.iconPos === "bottom") && this.label));
    },
    dataIconP: function() {
      return bt(kt(kt({}, this.iconPos, this.iconPos), this.size, this.size));
    },
    dataLabelP: function() {
      return bt(kt(kt({}, this.size, this.size), "icon-only", this.hasIcon && !this.label && !this.badge));
    }
  },
  components: {
    SpinnerIcon: Ci,
    Badge: Hu
  },
  directives: {
    ripple: $n
  }
}, pm = ["data-p"], hm = ["data-p"];
function gm(e, t, o, n, r, i) {
  var a = ht("SpinnerIcon"), l = ht("Badge"), s = Cn("ripple");
  return e.asChild ? ye(e.$slots, "default", {
    key: 1,
    class: et(e.cx("root")),
    a11yAttrs: i.a11yAttrs
  }) : Xe((w(), ve(yo(e.as), X({
    key: 0,
    class: e.cx("root"),
    "data-p": i.dataP
  }, i.attrs), {
    default: ue(function() {
      return [ye(e.$slots, "default", {}, function() {
        return [e.loading ? ye(e.$slots, "loadingicon", X({
          key: 0,
          class: [e.cx("loadingIcon"), e.cx("icon")]
        }, e.ptm("loadingIcon")), function() {
          return [e.loadingIcon ? (w(), T("span", X({
            key: 0,
            class: [e.cx("loadingIcon"), e.cx("icon"), e.loadingIcon]
          }, e.ptm("loadingIcon")), null, 16)) : (w(), ve(a, X({
            key: 1,
            class: [e.cx("loadingIcon"), e.cx("icon")],
            spin: ""
          }, e.ptm("loadingIcon")), null, 16, ["class"]))];
        }) : ye(e.$slots, "icon", X({
          key: 1,
          class: [e.cx("icon")]
        }, e.ptm("icon")), function() {
          return [e.icon ? (w(), T("span", X({
            key: 0,
            class: [e.cx("icon"), e.icon, e.iconClass],
            "data-p": i.dataIconP
          }, e.ptm("icon")), null, 16, pm)) : G("", !0)];
        }), e.label ? (w(), T("span", X({
          key: 2,
          class: e.cx("label")
        }, e.ptm("label"), {
          "data-p": i.dataLabelP
        }), x(e.label), 17, hm)) : G("", !0), e.badge ? (w(), ve(l, {
          key: 3,
          value: e.badge,
          class: et(e.badgeClass),
          severity: e.badgeSeverity,
          unstyled: e.unstyled,
          pt: e.ptm("pcBadge")
        }, null, 8, ["value", "class", "severity", "unstyled", "pt"])) : G("", !0)];
      })];
    }),
    _: 3
  }, 16, ["class", "data-p"])), [[s]]);
}
pe.render = gm;
var mm = `
    .p-tag {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: dt('tag.primary.background');
        color: dt('tag.primary.color');
        font-size: dt('tag.font.size');
        font-weight: dt('tag.font.weight');
        padding: dt('tag.padding');
        border-radius: dt('tag.border.radius');
        gap: dt('tag.gap');
    }

    .p-tag-icon {
        font-size: dt('tag.icon.size');
        width: dt('tag.icon.size');
        height: dt('tag.icon.size');
    }

    .p-tag-rounded {
        border-radius: dt('tag.rounded.border.radius');
    }

    .p-tag-success {
        background: dt('tag.success.background');
        color: dt('tag.success.color');
    }

    .p-tag-info {
        background: dt('tag.info.background');
        color: dt('tag.info.color');
    }

    .p-tag-warn {
        background: dt('tag.warn.background');
        color: dt('tag.warn.color');
    }

    .p-tag-danger {
        background: dt('tag.danger.background');
        color: dt('tag.danger.color');
    }

    .p-tag-secondary {
        background: dt('tag.secondary.background');
        color: dt('tag.secondary.color');
    }

    .p-tag-contrast {
        background: dt('tag.contrast.background');
        color: dt('tag.contrast.color');
    }
`, bm = {
  root: function(t) {
    var o = t.props;
    return ["p-tag p-component", {
      "p-tag-info": o.severity === "info",
      "p-tag-success": o.severity === "success",
      "p-tag-warn": o.severity === "warn",
      "p-tag-danger": o.severity === "danger",
      "p-tag-secondary": o.severity === "secondary",
      "p-tag-contrast": o.severity === "contrast",
      "p-tag-rounded": o.rounded
    }];
  },
  icon: "p-tag-icon",
  label: "p-tag-label"
}, vm = Se.extend({
  name: "tag",
  style: mm,
  classes: bm
}), ym = {
  name: "BaseTag",
  extends: $t,
  props: {
    value: null,
    severity: null,
    rounded: Boolean,
    icon: String
  },
  style: vm,
  provide: function() {
    return {
      $pcTag: this,
      $parentInstance: this
    };
  }
};
function kr(e) {
  "@babel/helpers - typeof";
  return kr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, kr(e);
}
function km(e, t, o) {
  return (t = wm(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function wm(e) {
  var t = Cm(e, "string");
  return kr(t) == "symbol" ? t : t + "";
}
function Cm(e, t) {
  if (kr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (kr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var ll = {
  name: "Tag",
  extends: ym,
  inheritAttrs: !1,
  computed: {
    dataP: function() {
      return bt(km({
        rounded: this.rounded
      }, this.severity, this.severity));
    }
  }
}, $m = ["data-p"];
function xm(e, t, o, n, r, i) {
  return w(), T("span", X({
    class: e.cx("root"),
    "data-p": i.dataP
  }, e.ptmi("root")), [e.$slots.icon ? (w(), ve(yo(e.$slots.icon), X({
    key: 0,
    class: e.cx("icon")
  }, e.ptm("icon")), null, 16, ["class"])) : e.icon ? (w(), T("span", X({
    key: 1,
    class: [e.cx("icon"), e.icon]
  }, e.ptm("icon")), null, 16)) : G("", !0), e.value != null || e.$slots.default ? ye(e.$slots, "default", {
    key: 2
  }, function() {
    return [h("span", X({
      class: e.cx("label")
    }, e.ptm("label")), x(e.value), 17)];
  }) : G("", !0)], 16, $m);
}
ll.render = xm;
var Sm = `
    .p-tabs {
        display: flex;
        flex-direction: column;
    }

    .p-tablist {
        display: flex;
        position: relative;
        overflow: hidden;
        background: dt('tabs.tablist.background');
    }

    .p-tablist-viewport {
        overflow-x: auto;
        overflow-y: hidden;
        scroll-behavior: smooth;
        scrollbar-width: none;
        overscroll-behavior: contain auto;
    }

    .p-tablist-viewport::-webkit-scrollbar {
        display: none;
    }

    .p-tablist-tab-list {
        position: relative;
        display: flex;
        border-style: solid;
        border-color: dt('tabs.tablist.border.color');
        border-width: dt('tabs.tablist.border.width');
    }

    .p-tablist-content {
        flex-grow: 1;
    }

    .p-tablist-nav-button {
        all: unset;
        position: absolute !important;
        flex-shrink: 0;
        inset-block-start: 0;
        z-index: 2;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: dt('tabs.nav.button.background');
        color: dt('tabs.nav.button.color');
        width: dt('tabs.nav.button.width');
        transition:
            color dt('tabs.transition.duration'),
            outline-color dt('tabs.transition.duration'),
            box-shadow dt('tabs.transition.duration');
        box-shadow: dt('tabs.nav.button.shadow');
        outline-color: transparent;
        cursor: pointer;
    }

    .p-tablist-nav-button:focus-visible {
        z-index: 1;
        box-shadow: dt('tabs.nav.button.focus.ring.shadow');
        outline: dt('tabs.nav.button.focus.ring.width') dt('tabs.nav.button.focus.ring.style') dt('tabs.nav.button.focus.ring.color');
        outline-offset: dt('tabs.nav.button.focus.ring.offset');
    }

    .p-tablist-nav-button:hover {
        color: dt('tabs.nav.button.hover.color');
    }

    .p-tablist-prev-button {
        inset-inline-start: 0;
    }

    .p-tablist-next-button {
        inset-inline-end: 0;
    }

    .p-tablist-prev-button:dir(rtl),
    .p-tablist-next-button:dir(rtl) {
        transform: rotate(180deg);
    }

    .p-tab {
        flex-shrink: 0;
        cursor: pointer;
        user-select: none;
        position: relative;
        border-style: solid;
        white-space: nowrap;
        gap: dt('tabs.tab.gap');
        background: dt('tabs.tab.background');
        border-width: dt('tabs.tab.border.width');
        border-color: dt('tabs.tab.border.color');
        color: dt('tabs.tab.color');
        padding: dt('tabs.tab.padding');
        font-weight: dt('tabs.tab.font.weight');
        transition:
            background dt('tabs.transition.duration'),
            border-color dt('tabs.transition.duration'),
            color dt('tabs.transition.duration'),
            outline-color dt('tabs.transition.duration'),
            box-shadow dt('tabs.transition.duration');
        margin: dt('tabs.tab.margin');
        outline-color: transparent;
    }

    .p-tab:not(.p-disabled):focus-visible {
        z-index: 1;
        box-shadow: dt('tabs.tab.focus.ring.shadow');
        outline: dt('tabs.tab.focus.ring.width') dt('tabs.tab.focus.ring.style') dt('tabs.tab.focus.ring.color');
        outline-offset: dt('tabs.tab.focus.ring.offset');
    }

    .p-tab:not(.p-tab-active):not(.p-disabled):hover {
        background: dt('tabs.tab.hover.background');
        border-color: dt('tabs.tab.hover.border.color');
        color: dt('tabs.tab.hover.color');
    }

    .p-tab-active {
        background: dt('tabs.tab.active.background');
        border-color: dt('tabs.tab.active.border.color');
        color: dt('tabs.tab.active.color');
    }

    .p-tabpanels {
        background: dt('tabs.tabpanel.background');
        color: dt('tabs.tabpanel.color');
        padding: dt('tabs.tabpanel.padding');
        outline: 0 none;
    }

    .p-tabpanel:focus-visible {
        box-shadow: dt('tabs.tabpanel.focus.ring.shadow');
        outline: dt('tabs.tabpanel.focus.ring.width') dt('tabs.tabpanel.focus.ring.style') dt('tabs.tabpanel.focus.ring.color');
        outline-offset: dt('tabs.tabpanel.focus.ring.offset');
    }

    .p-tablist-active-bar {
        z-index: 1;
        display: block;
        position: absolute;
        inset-block-end: dt('tabs.active.bar.bottom');
        height: dt('tabs.active.bar.height');
        background: dt('tabs.active.bar.background');
        transition: 250ms cubic-bezier(0.35, 0, 0.25, 1);
    }
`, Om = {
  root: function(t) {
    var o = t.props;
    return ["p-tabs p-component", {
      "p-tabs-scrollable": o.scrollable
    }];
  }
}, _m = Se.extend({
  name: "tabs",
  style: Sm,
  classes: Om
}), Bm = {
  name: "BaseTabs",
  extends: $t,
  props: {
    value: {
      type: [String, Number],
      default: void 0
    },
    lazy: {
      type: Boolean,
      default: !1
    },
    scrollable: {
      type: Boolean,
      default: !1
    },
    showNavigators: {
      type: Boolean,
      default: !0
    },
    tabindex: {
      type: Number,
      default: 0
    },
    selectOnFocus: {
      type: Boolean,
      default: !1
    }
  },
  style: _m,
  provide: function() {
    return {
      $pcTabs: this,
      $parentInstance: this
    };
  }
}, ga = {
  name: "Tabs",
  extends: Bm,
  inheritAttrs: !1,
  emits: ["update:value"],
  data: function() {
    return {
      d_value: this.value
    };
  },
  watch: {
    value: function(t) {
      this.d_value = t;
    }
  },
  methods: {
    updateValue: function(t) {
      this.d_value !== t && (this.d_value = t, this.$emit("update:value", t));
    },
    isVertical: function() {
      return this.orientation === "vertical";
    }
  }
};
function Tm(e, t, o, n, r, i) {
  return w(), T("div", X({
    class: e.cx("root")
  }, e.ptmi("root")), [ye(e.$slots, "default")], 16);
}
ga.render = Tm;
var Wu = {
  name: "ChevronLeftIcon",
  extends: no
};
function Im(e) {
  return Em(e) || Am(e) || Pm(e) || Lm();
}
function Lm() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Pm(e, t) {
  if (e) {
    if (typeof e == "string") return ma(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? ma(e, t) : void 0;
  }
}
function Am(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function Em(e) {
  if (Array.isArray(e)) return ma(e);
}
function ma(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function zm(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), Im(t[0] || (t[0] = [h("path", {
    d: "M9.61296 13C9.50997 13.0005 9.40792 12.9804 9.3128 12.9409C9.21767 12.9014 9.13139 12.8433 9.05902 12.7701L3.83313 7.54416C3.68634 7.39718 3.60388 7.19795 3.60388 6.99022C3.60388 6.78249 3.68634 6.58325 3.83313 6.43628L9.05902 1.21039C9.20762 1.07192 9.40416 0.996539 9.60724 1.00012C9.81032 1.00371 10.0041 1.08597 10.1477 1.22959C10.2913 1.37322 10.3736 1.56698 10.3772 1.77005C10.3808 1.97313 10.3054 2.16968 10.1669 2.31827L5.49496 6.99022L10.1669 11.6622C10.3137 11.8091 10.3962 12.0084 10.3962 12.2161C10.3962 12.4238 10.3137 12.6231 10.1669 12.7701C10.0945 12.8433 10.0083 12.9014 9.91313 12.9409C9.81801 12.9804 9.71596 13.0005 9.61296 13Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
Wu.render = zm;
var Ku = {
  name: "ChevronRightIcon",
  extends: no
};
function Rm(e) {
  return jm(e) || Fm(e) || Dm(e) || Mm();
}
function Mm() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Dm(e, t) {
  if (e) {
    if (typeof e == "string") return ba(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? ba(e, t) : void 0;
  }
}
function Fm(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function jm(e) {
  if (Array.isArray(e)) return ba(e);
}
function ba(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function Vm(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), Rm(t[0] || (t[0] = [h("path", {
    d: "M4.38708 13C4.28408 13.0005 4.18203 12.9804 4.08691 12.9409C3.99178 12.9014 3.9055 12.8433 3.83313 12.7701C3.68634 12.6231 3.60388 12.4238 3.60388 12.2161C3.60388 12.0084 3.68634 11.8091 3.83313 11.6622L8.50507 6.99022L3.83313 2.31827C3.69467 2.16968 3.61928 1.97313 3.62287 1.77005C3.62645 1.56698 3.70872 1.37322 3.85234 1.22959C3.99596 1.08597 4.18972 1.00371 4.3928 1.00012C4.59588 0.996539 4.79242 1.07192 4.94102 1.21039L10.1669 6.43628C10.3137 6.58325 10.3962 6.78249 10.3962 6.99022C10.3962 7.19795 10.3137 7.39718 10.1669 7.54416L4.94102 12.7701C4.86865 12.8433 4.78237 12.9014 4.68724 12.9409C4.59212 12.9804 4.49007 13.0005 4.38708 13Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
Ku.render = Vm;
var Nm = {
  root: "p-tablist",
  content: "p-tablist-content p-tablist-viewport",
  tabList: "p-tablist-tab-list",
  activeBar: "p-tablist-active-bar",
  prevButton: "p-tablist-prev-button p-tablist-nav-button",
  nextButton: "p-tablist-next-button p-tablist-nav-button"
}, Hm = Se.extend({
  name: "tablist",
  classes: Nm
}), Wm = {
  name: "BaseTabList",
  extends: $t,
  props: {},
  style: Hm,
  provide: function() {
    return {
      $pcTabList: this,
      $parentInstance: this
    };
  }
}, va = {
  name: "TabList",
  extends: Wm,
  inheritAttrs: !1,
  inject: ["$pcTabs"],
  data: function() {
    return {
      isPrevButtonEnabled: !1,
      isNextButtonEnabled: !0
    };
  },
  resizeObserver: void 0,
  inkBarObserver: void 0,
  watch: {
    showNavigators: function(t) {
      t ? this.bindResizeObserver() : this.unbindResizeObserver();
    },
    activeValue: {
      flush: "post",
      handler: function() {
        this.updateInkBar(), this.bindInkBarObserver();
      }
    }
  },
  mounted: function() {
    var t = this;
    setTimeout(function() {
      t.updateInkBar(), t.bindInkBarObserver();
    }, 150), this.showNavigators && (this.updateButtonState(), this.bindResizeObserver());
  },
  updated: function() {
    this.showNavigators && this.updateButtonState();
  },
  beforeUnmount: function() {
    this.unbindResizeObserver(), this.unbindInkBarObserver();
  },
  methods: {
    onScroll: function(t) {
      this.showNavigators && this.updateButtonState(), t.preventDefault();
    },
    onPrevButtonClick: function() {
      var t = this.$refs.content, o = this.getVisibleButtonWidths(), n = Yt(t) - o, r = Math.abs(t.scrollLeft), i = n * 0.8, a = r - i, l = Math.max(a, 0);
      t.scrollLeft = sa(t) ? -1 * l : l;
    },
    onNextButtonClick: function() {
      var t = this.$refs.content, o = this.getVisibleButtonWidths(), n = Yt(t) - o, r = Math.abs(t.scrollLeft), i = n * 0.8, a = r + i, l = t.scrollWidth - n, s = Math.min(a, l);
      t.scrollLeft = sa(t) ? -1 * s : s;
    },
    bindResizeObserver: function() {
      var t = this;
      this.resizeObserver = new ResizeObserver(function() {
        return t.updateButtonState();
      }), this.resizeObserver.observe(this.$refs.list);
    },
    unbindResizeObserver: function() {
      var t;
      (t = this.resizeObserver) === null || t === void 0 || t.unobserve(this.$refs.list), this.resizeObserver = void 0;
    },
    bindInkBarObserver: function() {
      var t = this;
      this.unbindInkBarObserver();
      var o = this.$refs.content, n = Eo(o, '[data-pc-name="tab"][data-p-active="true"]');
      n && (this.inkBarObserver = new ResizeObserver(function() {
        return t.updateInkBar();
      }), this.inkBarObserver.observe(n));
    },
    unbindInkBarObserver: function() {
      var t;
      (t = this.inkBarObserver) === null || t === void 0 || t.disconnect(), this.inkBarObserver = void 0;
    },
    updateInkBar: function() {
      var t = this.$refs, o = t.content, n = t.inkbar, r = t.tabs;
      if (n) {
        var i = Eo(o, '[data-pc-name="tab"][data-p-active="true"]');
        this.$pcTabs.isVertical() ? (n.style.height = nl(i) + "px", n.style.top = Yo(i).top - Yo(r).top + "px") : (n.style.width = wi(i) + "px", n.style.left = Yo(i).left - Yo(r).left + "px");
      }
    },
    updateButtonState: function() {
      var t = this.$refs, o = t.list, n = t.content, r = n.scrollTop, i = n.scrollWidth, a = n.scrollHeight, l = n.offsetWidth, s = n.offsetHeight, d = Math.abs(n.scrollLeft), u = [Yt(n), _o(n)], c = u[0], g = u[1];
      this.$pcTabs.isVertical() ? (this.isPrevButtonEnabled = r !== 0, this.isNextButtonEnabled = o.offsetHeight >= s && parseInt(r) !== a - g) : (this.isPrevButtonEnabled = d !== 0, this.isNextButtonEnabled = o.offsetWidth >= l && parseInt(d) !== i - c);
    },
    getVisibleButtonWidths: function() {
      var t = this.$refs, o = t.prevButton, n = t.nextButton, r = 0;
      return this.showNavigators && (r = ((o == null ? void 0 : o.offsetWidth) || 0) + ((n == null ? void 0 : n.offsetWidth) || 0)), r;
    }
  },
  computed: {
    templates: function() {
      return this.$pcTabs.$slots;
    },
    activeValue: function() {
      return this.$pcTabs.d_value;
    },
    showNavigators: function() {
      return this.$pcTabs.showNavigators;
    },
    prevButtonAriaLabel: function() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.previous : void 0;
    },
    nextButtonAriaLabel: function() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.next : void 0;
    },
    dataP: function() {
      return bt({
        scrollable: this.$pcTabs.scrollable
      });
    }
  },
  components: {
    ChevronLeftIcon: Wu,
    ChevronRightIcon: Ku
  },
  directives: {
    ripple: $n
  }
}, Km = ["data-p"], Um = ["aria-label", "tabindex"], Gm = ["data-p"], qm = ["aria-orientation"], Ym = ["aria-label", "tabindex"];
function Zm(e, t, o, n, r, i) {
  var a = Cn("ripple");
  return w(), T("div", X({
    ref: "list",
    class: e.cx("root"),
    "data-p": i.dataP
  }, e.ptmi("root")), [i.showNavigators && r.isPrevButtonEnabled ? Xe((w(), T("button", X({
    key: 0,
    ref: "prevButton",
    type: "button",
    class: e.cx("prevButton"),
    "aria-label": i.prevButtonAriaLabel,
    tabindex: i.$pcTabs.tabindex,
    onClick: t[0] || (t[0] = function() {
      return i.onPrevButtonClick && i.onPrevButtonClick.apply(i, arguments);
    })
  }, e.ptm("prevButton"), {
    "data-pc-group-section": "navigator"
  }), [(w(), ve(yo(i.templates.previcon || "ChevronLeftIcon"), X({
    "aria-hidden": "true"
  }, e.ptm("prevIcon")), null, 16))], 16, Um)), [[a]]) : G("", !0), h("div", X({
    ref: "content",
    class: e.cx("content"),
    onScroll: t[1] || (t[1] = function() {
      return i.onScroll && i.onScroll.apply(i, arguments);
    }),
    "data-p": i.dataP
  }, e.ptm("content")), [h("div", X({
    ref: "tabs",
    class: e.cx("tabList"),
    role: "tablist",
    "aria-orientation": i.$pcTabs.orientation || "horizontal"
  }, e.ptm("tabList")), [ye(e.$slots, "default"), h("span", X({
    ref: "inkbar",
    class: e.cx("activeBar"),
    role: "presentation",
    "aria-hidden": "true"
  }, e.ptm("activeBar")), null, 16)], 16, qm)], 16, Gm), i.showNavigators && r.isNextButtonEnabled ? Xe((w(), T("button", X({
    key: 1,
    ref: "nextButton",
    type: "button",
    class: e.cx("nextButton"),
    "aria-label": i.nextButtonAriaLabel,
    tabindex: i.$pcTabs.tabindex,
    onClick: t[2] || (t[2] = function() {
      return i.onNextButtonClick && i.onNextButtonClick.apply(i, arguments);
    })
  }, e.ptm("nextButton"), {
    "data-pc-group-section": "navigator"
  }), [(w(), ve(yo(i.templates.nexticon || "ChevronRightIcon"), X({
    "aria-hidden": "true"
  }, e.ptm("nextIcon")), null, 16))], 16, Ym)), [[a]]) : G("", !0)], 16, Km);
}
va.render = Zm;
var Xm = {
  root: function(t) {
    var o = t.instance, n = t.props;
    return ["p-tab", {
      "p-tab-active": o.active,
      "p-disabled": n.disabled
    }];
  }
}, Jm = Se.extend({
  name: "tab",
  classes: Xm
}), Qm = {
  name: "BaseTab",
  extends: $t,
  props: {
    value: {
      type: [String, Number],
      default: void 0
    },
    disabled: {
      type: Boolean,
      default: !1
    },
    as: {
      type: [String, Object],
      default: "BUTTON"
    },
    asChild: {
      type: Boolean,
      default: !1
    }
  },
  style: Jm,
  provide: function() {
    return {
      $pcTab: this,
      $parentInstance: this
    };
  }
}, Wo = {
  name: "Tab",
  extends: Qm,
  inheritAttrs: !1,
  inject: ["$pcTabs", "$pcTabList"],
  methods: {
    onFocus: function() {
      this.$pcTabs.selectOnFocus && this.changeActiveValue();
    },
    onClick: function() {
      this.changeActiveValue();
    },
    onKeydown: function(t) {
      switch (t.code) {
        case "ArrowRight":
          this.onArrowRightKey(t);
          break;
        case "ArrowLeft":
          this.onArrowLeftKey(t);
          break;
        case "Home":
          this.onHomeKey(t);
          break;
        case "End":
          this.onEndKey(t);
          break;
        case "PageDown":
          this.onPageDownKey(t);
          break;
        case "PageUp":
          this.onPageUpKey(t);
          break;
        case "Enter":
        case "NumpadEnter":
        case "Space":
          this.onEnterKey(t);
          break;
      }
    },
    onArrowRightKey: function(t) {
      var o = this.findNextTab(t.currentTarget);
      o ? this.changeFocusedTab(t, o) : this.onHomeKey(t), t.preventDefault();
    },
    onArrowLeftKey: function(t) {
      var o = this.findPrevTab(t.currentTarget);
      o ? this.changeFocusedTab(t, o) : this.onEndKey(t), t.preventDefault();
    },
    onHomeKey: function(t) {
      var o = this.findFirstTab();
      this.changeFocusedTab(t, o), t.preventDefault();
    },
    onEndKey: function(t) {
      var o = this.findLastTab();
      this.changeFocusedTab(t, o), t.preventDefault();
    },
    onPageDownKey: function(t) {
      this.scrollInView(this.findLastTab()), t.preventDefault();
    },
    onPageUpKey: function(t) {
      this.scrollInView(this.findFirstTab()), t.preventDefault();
    },
    onEnterKey: function(t) {
      this.changeActiveValue();
    },
    findNextTab: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1, n = o ? t : t.nextElementSibling;
      return n ? zn(n, "data-p-disabled") || zn(n, "data-pc-section") === "activebar" ? this.findNextTab(n) : Eo(n, '[data-pc-name="tab"]') : null;
    },
    findPrevTab: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1, n = o ? t : t.previousElementSibling;
      return n ? zn(n, "data-p-disabled") || zn(n, "data-pc-section") === "activebar" ? this.findPrevTab(n) : Eo(n, '[data-pc-name="tab"]') : null;
    },
    findFirstTab: function() {
      return this.findNextTab(this.$pcTabList.$refs.tabs.firstElementChild, !0);
    },
    findLastTab: function() {
      return this.findPrevTab(this.$pcTabList.$refs.tabs.lastElementChild, !0);
    },
    changeActiveValue: function() {
      this.$pcTabs.updateValue(this.value);
    },
    changeFocusedTab: function(t, o) {
      nt(o), this.scrollInView(o);
    },
    scrollInView: function(t) {
      var o;
      t == null || (o = t.scrollIntoView) === null || o === void 0 || o.call(t, {
        block: "nearest"
      });
    }
  },
  computed: {
    active: function() {
      var t;
      return Za((t = this.$pcTabs) === null || t === void 0 ? void 0 : t.d_value, this.value);
    },
    id: function() {
      var t;
      return "".concat((t = this.$pcTabs) === null || t === void 0 ? void 0 : t.$id, "_tab_").concat(this.value);
    },
    ariaControls: function() {
      var t;
      return "".concat((t = this.$pcTabs) === null || t === void 0 ? void 0 : t.$id, "_tabpanel_").concat(this.value);
    },
    attrs: function() {
      return X(this.asAttrs, this.a11yAttrs, this.ptmi("root", this.ptParams));
    },
    asAttrs: function() {
      return this.as === "BUTTON" ? {
        type: "button",
        disabled: this.disabled
      } : void 0;
    },
    a11yAttrs: function() {
      return {
        id: this.id,
        tabindex: this.active ? this.$pcTabs.tabindex : -1,
        role: "tab",
        "aria-selected": this.active,
        "aria-controls": this.ariaControls,
        "data-pc-name": "tab",
        "data-p-disabled": this.disabled,
        "data-p-active": this.active,
        onFocus: this.onFocus,
        onKeydown: this.onKeydown
      };
    },
    ptParams: function() {
      return {
        context: {
          active: this.active
        }
      };
    },
    dataP: function() {
      return bt({
        active: this.active
      });
    }
  },
  directives: {
    ripple: $n
  }
};
function eb(e, t, o, n, r, i) {
  var a = Cn("ripple");
  return e.asChild ? ye(e.$slots, "default", {
    key: 1,
    dataP: i.dataP,
    class: et(e.cx("root")),
    active: i.active,
    a11yAttrs: i.a11yAttrs,
    onClick: i.onClick
  }) : Xe((w(), ve(yo(e.as), X({
    key: 0,
    class: e.cx("root"),
    "data-p": i.dataP,
    onClick: i.onClick
  }, i.attrs), {
    default: ue(function() {
      return [ye(e.$slots, "default")];
    }),
    _: 3
  }, 16, ["class", "data-p", "onClick"])), [[a]]);
}
Wo.render = eb;
function wr(e) {
  "@babel/helpers - typeof";
  return wr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, wr(e);
}
function tb(e, t) {
  if (!(e instanceof t)) throw new TypeError("Cannot call a class as a function");
}
function ob(e, t) {
  for (var o = 0; o < t.length; o++) {
    var n = t[o];
    n.enumerable = n.enumerable || !1, n.configurable = !0, "value" in n && (n.writable = !0), Object.defineProperty(e, rb(n.key), n);
  }
}
function nb(e, t, o) {
  return t && ob(e.prototype, t), Object.defineProperty(e, "prototype", { writable: !1 }), e;
}
function rb(e) {
  var t = ib(e, "string");
  return wr(t) == "symbol" ? t : t + "";
}
function ib(e, t) {
  if (wr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (wr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return String(e);
}
var Uu = /* @__PURE__ */ (function() {
  function e(t) {
    var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : function() {
    };
    tb(this, e), this.element = t, this.listener = o;
  }
  return nb(e, [{
    key: "bindScrollListener",
    value: function() {
      this.scrollableParents = Bh(this.element);
      for (var o = 0; o < this.scrollableParents.length; o++)
        this.scrollableParents[o].addEventListener("scroll", this.listener);
    }
  }, {
    key: "unbindScrollListener",
    value: function() {
      if (this.scrollableParents)
        for (var o = 0; o < this.scrollableParents.length; o++)
          this.scrollableParents[o].removeEventListener("scroll", this.listener);
    }
  }, {
    key: "destroy",
    value: function() {
      this.unbindScrollListener(), this.element = null, this.listener = null, this.scrollableParents = null;
    }
  }]);
})(), Gu = {
  name: "BlankIcon",
  extends: no
};
function ab(e) {
  return ub(e) || db(e) || sb(e) || lb();
}
function lb() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function sb(e, t) {
  if (e) {
    if (typeof e == "string") return ya(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? ya(e, t) : void 0;
  }
}
function db(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function ub(e) {
  if (Array.isArray(e)) return ya(e);
}
function ya(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function cb(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), ab(t[0] || (t[0] = [h("rect", {
    width: "1",
    height: "1",
    fill: "currentColor",
    "fill-opacity": "0"
  }, null, -1)])), 16);
}
Gu.render = cb;
var qu = {
  name: "CheckIcon",
  extends: no
};
function fb(e) {
  return mb(e) || gb(e) || hb(e) || pb();
}
function pb() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function hb(e, t) {
  if (e) {
    if (typeof e == "string") return ka(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? ka(e, t) : void 0;
  }
}
function gb(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function mb(e) {
  if (Array.isArray(e)) return ka(e);
}
function ka(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function bb(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), fb(t[0] || (t[0] = [h("path", {
    d: "M4.86199 11.5948C4.78717 11.5923 4.71366 11.5745 4.64596 11.5426C4.57826 11.5107 4.51779 11.4652 4.46827 11.4091L0.753985 7.69483C0.683167 7.64891 0.623706 7.58751 0.580092 7.51525C0.536478 7.44299 0.509851 7.36177 0.502221 7.27771C0.49459 7.19366 0.506156 7.10897 0.536046 7.03004C0.565935 6.95111 0.613367 6.88 0.674759 6.82208C0.736151 6.76416 0.8099 6.72095 0.890436 6.69571C0.970973 6.67046 1.05619 6.66385 1.13966 6.67635C1.22313 6.68886 1.30266 6.72017 1.37226 6.76792C1.44186 6.81567 1.4997 6.8786 1.54141 6.95197L4.86199 10.2503L12.6397 2.49483C12.7444 2.42694 12.8689 2.39617 12.9932 2.40745C13.1174 2.41873 13.2343 2.47141 13.3251 2.55705C13.4159 2.64268 13.4753 2.75632 13.4938 2.87973C13.5123 3.00315 13.4888 3.1292 13.4271 3.23768L5.2557 11.4091C5.20618 11.4652 5.14571 11.5107 5.07801 11.5426C5.01031 11.5745 4.9368 11.5923 4.86199 11.5948Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
qu.render = bb;
var Yu = {
  name: "ChevronDownIcon",
  extends: no
};
function vb(e) {
  return Cb(e) || wb(e) || kb(e) || yb();
}
function yb() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function kb(e, t) {
  if (e) {
    if (typeof e == "string") return wa(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? wa(e, t) : void 0;
  }
}
function wb(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function Cb(e) {
  if (Array.isArray(e)) return wa(e);
}
function wa(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function $b(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), vb(t[0] || (t[0] = [h("path", {
    d: "M7.01744 10.398C6.91269 10.3985 6.8089 10.378 6.71215 10.3379C6.61541 10.2977 6.52766 10.2386 6.45405 10.1641L1.13907 4.84913C1.03306 4.69404 0.985221 4.5065 1.00399 4.31958C1.02276 4.13266 1.10693 3.95838 1.24166 3.82747C1.37639 3.69655 1.55301 3.61742 1.74039 3.60402C1.92777 3.59062 2.11386 3.64382 2.26584 3.75424L7.01744 8.47394L11.769 3.75424C11.9189 3.65709 12.097 3.61306 12.2748 3.62921C12.4527 3.64535 12.6199 3.72073 12.7498 3.84328C12.8797 3.96582 12.9647 4.12842 12.9912 4.30502C13.0177 4.48162 12.9841 4.662 12.8958 4.81724L7.58083 10.1322C7.50996 10.2125 7.42344 10.2775 7.32656 10.3232C7.22968 10.3689 7.12449 10.3944 7.01744 10.398Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
Yu.render = $b;
var Zu = {
  name: "SearchIcon",
  extends: no
};
function xb(e) {
  return Bb(e) || _b(e) || Ob(e) || Sb();
}
function Sb() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Ob(e, t) {
  if (e) {
    if (typeof e == "string") return Ca(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? Ca(e, t) : void 0;
  }
}
function _b(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function Bb(e) {
  if (Array.isArray(e)) return Ca(e);
}
function Ca(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function Tb(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), xb(t[0] || (t[0] = [h("path", {
    "fill-rule": "evenodd",
    "clip-rule": "evenodd",
    d: "M2.67602 11.0265C3.6661 11.688 4.83011 12.0411 6.02086 12.0411C6.81149 12.0411 7.59438 11.8854 8.32483 11.5828C8.87005 11.357 9.37808 11.0526 9.83317 10.6803L12.9769 13.8241C13.0323 13.8801 13.0983 13.9245 13.171 13.9548C13.2438 13.985 13.3219 14.0003 13.4007 14C13.4795 14.0003 13.5575 13.985 13.6303 13.9548C13.7031 13.9245 13.7691 13.8801 13.8244 13.8241C13.9367 13.7116 13.9998 13.5592 13.9998 13.4003C13.9998 13.2414 13.9367 13.089 13.8244 12.9765L10.6807 9.8328C11.053 9.37773 11.3573 8.86972 11.5831 8.32452C11.8857 7.59408 12.0414 6.81119 12.0414 6.02056C12.0414 4.8298 11.6883 3.66579 11.0268 2.67572C10.3652 1.68564 9.42494 0.913972 8.32483 0.45829C7.22472 0.00260857 6.01418 -0.116618 4.84631 0.115686C3.67844 0.34799 2.60568 0.921393 1.76369 1.76338C0.921698 2.60537 0.348296 3.67813 0.115991 4.84601C-0.116313 6.01388 0.00291375 7.22441 0.458595 8.32452C0.914277 9.42464 1.68595 10.3649 2.67602 11.0265ZM3.35565 2.0158C4.14456 1.48867 5.07206 1.20731 6.02086 1.20731C7.29317 1.20731 8.51338 1.71274 9.41304 2.6124C10.3127 3.51206 10.8181 4.73226 10.8181 6.00457C10.8181 6.95337 10.5368 7.88088 10.0096 8.66978C9.48251 9.45868 8.73328 10.0736 7.85669 10.4367C6.98011 10.7997 6.01554 10.8947 5.08496 10.7096C4.15439 10.5245 3.2996 10.0676 2.62869 9.39674C1.95778 8.72583 1.50089 7.87104 1.31579 6.94046C1.13068 6.00989 1.22568 5.04532 1.58878 4.16874C1.95187 3.29215 2.56675 2.54292 3.35565 2.0158Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
Zu.render = Tb;
var sl = {
  name: "TimesIcon",
  extends: no
};
function Ib(e) {
  return Eb(e) || Ab(e) || Pb(e) || Lb();
}
function Lb() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Pb(e, t) {
  if (e) {
    if (typeof e == "string") return $a(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? $a(e, t) : void 0;
  }
}
function Ab(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function Eb(e) {
  if (Array.isArray(e)) return $a(e);
}
function $a(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function zb(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), Ib(t[0] || (t[0] = [h("path", {
    d: "M8.01186 7.00933L12.27 2.75116C12.341 2.68501 12.398 2.60524 12.4375 2.51661C12.4769 2.42798 12.4982 2.3323 12.4999 2.23529C12.5016 2.13827 12.4838 2.0419 12.4474 1.95194C12.4111 1.86197 12.357 1.78024 12.2884 1.71163C12.2198 1.64302 12.138 1.58893 12.0481 1.55259C11.9581 1.51625 11.8617 1.4984 11.7647 1.50011C11.6677 1.50182 11.572 1.52306 11.4834 1.56255C11.3948 1.60204 11.315 1.65898 11.2488 1.72997L6.99067 5.98814L2.7325 1.72997C2.59553 1.60234 2.41437 1.53286 2.22718 1.53616C2.03999 1.53946 1.8614 1.61529 1.72901 1.74767C1.59663 1.88006 1.5208 2.05865 1.5175 2.24584C1.5142 2.43303 1.58368 2.61419 1.71131 2.75116L5.96948 7.00933L1.71131 11.2675C1.576 11.403 1.5 11.5866 1.5 11.7781C1.5 11.9696 1.576 12.1532 1.71131 12.2887C1.84679 12.424 2.03043 12.5 2.2219 12.5C2.41338 12.5 2.59702 12.424 2.7325 12.2887L6.99067 8.03052L11.2488 12.2887C11.3843 12.424 11.568 12.5 11.7594 12.5C11.9509 12.5 12.1346 12.424 12.27 12.2887C12.4053 12.1532 12.4813 11.9696 12.4813 11.7781C12.4813 11.5866 12.4053 11.403 12.27 11.2675L8.01186 7.00933Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
sl.render = zb;
var Rb = `
    .p-iconfield {
        position: relative;
        display: block;
    }

    .p-inputicon {
        position: absolute;
        top: 50%;
        margin-top: calc(-1 * (dt('icon.size') / 2));
        color: dt('iconfield.icon.color');
        line-height: 1;
        z-index: 1;
    }

    .p-iconfield .p-inputicon:first-child {
        inset-inline-start: dt('form.field.padding.x');
    }

    .p-iconfield .p-inputicon:last-child {
        inset-inline-end: dt('form.field.padding.x');
    }

    .p-iconfield .p-inputtext:not(:first-child),
    .p-iconfield .p-inputwrapper:not(:first-child) .p-inputtext {
        padding-inline-start: calc((dt('form.field.padding.x') * 2) + dt('icon.size'));
    }

    .p-iconfield .p-inputtext:not(:last-child) {
        padding-inline-end: calc((dt('form.field.padding.x') * 2) + dt('icon.size'));
    }

    .p-iconfield:has(.p-inputfield-sm) .p-inputicon {
        font-size: dt('form.field.sm.font.size');
        width: dt('form.field.sm.font.size');
        height: dt('form.field.sm.font.size');
        margin-top: calc(-1 * (dt('form.field.sm.font.size') / 2));
    }

    .p-iconfield:has(.p-inputfield-lg) .p-inputicon {
        font-size: dt('form.field.lg.font.size');
        width: dt('form.field.lg.font.size');
        height: dt('form.field.lg.font.size');
        margin-top: calc(-1 * (dt('form.field.lg.font.size') / 2));
    }
`, Mb = {
  root: "p-iconfield"
}, Db = Se.extend({
  name: "iconfield",
  style: Rb,
  classes: Mb
}), Fb = {
  name: "BaseIconField",
  extends: $t,
  style: Db,
  provide: function() {
    return {
      $pcIconField: this,
      $parentInstance: this
    };
  }
}, Xu = {
  name: "IconField",
  extends: Fb,
  inheritAttrs: !1
};
function jb(e, t, o, n, r, i) {
  return w(), T("div", X({
    class: e.cx("root")
  }, e.ptmi("root")), [ye(e.$slots, "default")], 16);
}
Xu.render = jb;
var Vb = {
  root: "p-inputicon"
}, Nb = Se.extend({
  name: "inputicon",
  classes: Vb
}), Hb = {
  name: "BaseInputIcon",
  extends: $t,
  style: Nb,
  props: {
    class: null
  },
  provide: function() {
    return {
      $pcInputIcon: this,
      $parentInstance: this
    };
  }
}, Ju = {
  name: "InputIcon",
  extends: Hb,
  inheritAttrs: !1,
  computed: {
    containerClass: function() {
      return [this.cx("root"), this.class];
    }
  }
};
function Wb(e, t, o, n, r, i) {
  return w(), T("span", X({
    class: i.containerClass
  }, e.ptmi("root"), {
    "aria-hidden": "true"
  }), [ye(e.$slots, "default")], 16);
}
Ju.render = Wb;
var Kb = {
  name: "BaseEditableHolder",
  extends: $t,
  emits: ["update:modelValue", "value-change"],
  props: {
    modelValue: {
      type: null,
      default: void 0
    },
    defaultValue: {
      type: null,
      default: void 0
    },
    name: {
      type: String,
      default: void 0
    },
    invalid: {
      type: Boolean,
      default: void 0
    },
    disabled: {
      type: Boolean,
      default: !1
    },
    formControl: {
      type: Object,
      default: void 0
    }
  },
  inject: {
    $parentInstance: {
      default: void 0
    },
    $pcForm: {
      default: void 0
    },
    $pcFormField: {
      default: void 0
    }
  },
  data: function() {
    return {
      d_value: this.defaultValue !== void 0 ? this.defaultValue : this.modelValue
    };
  },
  watch: {
    modelValue: {
      deep: !0,
      handler: function(t) {
        this.d_value = t;
      }
    },
    defaultValue: function(t) {
      this.d_value = t;
    },
    $formName: {
      immediate: !0,
      handler: function(t) {
        var o, n;
        this.formField = ((o = this.$pcForm) === null || o === void 0 || (n = o.register) === null || n === void 0 ? void 0 : n.call(o, t, this.$formControl)) || {};
      }
    },
    $formControl: {
      immediate: !0,
      handler: function(t) {
        var o, n;
        this.formField = ((o = this.$pcForm) === null || o === void 0 || (n = o.register) === null || n === void 0 ? void 0 : n.call(o, this.$formName, t)) || {};
      }
    },
    $formDefaultValue: {
      immediate: !0,
      handler: function(t) {
        this.d_value !== t && (this.d_value = t);
      }
    },
    $formValue: {
      immediate: !1,
      handler: function(t) {
        var o;
        (o = this.$pcForm) !== null && o !== void 0 && o.getFieldState(this.$formName) && t !== this.d_value && (this.d_value = t);
      }
    }
  },
  formField: {},
  methods: {
    writeValue: function(t, o) {
      var n, r;
      this.controlled && (this.d_value = t, this.$emit("update:modelValue", t)), this.$emit("value-change", t), (n = (r = this.formField).onChange) === null || n === void 0 || n.call(r, {
        originalEvent: o,
        value: t
      });
    },
    // @todo move to @primeuix/utils
    findNonEmpty: function() {
      for (var t = arguments.length, o = new Array(t), n = 0; n < t; n++)
        o[n] = arguments[n];
      return o.find(_e);
    }
  },
  computed: {
    $filled: function() {
      return _e(this.d_value);
    },
    $invalid: function() {
      var t, o;
      return !this.$formNovalidate && this.findNonEmpty(this.invalid, (t = this.$pcFormField) === null || t === void 0 || (t = t.$field) === null || t === void 0 ? void 0 : t.invalid, (o = this.$pcForm) === null || o === void 0 || (o = o.getFieldState(this.$formName)) === null || o === void 0 ? void 0 : o.invalid);
    },
    $formName: function() {
      var t;
      return this.$formNovalidate ? void 0 : this.name || ((t = this.$formControl) === null || t === void 0 ? void 0 : t.name);
    },
    $formControl: function() {
      var t;
      return this.formControl || ((t = this.$pcFormField) === null || t === void 0 ? void 0 : t.formControl);
    },
    $formNovalidate: function() {
      var t;
      return (t = this.$formControl) === null || t === void 0 ? void 0 : t.novalidate;
    },
    $formDefaultValue: function() {
      var t, o;
      return this.findNonEmpty(this.d_value, (t = this.$pcFormField) === null || t === void 0 ? void 0 : t.initialValue, (o = this.$pcForm) === null || o === void 0 || (o = o.initialValues) === null || o === void 0 ? void 0 : o[this.$formName]);
    },
    $formValue: function() {
      var t, o;
      return this.findNonEmpty((t = this.$pcFormField) === null || t === void 0 || (t = t.$field) === null || t === void 0 ? void 0 : t.value, (o = this.$pcForm) === null || o === void 0 || (o = o.getFieldState(this.$formName)) === null || o === void 0 ? void 0 : o.value);
    },
    controlled: function() {
      return this.$inProps.hasOwnProperty("modelValue") || !this.$inProps.hasOwnProperty("modelValue") && !this.$inProps.hasOwnProperty("defaultValue");
    },
    // @deprecated use $filled instead
    filled: function() {
      return this.$filled;
    }
  }
}, Qu = {
  name: "BaseInput",
  extends: Kb,
  props: {
    size: {
      type: String,
      default: null
    },
    fluid: {
      type: Boolean,
      default: null
    },
    variant: {
      type: String,
      default: null
    }
  },
  inject: {
    $parentInstance: {
      default: void 0
    },
    $pcFluid: {
      default: void 0
    }
  },
  computed: {
    $variant: function() {
      var t;
      return (t = this.variant) !== null && t !== void 0 ? t : this.$primevue.config.inputStyle || this.$primevue.config.inputVariant;
    },
    $fluid: function() {
      var t;
      return (t = this.fluid) !== null && t !== void 0 ? t : !!this.$pcFluid;
    },
    // @deprecated use $fluid instead
    hasFluid: function() {
      return this.$fluid;
    }
  }
}, Ub = `
    .p-inputtext {
        font-family: inherit;
        font-feature-settings: inherit;
        font-size: 1rem;
        color: dt('inputtext.color');
        background: dt('inputtext.background');
        padding-block: dt('inputtext.padding.y');
        padding-inline: dt('inputtext.padding.x');
        border: 1px solid dt('inputtext.border.color');
        transition:
            background dt('inputtext.transition.duration'),
            color dt('inputtext.transition.duration'),
            border-color dt('inputtext.transition.duration'),
            outline-color dt('inputtext.transition.duration'),
            box-shadow dt('inputtext.transition.duration');
        appearance: none;
        border-radius: dt('inputtext.border.radius');
        outline-color: transparent;
        box-shadow: dt('inputtext.shadow');
    }

    .p-inputtext:enabled:hover {
        border-color: dt('inputtext.hover.border.color');
    }

    .p-inputtext:enabled:focus {
        border-color: dt('inputtext.focus.border.color');
        box-shadow: dt('inputtext.focus.ring.shadow');
        outline: dt('inputtext.focus.ring.width') dt('inputtext.focus.ring.style') dt('inputtext.focus.ring.color');
        outline-offset: dt('inputtext.focus.ring.offset');
    }

    .p-inputtext.p-invalid {
        border-color: dt('inputtext.invalid.border.color');
    }

    .p-inputtext.p-variant-filled {
        background: dt('inputtext.filled.background');
    }

    .p-inputtext.p-variant-filled:enabled:hover {
        background: dt('inputtext.filled.hover.background');
    }

    .p-inputtext.p-variant-filled:enabled:focus {
        background: dt('inputtext.filled.focus.background');
    }

    .p-inputtext:disabled {
        opacity: 1;
        background: dt('inputtext.disabled.background');
        color: dt('inputtext.disabled.color');
    }

    .p-inputtext::placeholder {
        color: dt('inputtext.placeholder.color');
    }

    .p-inputtext.p-invalid::placeholder {
        color: dt('inputtext.invalid.placeholder.color');
    }

    .p-inputtext-sm {
        font-size: dt('inputtext.sm.font.size');
        padding-block: dt('inputtext.sm.padding.y');
        padding-inline: dt('inputtext.sm.padding.x');
    }

    .p-inputtext-lg {
        font-size: dt('inputtext.lg.font.size');
        padding-block: dt('inputtext.lg.padding.y');
        padding-inline: dt('inputtext.lg.padding.x');
    }

    .p-inputtext-fluid {
        width: 100%;
    }
`, Gb = {
  root: function(t) {
    var o = t.instance, n = t.props;
    return ["p-inputtext p-component", {
      "p-filled": o.$filled,
      "p-inputtext-sm p-inputfield-sm": n.size === "small",
      "p-inputtext-lg p-inputfield-lg": n.size === "large",
      "p-invalid": o.$invalid,
      "p-variant-filled": o.$variant === "filled",
      "p-inputtext-fluid": o.$fluid
    }];
  }
}, qb = Se.extend({
  name: "inputtext",
  style: Ub,
  classes: Gb
}), Yb = {
  name: "BaseInputText",
  extends: Qu,
  style: qb,
  provide: function() {
    return {
      $pcInputText: this,
      $parentInstance: this
    };
  }
};
function Cr(e) {
  "@babel/helpers - typeof";
  return Cr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, Cr(e);
}
function Zb(e, t, o) {
  return (t = Xb(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function Xb(e) {
  var t = Jb(e, "string");
  return Cr(t) == "symbol" ? t : t + "";
}
function Jb(e, t) {
  if (Cr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (Cr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var en = {
  name: "InputText",
  extends: Yb,
  inheritAttrs: !1,
  methods: {
    onInput: function(t) {
      this.writeValue(t.target.value, t);
    }
  },
  computed: {
    attrs: function() {
      return X(this.ptmi("root", {
        context: {
          filled: this.$filled,
          disabled: this.disabled
        }
      }), this.formField);
    },
    dataP: function() {
      return bt(Zb({
        invalid: this.$invalid,
        fluid: this.$fluid,
        filled: this.$variant === "filled"
      }, this.size, this.size));
    }
  }
}, Qb = ["value", "name", "disabled", "aria-invalid", "data-p"];
function e0(e, t, o, n, r, i) {
  return w(), T("input", X({
    type: "text",
    class: e.cx("root"),
    value: e.d_value,
    name: e.name,
    disabled: e.disabled,
    "aria-invalid": e.$invalid || void 0,
    "data-p": i.dataP,
    onInput: t[0] || (t[0] = function() {
      return i.onInput && i.onInput.apply(i, arguments);
    })
  }, i.attrs), null, 16, Qb);
}
en.render = e0;
var Mn = Qa(), $i = {
  name: "Portal",
  props: {
    appendTo: {
      type: [String, Object],
      default: "body"
    },
    disabled: {
      type: Boolean,
      default: !1
    }
  },
  data: function() {
    return {
      mounted: !1
    };
  },
  mounted: function() {
    this.mounted = rl();
  },
  computed: {
    inline: function() {
      return this.disabled || this.appendTo === "self";
    }
  }
};
function t0(e, t, o, n, r, i) {
  return i.inline ? ye(e.$slots, "default", {
    key: 0
  }) : r.mounted ? (w(), ve(fn, {
    key: 1,
    to: o.appendTo
  }, [ye(e.$slots, "default")], 8, ["to"])) : G("", !0);
}
$i.render = t0;
var o0 = `
    .p-virtualscroller-loader {
        background: dt('virtualscroller.loader.mask.background');
        color: dt('virtualscroller.loader.mask.color');
    }

    .p-virtualscroller-loading-icon {
        font-size: dt('virtualscroller.loader.icon.size');
        width: dt('virtualscroller.loader.icon.size');
        height: dt('virtualscroller.loader.icon.size');
    }
`, n0 = `
.p-virtualscroller {
    position: relative;
    overflow: auto;
    contain: strict;
    transform: translateZ(0);
    will-change: scroll-position;
    outline: 0 none;
}

.p-virtualscroller-content {
    position: absolute;
    top: 0;
    left: 0;
    min-height: 100%;
    min-width: 100%;
    will-change: transform;
}

.p-virtualscroller-spacer {
    position: absolute;
    top: 0;
    left: 0;
    height: 1px;
    width: 1px;
    transform-origin: 0 0;
    pointer-events: none;
}

.p-virtualscroller-loader {
    position: sticky;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
}

.p-virtualscroller-loader-mask {
    display: flex;
    align-items: center;
    justify-content: center;
}

.p-virtualscroller-horizontal > .p-virtualscroller-content {
    display: flex;
}

.p-virtualscroller-inline .p-virtualscroller-content {
    position: static;
}

.p-virtualscroller .p-virtualscroller-loading {
    transform: none !important;
    min-height: 0;
    position: sticky;
    inset-block-start: 0;
    inset-inline-start: 0;
}
`, Gs = Se.extend({
  name: "virtualscroller",
  css: n0,
  style: o0
}), r0 = {
  name: "BaseVirtualScroller",
  extends: $t,
  props: {
    id: {
      type: String,
      default: null
    },
    style: null,
    class: null,
    items: {
      type: Array,
      default: null
    },
    itemSize: {
      type: [Number, Array],
      default: 0
    },
    scrollHeight: null,
    scrollWidth: null,
    orientation: {
      type: String,
      default: "vertical"
    },
    numToleratedItems: {
      type: Number,
      default: null
    },
    delay: {
      type: Number,
      default: 0
    },
    resizeDelay: {
      type: Number,
      default: 10
    },
    lazy: {
      type: Boolean,
      default: !1
    },
    disabled: {
      type: Boolean,
      default: !1
    },
    loaderDisabled: {
      type: Boolean,
      default: !1
    },
    columns: {
      type: Array,
      default: null
    },
    loading: {
      type: Boolean,
      default: !1
    },
    showSpacer: {
      type: Boolean,
      default: !0
    },
    showLoader: {
      type: Boolean,
      default: !1
    },
    tabindex: {
      type: Number,
      default: 0
    },
    inline: {
      type: Boolean,
      default: !1
    },
    step: {
      type: Number,
      default: 0
    },
    appendOnly: {
      type: Boolean,
      default: !1
    },
    autoSize: {
      type: Boolean,
      default: !1
    }
  },
  style: Gs,
  provide: function() {
    return {
      $pcVirtualScroller: this,
      $parentInstance: this
    };
  },
  beforeMount: function() {
    var t;
    Gs.loadCSS({
      nonce: (t = this.$primevueConfig) === null || t === void 0 || (t = t.csp) === null || t === void 0 ? void 0 : t.nonce
    });
  }
};
function $r(e) {
  "@babel/helpers - typeof";
  return $r = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, $r(e);
}
function qs(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Ln(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? qs(Object(o), !0).forEach(function(n) {
      ec(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : qs(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function ec(e, t, o) {
  return (t = i0(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function i0(e) {
  var t = a0(e, "string");
  return $r(t) == "symbol" ? t : t + "";
}
function a0(e, t) {
  if ($r(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if ($r(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var tc = {
  name: "VirtualScroller",
  extends: r0,
  inheritAttrs: !1,
  emits: ["update:numToleratedItems", "scroll", "scroll-index-change", "lazy-load"],
  data: function() {
    var t = this.isBoth();
    return {
      first: t ? {
        rows: 0,
        cols: 0
      } : 0,
      last: t ? {
        rows: 0,
        cols: 0
      } : 0,
      page: t ? {
        rows: 0,
        cols: 0
      } : 0,
      numItemsInViewport: t ? {
        rows: 0,
        cols: 0
      } : 0,
      lastScrollPos: t ? {
        top: 0,
        left: 0
      } : 0,
      d_numToleratedItems: this.numToleratedItems,
      d_loading: this.loading,
      loaderArr: [],
      spacerStyle: {},
      contentStyle: {}
    };
  },
  element: null,
  content: null,
  lastScrollPos: null,
  scrollTimeout: null,
  resizeTimeout: null,
  defaultWidth: 0,
  defaultHeight: 0,
  defaultContentWidth: 0,
  defaultContentHeight: 0,
  isRangeChanged: !1,
  lazyLoadState: {},
  resizeListener: null,
  resizeObserver: null,
  initialized: !1,
  watch: {
    numToleratedItems: function(t) {
      this.d_numToleratedItems = t;
    },
    loading: function(t, o) {
      this.lazy && t !== o && t !== this.d_loading && (this.d_loading = t);
    },
    items: {
      handler: function(t, o) {
        (!o || o.length !== (t || []).length) && (this.init(), this.calculateAutoSize());
      },
      deep: !0
    },
    itemSize: function() {
      this.init(), this.calculateAutoSize();
    },
    orientation: function() {
      this.lastScrollPos = this.isBoth() ? {
        top: 0,
        left: 0
      } : 0;
    },
    scrollHeight: function() {
      this.init(), this.calculateAutoSize();
    },
    scrollWidth: function() {
      this.init(), this.calculateAutoSize();
    }
  },
  mounted: function() {
    this.viewInit(), this.lastScrollPos = this.isBoth() ? {
      top: 0,
      left: 0
    } : 0, this.lazyLoadState = this.lazyLoadState || {};
  },
  updated: function() {
    !this.initialized && this.viewInit();
  },
  unmounted: function() {
    this.unbindResizeListener(), this.initialized = !1;
  },
  methods: {
    viewInit: function() {
      ii(this.element) && (this.setContentEl(this.content), this.init(), this.calculateAutoSize(), this.defaultWidth = Yt(this.element), this.defaultHeight = _o(this.element), this.defaultContentWidth = Yt(this.content), this.defaultContentHeight = _o(this.content), this.initialized = !0), this.element && this.bindResizeListener();
    },
    init: function() {
      this.disabled || (this.setSize(), this.calculateOptions(), this.setSpacerSize());
    },
    isVertical: function() {
      return this.orientation === "vertical";
    },
    isHorizontal: function() {
      return this.orientation === "horizontal";
    },
    isBoth: function() {
      return this.orientation === "both";
    },
    scrollTo: function(t) {
      this.element && this.element.scrollTo(t);
    },
    scrollToIndex: function(t) {
      var o = this, n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "auto", r = this.isBoth(), i = this.isHorizontal(), a = r ? t.every(function($) {
        return $ > -1;
      }) : t > -1;
      if (a) {
        var l = this.first, s = this.element, d = s.scrollTop, u = d === void 0 ? 0 : d, c = s.scrollLeft, g = c === void 0 ? 0 : c, y = this.calculateNumItems(), O = y.numToleratedItems, L = this.getContentPosition(), _ = this.itemSize, j = function() {
          var z = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 0, Z = arguments.length > 1 ? arguments[1] : void 0;
          return z <= Z ? 0 : z;
        }, F = function(z, Z, W) {
          return z * Z + W;
        }, q = function() {
          var z = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 0, Z = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0;
          return o.scrollTo({
            left: z,
            top: Z,
            behavior: n
          });
        }, B = r ? {
          rows: 0,
          cols: 0
        } : 0, M = !1, H = !1;
        r ? (B = {
          rows: j(t[0], O[0]),
          cols: j(t[1], O[1])
        }, q(F(B.cols, _[1], L.left), F(B.rows, _[0], L.top)), H = this.lastScrollPos.top !== u || this.lastScrollPos.left !== g, M = B.rows !== l.rows || B.cols !== l.cols) : (B = j(t, O), i ? q(F(B, _, L.left), u) : q(g, F(B, _, L.top)), H = this.lastScrollPos !== (i ? g : u), M = B !== l), this.isRangeChanged = M, H && (this.first = B);
      }
    },
    scrollInView: function(t, o) {
      var n = this, r = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : "auto";
      if (o) {
        var i = this.isBoth(), a = this.isHorizontal(), l = i ? t.every(function(_) {
          return _ > -1;
        }) : t > -1;
        if (l) {
          var s = this.getRenderedRange(), d = s.first, u = s.viewport, c = function() {
            var j = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 0, F = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0;
            return n.scrollTo({
              left: j,
              top: F,
              behavior: r
            });
          }, g = o === "to-start", y = o === "to-end";
          if (g) {
            if (i)
              u.first.rows - d.rows > t[0] ? c(u.first.cols * this.itemSize[1], (u.first.rows - 1) * this.itemSize[0]) : u.first.cols - d.cols > t[1] && c((u.first.cols - 1) * this.itemSize[1], u.first.rows * this.itemSize[0]);
            else if (u.first - d > t) {
              var O = (u.first - 1) * this.itemSize;
              a ? c(O, 0) : c(0, O);
            }
          } else if (y) {
            if (i)
              u.last.rows - d.rows <= t[0] + 1 ? c(u.first.cols * this.itemSize[1], (u.first.rows + 1) * this.itemSize[0]) : u.last.cols - d.cols <= t[1] + 1 && c((u.first.cols + 1) * this.itemSize[1], u.first.rows * this.itemSize[0]);
            else if (u.last - d <= t + 1) {
              var L = (u.first + 1) * this.itemSize;
              a ? c(L, 0) : c(0, L);
            }
          }
        }
      } else
        this.scrollToIndex(t, r);
    },
    getRenderedRange: function() {
      var t = function(c, g) {
        return Math.floor(c / (g || c));
      }, o = this.first, n = 0;
      if (this.element) {
        var r = this.isBoth(), i = this.isHorizontal(), a = this.element, l = a.scrollTop, s = a.scrollLeft;
        if (r)
          o = {
            rows: t(l, this.itemSize[0]),
            cols: t(s, this.itemSize[1])
          }, n = {
            rows: o.rows + this.numItemsInViewport.rows,
            cols: o.cols + this.numItemsInViewport.cols
          };
        else {
          var d = i ? s : l;
          o = t(d, this.itemSize), n = o + this.numItemsInViewport;
        }
      }
      return {
        first: this.first,
        last: this.last,
        viewport: {
          first: o,
          last: n
        }
      };
    },
    calculateNumItems: function() {
      var t = this.isBoth(), o = this.isHorizontal(), n = this.itemSize, r = this.getContentPosition(), i = this.element ? this.element.offsetWidth - r.left : 0, a = this.element ? this.element.offsetHeight - r.top : 0, l = function(g, y) {
        return Math.ceil(g / (y || g));
      }, s = function(g) {
        return Math.ceil(g / 2);
      }, d = t ? {
        rows: l(a, n[0]),
        cols: l(i, n[1])
      } : l(o ? i : a, n), u = this.d_numToleratedItems || (t ? [s(d.rows), s(d.cols)] : s(d));
      return {
        numItemsInViewport: d,
        numToleratedItems: u
      };
    },
    calculateOptions: function() {
      var t = this, o = this.isBoth(), n = this.first, r = this.calculateNumItems(), i = r.numItemsInViewport, a = r.numToleratedItems, l = function(u, c, g) {
        var y = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : !1;
        return t.getLast(u + c + (u < g ? 2 : 3) * g, y);
      }, s = o ? {
        rows: l(n.rows, i.rows, a[0]),
        cols: l(n.cols, i.cols, a[1], !0)
      } : l(n, i, a);
      this.last = s, this.numItemsInViewport = i, this.d_numToleratedItems = a, this.$emit("update:numToleratedItems", this.d_numToleratedItems), this.showLoader && (this.loaderArr = o ? Array.from({
        length: i.rows
      }).map(function() {
        return Array.from({
          length: i.cols
        });
      }) : Array.from({
        length: i
      })), this.lazy && Promise.resolve().then(function() {
        var d;
        t.lazyLoadState = {
          first: t.step ? o ? {
            rows: 0,
            cols: n.cols
          } : 0 : n,
          last: Math.min(t.step ? t.step : s, ((d = t.items) === null || d === void 0 ? void 0 : d.length) || 0)
        }, t.$emit("lazy-load", t.lazyLoadState);
      });
    },
    calculateAutoSize: function() {
      var t = this;
      this.autoSize && !this.d_loading && Promise.resolve().then(function() {
        if (t.content) {
          var o = t.isBoth(), n = t.isHorizontal(), r = t.isVertical();
          t.content.style.minHeight = t.content.style.minWidth = "auto", t.content.style.position = "relative", t.element.style.contain = "none";
          var i = [Yt(t.element), _o(t.element)], a = i[0], l = i[1];
          (o || n) && (t.element.style.width = a < t.defaultWidth ? a + "px" : t.scrollWidth || t.defaultWidth + "px"), (o || r) && (t.element.style.height = l < t.defaultHeight ? l + "px" : t.scrollHeight || t.defaultHeight + "px"), t.content.style.minHeight = t.content.style.minWidth = "", t.content.style.position = "", t.element.style.contain = "";
        }
      });
    },
    getLast: function() {
      var t, o, n = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 0, r = arguments.length > 1 ? arguments[1] : void 0;
      return this.items ? Math.min(r ? ((t = this.columns || this.items[0]) === null || t === void 0 ? void 0 : t.length) || 0 : ((o = this.items) === null || o === void 0 ? void 0 : o.length) || 0, n) : 0;
    },
    getContentPosition: function() {
      if (this.content) {
        var t = getComputedStyle(this.content), o = parseFloat(t.paddingLeft) + Math.max(parseFloat(t.left) || 0, 0), n = parseFloat(t.paddingRight) + Math.max(parseFloat(t.right) || 0, 0), r = parseFloat(t.paddingTop) + Math.max(parseFloat(t.top) || 0, 0), i = parseFloat(t.paddingBottom) + Math.max(parseFloat(t.bottom) || 0, 0);
        return {
          left: o,
          right: n,
          top: r,
          bottom: i,
          x: o + n,
          y: r + i
        };
      }
      return {
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        x: 0,
        y: 0
      };
    },
    setSize: function() {
      var t = this;
      if (this.element) {
        var o = this.isBoth(), n = this.isHorizontal(), r = this.element.parentElement, i = this.scrollWidth || "".concat(this.element.offsetWidth || r.offsetWidth, "px"), a = this.scrollHeight || "".concat(this.element.offsetHeight || r.offsetHeight, "px"), l = function(d, u) {
          return t.element.style[d] = u;
        };
        o || n ? (l("height", a), l("width", i)) : l("height", a);
      }
    },
    setSpacerSize: function() {
      var t = this, o = this.items;
      if (o) {
        var n = this.isBoth(), r = this.isHorizontal(), i = this.getContentPosition(), a = function(s, d, u) {
          var c = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : 0;
          return t.spacerStyle = Ln(Ln({}, t.spacerStyle), ec({}, "".concat(s), (d || []).length * u + c + "px"));
        };
        n ? (a("height", o, this.itemSize[0], i.y), a("width", this.columns || o[1], this.itemSize[1], i.x)) : r ? a("width", this.columns || o, this.itemSize, i.x) : a("height", o, this.itemSize, i.y);
      }
    },
    setContentPosition: function(t) {
      var o = this;
      if (this.content && !this.appendOnly) {
        var n = this.isBoth(), r = this.isHorizontal(), i = t ? t.first : this.first, a = function(u, c) {
          return u * c;
        }, l = function() {
          var u = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 0, c = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0;
          return o.contentStyle = Ln(Ln({}, o.contentStyle), {
            transform: "translate3d(".concat(u, "px, ").concat(c, "px, 0)")
          });
        };
        if (n)
          l(a(i.cols, this.itemSize[1]), a(i.rows, this.itemSize[0]));
        else {
          var s = a(i, this.itemSize);
          r ? l(s, 0) : l(0, s);
        }
      }
    },
    onScrollPositionChange: function(t) {
      var o = this, n = t.target, r = this.isBoth(), i = this.isHorizontal(), a = this.getContentPosition(), l = function(A, P) {
        return A ? A > P ? A - P : A : 0;
      }, s = function(A, P) {
        return Math.floor(A / (P || A));
      }, d = function(A, P, I, te, ce, ie) {
        return A <= ce ? ce : ie ? I - te - ce : P + ce - 1;
      }, u = function(A, P, I, te, ce, ie, re, me) {
        if (A <= ie) return 0;
        var Ue = Math.max(0, re ? A < P ? I : A - ie : A > P ? I : A - 2 * ie), Re = o.getLast(Ue, me);
        return Ue > Re ? Re - ce : Ue;
      }, c = function(A, P, I, te, ce, ie) {
        var re = P + te + 2 * ce;
        return A >= ce && (re += ce + 1), o.getLast(re, ie);
      }, g = l(n.scrollTop, a.top), y = l(n.scrollLeft, a.left), O = r ? {
        rows: 0,
        cols: 0
      } : 0, L = this.last, _ = !1, j = this.lastScrollPos;
      if (r) {
        var F = this.lastScrollPos.top <= g, q = this.lastScrollPos.left <= y;
        if (!this.appendOnly || this.appendOnly && (F || q)) {
          var B = {
            rows: s(g, this.itemSize[0]),
            cols: s(y, this.itemSize[1])
          }, M = {
            rows: d(B.rows, this.first.rows, this.last.rows, this.numItemsInViewport.rows, this.d_numToleratedItems[0], F),
            cols: d(B.cols, this.first.cols, this.last.cols, this.numItemsInViewport.cols, this.d_numToleratedItems[1], q)
          };
          O = {
            rows: u(B.rows, M.rows, this.first.rows, this.last.rows, this.numItemsInViewport.rows, this.d_numToleratedItems[0], F),
            cols: u(B.cols, M.cols, this.first.cols, this.last.cols, this.numItemsInViewport.cols, this.d_numToleratedItems[1], q, !0)
          }, L = {
            rows: c(B.rows, O.rows, this.last.rows, this.numItemsInViewport.rows, this.d_numToleratedItems[0]),
            cols: c(B.cols, O.cols, this.last.cols, this.numItemsInViewport.cols, this.d_numToleratedItems[1], !0)
          }, _ = O.rows !== this.first.rows || L.rows !== this.last.rows || O.cols !== this.first.cols || L.cols !== this.last.cols || this.isRangeChanged, j = {
            top: g,
            left: y
          };
        }
      } else {
        var H = i ? y : g, $ = this.lastScrollPos <= H;
        if (!this.appendOnly || this.appendOnly && $) {
          var z = s(H, this.itemSize), Z = d(z, this.first, this.last, this.numItemsInViewport, this.d_numToleratedItems, $);
          O = u(z, Z, this.first, this.last, this.numItemsInViewport, this.d_numToleratedItems, $), L = c(z, O, this.last, this.numItemsInViewport, this.d_numToleratedItems), _ = O !== this.first || L !== this.last || this.isRangeChanged, j = H;
        }
      }
      return {
        first: O,
        last: L,
        isRangeChanged: _,
        scrollPos: j
      };
    },
    onScrollChange: function(t) {
      var o = this.onScrollPositionChange(t), n = o.first, r = o.last, i = o.isRangeChanged, a = o.scrollPos;
      if (i) {
        var l = {
          first: n,
          last: r
        };
        if (this.setContentPosition(l), this.first = n, this.last = r, this.lastScrollPos = a, this.$emit("scroll-index-change", l), this.lazy && this.isPageChanged(n)) {
          var s, d, u = {
            first: this.step ? Math.min(this.getPageByFirst(n) * this.step, (((s = this.items) === null || s === void 0 ? void 0 : s.length) || 0) - this.step) : n,
            last: Math.min(this.step ? (this.getPageByFirst(n) + 1) * this.step : r, ((d = this.items) === null || d === void 0 ? void 0 : d.length) || 0)
          }, c = this.lazyLoadState.first !== u.first || this.lazyLoadState.last !== u.last;
          c && this.$emit("lazy-load", u), this.lazyLoadState = u;
        }
      }
    },
    onScroll: function(t) {
      var o = this;
      if (this.$emit("scroll", t), this.delay) {
        if (this.scrollTimeout && clearTimeout(this.scrollTimeout), this.isPageChanged()) {
          if (!this.d_loading && this.showLoader) {
            var n = this.onScrollPositionChange(t), r = n.isRangeChanged, i = r || (this.step ? this.isPageChanged() : !1);
            i && (this.d_loading = !0);
          }
          this.scrollTimeout = setTimeout(function() {
            o.onScrollChange(t), o.d_loading && o.showLoader && (!o.lazy || o.loading === void 0) && (o.d_loading = !1, o.page = o.getPageByFirst());
          }, this.delay);
        }
      } else
        this.onScrollChange(t);
    },
    onResize: function() {
      var t = this;
      this.resizeTimeout && clearTimeout(this.resizeTimeout), this.resizeTimeout = setTimeout(function() {
        if (ii(t.element)) {
          var o = t.isBoth(), n = t.isVertical(), r = t.isHorizontal(), i = [Yt(t.element), _o(t.element)], a = i[0], l = i[1], s = a !== t.defaultWidth, d = l !== t.defaultHeight, u = o ? s || d : r ? s : n ? d : !1;
          u && (t.d_numToleratedItems = t.numToleratedItems, t.defaultWidth = a, t.defaultHeight = l, t.defaultContentWidth = Yt(t.content), t.defaultContentHeight = _o(t.content), t.init());
        }
      }, this.resizeDelay);
    },
    bindResizeListener: function() {
      var t = this;
      this.resizeListener || (this.resizeListener = this.onResize.bind(this), window.addEventListener("resize", this.resizeListener), window.addEventListener("orientationchange", this.resizeListener), this.resizeObserver = new ResizeObserver(function() {
        t.onResize();
      }), this.resizeObserver.observe(this.element));
    },
    unbindResizeListener: function() {
      this.resizeListener && (window.removeEventListener("resize", this.resizeListener), window.removeEventListener("orientationchange", this.resizeListener), this.resizeListener = null), this.resizeObserver && (this.resizeObserver.disconnect(), this.resizeObserver = null);
    },
    getOptions: function(t) {
      var o = (this.items || []).length, n = this.isBoth() ? this.first.rows + t : this.first + t;
      return {
        index: n,
        count: o,
        first: n === 0,
        last: n === o - 1,
        even: n % 2 === 0,
        odd: n % 2 !== 0
      };
    },
    getLoaderOptions: function(t, o) {
      var n = this.loaderArr.length;
      return Ln({
        index: t,
        count: n,
        first: t === 0,
        last: t === n - 1,
        even: t % 2 === 0,
        odd: t % 2 !== 0
      }, o);
    },
    getPageByFirst: function(t) {
      return Math.floor(((t ?? this.first) + this.d_numToleratedItems * 4) / (this.step || 1));
    },
    isPageChanged: function(t) {
      return this.step && !this.lazy ? this.page !== this.getPageByFirst(t ?? this.first) : !0;
    },
    setContentEl: function(t) {
      this.content = t || this.content || Eo(this.element, '[data-pc-section="content"]');
    },
    elementRef: function(t) {
      this.element = t;
    },
    contentRef: function(t) {
      this.content = t;
    }
  },
  computed: {
    containerClass: function() {
      return ["p-virtualscroller", this.class, {
        "p-virtualscroller-inline": this.inline,
        "p-virtualscroller-both p-both-scroll": this.isBoth(),
        "p-virtualscroller-horizontal p-horizontal-scroll": this.isHorizontal()
      }];
    },
    contentClass: function() {
      return ["p-virtualscroller-content", {
        "p-virtualscroller-loading": this.d_loading
      }];
    },
    loaderClass: function() {
      return ["p-virtualscroller-loader", {
        "p-virtualscroller-loader-mask": !this.$slots.loader
      }];
    },
    loadedItems: function() {
      var t = this;
      return this.items && !this.d_loading ? this.isBoth() ? this.items.slice(this.appendOnly ? 0 : this.first.rows, this.last.rows).map(function(o) {
        return t.columns ? o : o.slice(t.appendOnly ? 0 : t.first.cols, t.last.cols);
      }) : this.isHorizontal() && this.columns ? this.items : this.items.slice(this.appendOnly ? 0 : this.first, this.last) : [];
    },
    loadedRows: function() {
      return this.d_loading ? this.loaderDisabled ? this.loaderArr : [] : this.loadedItems;
    },
    loadedColumns: function() {
      if (this.columns) {
        var t = this.isBoth(), o = this.isHorizontal();
        if (t || o)
          return this.d_loading && this.loaderDisabled ? t ? this.loaderArr[0] : this.loaderArr : this.columns.slice(t ? this.first.cols : this.first, t ? this.last.cols : this.last);
      }
      return this.columns;
    }
  },
  components: {
    SpinnerIcon: Ci
  }
}, l0 = ["tabindex"];
function s0(e, t, o, n, r, i) {
  var a = ht("SpinnerIcon");
  return e.disabled ? (w(), T(fe, {
    key: 1
  }, [ye(e.$slots, "default"), ye(e.$slots, "content", {
    items: e.items,
    rows: e.items,
    columns: i.loadedColumns
  })], 64)) : (w(), T("div", X({
    key: 0,
    ref: i.elementRef,
    class: i.containerClass,
    tabindex: e.tabindex,
    style: e.style,
    onScroll: t[0] || (t[0] = function() {
      return i.onScroll && i.onScroll.apply(i, arguments);
    })
  }, e.ptmi("root")), [ye(e.$slots, "content", {
    styleClass: i.contentClass,
    items: i.loadedItems,
    getItemOptions: i.getOptions,
    loading: r.d_loading,
    getLoaderOptions: i.getLoaderOptions,
    itemSize: e.itemSize,
    rows: i.loadedRows,
    columns: i.loadedColumns,
    contentRef: i.contentRef,
    spacerStyle: r.spacerStyle,
    contentStyle: r.contentStyle,
    vertical: i.isVertical(),
    horizontal: i.isHorizontal(),
    both: i.isBoth()
  }, function() {
    return [h("div", X({
      ref: i.contentRef,
      class: i.contentClass,
      style: r.contentStyle
    }, e.ptm("content")), [(w(!0), T(fe, null, mt(i.loadedItems, function(l, s) {
      return ye(e.$slots, "item", {
        key: s,
        item: l,
        options: i.getOptions(s)
      });
    }), 128))], 16)];
  }), e.showSpacer ? (w(), T("div", X({
    key: 0,
    class: "p-virtualscroller-spacer",
    style: r.spacerStyle
  }, e.ptm("spacer")), null, 16)) : G("", !0), !e.loaderDisabled && e.showLoader && r.d_loading ? (w(), T("div", X({
    key: 1,
    class: i.loaderClass
  }, e.ptm("loader")), [e.$slots && e.$slots.loader ? (w(!0), T(fe, {
    key: 0
  }, mt(r.loaderArr, function(l, s) {
    return ye(e.$slots, "loader", {
      key: s,
      options: i.getLoaderOptions(s, i.isBoth() && {
        numCols: e.d_numItemsInViewport.cols
      })
    });
  }), 128)) : G("", !0), ye(e.$slots, "loadingicon", {}, function() {
    return [Q(a, X({
      spin: "",
      class: "p-virtualscroller-loading-icon"
    }, e.ptm("loadingIcon")), null, 16)];
  })], 16)) : G("", !0)], 16, l0));
}
tc.render = s0;
var d0 = `
    .p-select {
        display: inline-flex;
        cursor: pointer;
        position: relative;
        user-select: none;
        background: dt('select.background');
        border: 1px solid dt('select.border.color');
        transition:
            background dt('select.transition.duration'),
            color dt('select.transition.duration'),
            border-color dt('select.transition.duration'),
            outline-color dt('select.transition.duration'),
            box-shadow dt('select.transition.duration');
        border-radius: dt('select.border.radius');
        outline-color: transparent;
        box-shadow: dt('select.shadow');
    }

    .p-select:not(.p-disabled):hover {
        border-color: dt('select.hover.border.color');
    }

    .p-select:not(.p-disabled).p-focus {
        border-color: dt('select.focus.border.color');
        box-shadow: dt('select.focus.ring.shadow');
        outline: dt('select.focus.ring.width') dt('select.focus.ring.style') dt('select.focus.ring.color');
        outline-offset: dt('select.focus.ring.offset');
    }

    .p-select.p-variant-filled {
        background: dt('select.filled.background');
    }

    .p-select.p-variant-filled:not(.p-disabled):hover {
        background: dt('select.filled.hover.background');
    }

    .p-select.p-variant-filled:not(.p-disabled).p-focus {
        background: dt('select.filled.focus.background');
    }

    .p-select.p-invalid {
        border-color: dt('select.invalid.border.color');
    }

    .p-select.p-disabled {
        opacity: 1;
        background: dt('select.disabled.background');
    }

    .p-select-clear-icon {
        align-self: center;
        color: dt('select.clear.icon.color');
        inset-inline-end: dt('select.dropdown.width');
    }

    .p-select-dropdown {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        background: transparent;
        color: dt('select.dropdown.color');
        width: dt('select.dropdown.width');
        border-start-end-radius: dt('select.border.radius');
        border-end-end-radius: dt('select.border.radius');
    }

    .p-select-label {
        display: block;
        white-space: nowrap;
        overflow: hidden;
        flex: 1 1 auto;
        width: 1%;
        padding: dt('select.padding.y') dt('select.padding.x');
        text-overflow: ellipsis;
        cursor: pointer;
        color: dt('select.color');
        background: transparent;
        border: 0 none;
        outline: 0 none;
        font-size: 1rem;
    }

    .p-select-label.p-placeholder {
        color: dt('select.placeholder.color');
    }

    .p-select.p-invalid .p-select-label.p-placeholder {
        color: dt('select.invalid.placeholder.color');
    }

    .p-select.p-disabled .p-select-label {
        color: dt('select.disabled.color');
    }

    .p-select-label-empty {
        overflow: hidden;
        opacity: 0;
    }

    input.p-select-label {
        cursor: default;
    }

    .p-select-overlay {
        position: absolute;
        top: 0;
        left: 0;
        background: dt('select.overlay.background');
        color: dt('select.overlay.color');
        border: 1px solid dt('select.overlay.border.color');
        border-radius: dt('select.overlay.border.radius');
        box-shadow: dt('select.overlay.shadow');
        min-width: 100%;
        transform-origin: inherit;
        will-change: transform;
    }

    .p-select-header {
        padding: dt('select.list.header.padding');
    }

    .p-select-filter {
        width: 100%;
    }

    .p-select-list-container {
        overflow: auto;
    }

    .p-select-option-group {
        cursor: auto;
        margin: 0;
        padding: dt('select.option.group.padding');
        background: dt('select.option.group.background');
        color: dt('select.option.group.color');
        font-weight: dt('select.option.group.font.weight');
    }

    .p-select-list {
        margin: 0;
        padding: 0;
        list-style-type: none;
        padding: dt('select.list.padding');
        gap: dt('select.list.gap');
        display: flex;
        flex-direction: column;
    }

    .p-select-option {
        cursor: pointer;
        font-weight: normal;
        white-space: nowrap;
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        padding: dt('select.option.padding');
        border: 0 none;
        color: dt('select.option.color');
        background: transparent;
        transition:
            background dt('select.transition.duration'),
            color dt('select.transition.duration'),
            border-color dt('select.transition.duration'),
            box-shadow dt('select.transition.duration'),
            outline-color dt('select.transition.duration');
        border-radius: dt('select.option.border.radius');
    }

    .p-select-option:not(.p-select-option-selected):not(.p-disabled).p-focus {
        background: dt('select.option.focus.background');
        color: dt('select.option.focus.color');
    }

    .p-select-option:not(.p-select-option-selected):not(.p-disabled):hover {
        background: dt('select.option.focus.background');
        color: dt('select.option.focus.color');
    }

    .p-select-option.p-select-option-selected {
        background: dt('select.option.selected.background');
        color: dt('select.option.selected.color');
    }

    .p-select-option.p-select-option-selected.p-focus {
        background: dt('select.option.selected.focus.background');
        color: dt('select.option.selected.focus.color');
    }

    .p-select-option-blank-icon {
        flex-shrink: 0;
    }

    .p-select-option-check-icon {
        position: relative;
        flex-shrink: 0;
        margin-inline-start: dt('select.checkmark.gutter.start');
        margin-inline-end: dt('select.checkmark.gutter.end');
        color: dt('select.checkmark.color');
    }

    .p-select-empty-message {
        padding: dt('select.empty.message.padding');
    }

    .p-select-fluid {
        display: flex;
        width: 100%;
    }

    .p-select-sm .p-select-label {
        font-size: dt('select.sm.font.size');
        padding-block: dt('select.sm.padding.y');
        padding-inline: dt('select.sm.padding.x');
    }

    .p-select-sm .p-select-dropdown .p-icon {
        font-size: dt('select.sm.font.size');
        width: dt('select.sm.font.size');
        height: dt('select.sm.font.size');
    }

    .p-select-lg .p-select-label {
        font-size: dt('select.lg.font.size');
        padding-block: dt('select.lg.padding.y');
        padding-inline: dt('select.lg.padding.x');
    }

    .p-select-lg .p-select-dropdown .p-icon {
        font-size: dt('select.lg.font.size');
        width: dt('select.lg.font.size');
        height: dt('select.lg.font.size');
    }

    .p-floatlabel-in .p-select-filter {
        padding-block-start: dt('select.padding.y');
        padding-block-end: dt('select.padding.y');
    }
`, u0 = {
  root: function(t) {
    var o = t.instance, n = t.props, r = t.state;
    return ["p-select p-component p-inputwrapper", {
      "p-disabled": n.disabled,
      "p-invalid": o.$invalid,
      "p-variant-filled": o.$variant === "filled",
      "p-focus": r.focused,
      "p-inputwrapper-filled": o.$filled,
      "p-inputwrapper-focus": r.focused || r.overlayVisible,
      "p-select-open": r.overlayVisible,
      "p-select-fluid": o.$fluid,
      "p-select-sm p-inputfield-sm": n.size === "small",
      "p-select-lg p-inputfield-lg": n.size === "large"
    }];
  },
  label: function(t) {
    var o, n = t.instance, r = t.props;
    return ["p-select-label", {
      "p-placeholder": !r.editable && n.label === r.placeholder,
      "p-select-label-empty": !r.editable && !n.$slots.value && (n.label === "p-emptylabel" || ((o = n.label) === null || o === void 0 ? void 0 : o.length) === 0)
    }];
  },
  clearIcon: "p-select-clear-icon",
  dropdown: "p-select-dropdown",
  loadingicon: "p-select-loading-icon",
  dropdownIcon: "p-select-dropdown-icon",
  overlay: "p-select-overlay p-component",
  header: "p-select-header",
  pcFilter: "p-select-filter",
  listContainer: "p-select-list-container",
  list: "p-select-list",
  optionGroup: "p-select-option-group",
  optionGroupLabel: "p-select-option-group-label",
  option: function(t) {
    var o = t.instance, n = t.props, r = t.state, i = t.option, a = t.focusedOption;
    return ["p-select-option", {
      "p-select-option-selected": o.isSelected(i) && n.highlightOnSelect,
      "p-focus": r.focusedOptionIndex === a,
      "p-disabled": o.isOptionDisabled(i)
    }];
  },
  optionLabel: "p-select-option-label",
  optionCheckIcon: "p-select-option-check-icon",
  optionBlankIcon: "p-select-option-blank-icon",
  emptyMessage: "p-select-empty-message"
}, c0 = Se.extend({
  name: "select",
  style: d0,
  classes: u0
}), f0 = {
  name: "BaseSelect",
  extends: Qu,
  props: {
    options: Array,
    optionLabel: [String, Function],
    optionValue: [String, Function],
    optionDisabled: [String, Function],
    optionGroupLabel: [String, Function],
    optionGroupChildren: [String, Function],
    scrollHeight: {
      type: String,
      default: "14rem"
    },
    filter: Boolean,
    filterPlaceholder: String,
    filterLocale: String,
    filterMatchMode: {
      type: String,
      default: "contains"
    },
    filterFields: {
      type: Array,
      default: null
    },
    editable: Boolean,
    placeholder: {
      type: String,
      default: null
    },
    dataKey: null,
    showClear: {
      type: Boolean,
      default: !1
    },
    inputId: {
      type: String,
      default: null
    },
    inputClass: {
      type: [String, Object],
      default: null
    },
    inputStyle: {
      type: Object,
      default: null
    },
    labelId: {
      type: String,
      default: null
    },
    labelClass: {
      type: [String, Object],
      default: null
    },
    labelStyle: {
      type: Object,
      default: null
    },
    panelClass: {
      type: [String, Object],
      default: null
    },
    overlayStyle: {
      type: Object,
      default: null
    },
    overlayClass: {
      type: [String, Object],
      default: null
    },
    panelStyle: {
      type: Object,
      default: null
    },
    appendTo: {
      type: [String, Object],
      default: "body"
    },
    loading: {
      type: Boolean,
      default: !1
    },
    clearIcon: {
      type: String,
      default: void 0
    },
    dropdownIcon: {
      type: String,
      default: void 0
    },
    filterIcon: {
      type: String,
      default: void 0
    },
    loadingIcon: {
      type: String,
      default: void 0
    },
    resetFilterOnHide: {
      type: Boolean,
      default: !1
    },
    resetFilterOnClear: {
      type: Boolean,
      default: !1
    },
    virtualScrollerOptions: {
      type: Object,
      default: null
    },
    autoOptionFocus: {
      type: Boolean,
      default: !1
    },
    autoFilterFocus: {
      type: Boolean,
      default: !1
    },
    selectOnFocus: {
      type: Boolean,
      default: !1
    },
    focusOnHover: {
      type: Boolean,
      default: !0
    },
    highlightOnSelect: {
      type: Boolean,
      default: !0
    },
    checkmark: {
      type: Boolean,
      default: !1
    },
    filterMessage: {
      type: String,
      default: null
    },
    selectionMessage: {
      type: String,
      default: null
    },
    emptySelectionMessage: {
      type: String,
      default: null
    },
    emptyFilterMessage: {
      type: String,
      default: null
    },
    emptyMessage: {
      type: String,
      default: null
    },
    tabindex: {
      type: Number,
      default: 0
    },
    ariaLabel: {
      type: String,
      default: null
    },
    ariaLabelledby: {
      type: String,
      default: null
    }
  },
  style: c0,
  provide: function() {
    return {
      $pcSelect: this,
      $parentInstance: this
    };
  }
};
function xr(e) {
  "@babel/helpers - typeof";
  return xr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, xr(e);
}
function p0(e) {
  return b0(e) || m0(e) || g0(e) || h0();
}
function h0() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function g0(e, t) {
  if (e) {
    if (typeof e == "string") return xa(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? xa(e, t) : void 0;
  }
}
function m0(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function b0(e) {
  if (Array.isArray(e)) return xa(e);
}
function xa(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function Ys(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Zs(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ys(Object(o), !0).forEach(function(n) {
      Ko(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : Ys(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function Ko(e, t, o) {
  return (t = v0(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function v0(e) {
  var t = y0(e, "string");
  return xr(t) == "symbol" ? t : t + "";
}
function y0(e, t) {
  if (xr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (xr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Zn = {
  name: "Select",
  extends: f0,
  inheritAttrs: !1,
  emits: ["change", "focus", "blur", "before-show", "before-hide", "show", "hide", "filter"],
  outsideClickListener: null,
  scrollHandler: null,
  resizeListener: null,
  labelClickListener: null,
  matchMediaOrientationListener: null,
  overlay: null,
  list: null,
  virtualScroller: null,
  searchTimeout: null,
  searchValue: null,
  isModelValueChanged: !1,
  data: function() {
    return {
      clicked: !1,
      focused: !1,
      focusedOptionIndex: -1,
      filterValue: null,
      overlayVisible: !1,
      queryOrientation: null
    };
  },
  watch: {
    modelValue: function() {
      this.isModelValueChanged = !0;
    },
    options: function() {
      this.autoUpdateModel();
    }
  },
  mounted: function() {
    this.autoUpdateModel(), this.bindLabelClickListener(), this.bindMatchMediaOrientationListener();
  },
  updated: function() {
    this.overlayVisible && this.isModelValueChanged && this.scrollInView(this.findSelectedOptionIndex()), this.isModelValueChanged = !1;
  },
  beforeUnmount: function() {
    this.unbindOutsideClickListener(), this.unbindResizeListener(), this.unbindLabelClickListener(), this.unbindMatchMediaOrientationListener(), this.scrollHandler && (this.scrollHandler.destroy(), this.scrollHandler = null), this.overlay && (mo.clear(this.overlay), this.overlay = null);
  },
  methods: {
    getOptionIndex: function(t, o) {
      return this.virtualScrollerDisabled ? t : o && o(t).index;
    },
    getOptionLabel: function(t) {
      return this.optionLabel ? fo(t, this.optionLabel) : t;
    },
    getOptionValue: function(t) {
      return this.optionValue ? fo(t, this.optionValue) : t;
    },
    getOptionRenderKey: function(t, o) {
      return (this.dataKey ? fo(t, this.dataKey) : this.getOptionLabel(t)) + "_" + o;
    },
    getPTItemOptions: function(t, o, n, r) {
      return this.ptm(r, {
        context: {
          option: t,
          index: n,
          selected: this.isSelected(t),
          focused: this.focusedOptionIndex === this.getOptionIndex(n, o),
          disabled: this.isOptionDisabled(t)
        }
      });
    },
    isOptionDisabled: function(t) {
      return this.optionDisabled ? fo(t, this.optionDisabled) : !1;
    },
    isOptionGroup: function(t) {
      return this.optionGroupLabel && t.optionGroup && t.group;
    },
    getOptionGroupLabel: function(t) {
      return fo(t, this.optionGroupLabel);
    },
    getOptionGroupChildren: function(t) {
      return fo(t, this.optionGroupChildren);
    },
    getAriaPosInset: function(t) {
      var o = this;
      return (this.optionGroupLabel ? t - this.visibleOptions.slice(0, t).filter(function(n) {
        return o.isOptionGroup(n);
      }).length : t) + 1;
    },
    show: function(t) {
      this.$emit("before-show"), this.overlayVisible = !0, this.focusedOptionIndex = this.focusedOptionIndex !== -1 ? this.focusedOptionIndex : this.autoOptionFocus ? this.findFirstFocusedOptionIndex() : this.editable ? -1 : this.findSelectedOptionIndex(), t && nt(this.$refs.focusInput);
    },
    hide: function(t) {
      var o = this, n = function() {
        o.$emit("before-hide"), o.overlayVisible = !1, o.clicked = !1, o.focusedOptionIndex = -1, o.searchValue = "", o.resetFilterOnHide && (o.filterValue = null), t && nt(o.$refs.focusInput);
      };
      setTimeout(function() {
        n();
      }, 0);
    },
    onFocus: function(t) {
      this.disabled || (this.focused = !0, this.overlayVisible && (this.focusedOptionIndex = this.focusedOptionIndex !== -1 ? this.focusedOptionIndex : this.autoOptionFocus ? this.findFirstFocusedOptionIndex() : this.editable ? -1 : this.findSelectedOptionIndex(), this.scrollInView(this.focusedOptionIndex)), this.$emit("focus", t));
    },
    onBlur: function(t) {
      var o = this;
      setTimeout(function() {
        var n, r;
        o.focused = !1, o.focusedOptionIndex = -1, o.searchValue = "", o.$emit("blur", t), (n = (r = o.formField).onBlur) === null || n === void 0 || n.call(r, t);
      }, 100);
    },
    onKeyDown: function(t) {
      var o = this;
      if (this.disabled) {
        t.preventDefault();
        return;
      }
      if (Th())
        switch (t.code) {
          case "Backspace":
            this.onBackspaceKey(t, this.editable);
            break;
          case "Enter":
          case "NumpadDecimal":
            this.onEnterKey(t);
            break;
          default:
            t.preventDefault();
            return;
        }
      var n = t.metaKey || t.ctrlKey;
      switch (t.code) {
        case "ArrowDown":
          this.onArrowDownKey(t);
          break;
        case "ArrowUp":
          this.onArrowUpKey(t, this.editable);
          break;
        case "ArrowLeft":
        case "ArrowRight":
          this.onArrowLeftKey(t, this.editable);
          break;
        case "Home":
          this.onHomeKey(t, this.editable);
          break;
        case "End":
          this.onEndKey(t, this.editable);
          break;
        case "PageDown":
          this.onPageDownKey(t);
          break;
        case "PageUp":
          this.onPageUpKey(t);
          break;
        case "Space":
          this.onSpaceKey(t, this.editable);
          break;
        case "Enter":
        case "NumpadEnter":
          this.onEnterKey(t);
          break;
        case "Escape":
          this.onEscapeKey(t);
          break;
        case "Tab":
          this.onTabKey(t);
          break;
        case "Backspace":
          this.onBackspaceKey(t, this.editable);
          break;
        case "ShiftLeft":
        case "ShiftRight":
          break;
        default:
          !n && mh(t.key) && (!this.overlayVisible && this.show(), !this.editable && this.searchOptions(t, t.key), this.filter && this.$nextTick(function() {
            o.$refs.filterInput && nt(o.$refs.filterInput.$el);
          }));
          break;
      }
      this.clicked = !1;
    },
    onEditableInput: function(t) {
      var o = t.target.value;
      this.searchValue = "";
      var n = this.searchOptions(t, o);
      !n && (this.focusedOptionIndex = -1), this.updateModel(t, o), !this.overlayVisible && _e(o) && this.show();
    },
    onContainerClick: function(t) {
      this.disabled || this.loading || t.target.tagName === "INPUT" || t.target.getAttribute("data-pc-section") === "clearicon" || t.target.closest('[data-pc-section="clearicon"]') || ((!this.overlay || !this.overlay.contains(t.target)) && (this.overlayVisible ? this.hide(!0) : this.show(!0)), this.clicked = !0);
    },
    onClearClick: function(t) {
      this.updateModel(t, null), this.resetFilterOnClear && (this.filterValue = null);
    },
    onFirstHiddenFocus: function(t) {
      var o = t.relatedTarget === this.$refs.focusInput ? dn(this.overlay, ':not([data-p-hidden-focusable="true"])') : this.$refs.focusInput;
      nt(o);
    },
    onLastHiddenFocus: function(t) {
      var o = t.relatedTarget === this.$refs.focusInput ? Iu(this.overlay, ':not([data-p-hidden-focusable="true"])') : this.$refs.focusInput;
      nt(o);
    },
    onOptionSelect: function(t, o) {
      var n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : !0;
      if (this.overlayVisible) {
        var r = this.getOptionValue(o);
        this.updateModel(t, r), n && this.hide(!0);
      }
    },
    onOptionMouseMove: function(t, o) {
      this.focusOnHover && this.changeFocusedOptionIndex(t, o);
    },
    onFilterChange: function(t) {
      var o = t.target.value;
      this.filterValue = o, this.focusedOptionIndex = -1, this.$emit("filter", {
        originalEvent: t,
        value: o
      }), !this.virtualScrollerDisabled && this.virtualScroller.scrollToIndex(0);
    },
    onFilterKeyDown: function(t) {
      if (!t.isComposing)
        switch (t.code) {
          case "ArrowDown":
            this.onArrowDownKey(t);
            break;
          case "ArrowUp":
            this.onArrowUpKey(t, !0);
            break;
          case "ArrowLeft":
          case "ArrowRight":
            this.onArrowLeftKey(t, !0);
            break;
          case "Home":
            this.onHomeKey(t, !0);
            break;
          case "End":
            this.onEndKey(t, !0);
            break;
          case "Enter":
          case "NumpadEnter":
            this.onEnterKey(t);
            break;
          case "Escape":
            this.onEscapeKey(t);
            break;
          case "Tab":
            this.onTabKey(t);
            break;
        }
    },
    onFilterBlur: function() {
      this.focusedOptionIndex = -1;
    },
    onFilterUpdated: function() {
      this.overlayVisible && this.alignOverlay();
    },
    onOverlayClick: function(t) {
      Mn.emit("overlay-click", {
        originalEvent: t,
        target: this.$el
      });
    },
    onOverlayKeyDown: function(t) {
      switch (t.code) {
        case "Escape":
          this.onEscapeKey(t);
          break;
      }
    },
    onArrowDownKey: function(t) {
      if (!this.overlayVisible)
        this.show(), this.editable && this.changeFocusedOptionIndex(t, this.findSelectedOptionIndex());
      else {
        var o = this.focusedOptionIndex !== -1 ? this.findNextOptionIndex(this.focusedOptionIndex) : this.clicked ? this.findFirstOptionIndex() : this.findFirstFocusedOptionIndex();
        this.changeFocusedOptionIndex(t, o);
      }
      t.preventDefault();
    },
    onArrowUpKey: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1;
      if (t.altKey && !o)
        this.focusedOptionIndex !== -1 && this.onOptionSelect(t, this.visibleOptions[this.focusedOptionIndex]), this.overlayVisible && this.hide(), t.preventDefault();
      else {
        var n = this.focusedOptionIndex !== -1 ? this.findPrevOptionIndex(this.focusedOptionIndex) : this.clicked ? this.findLastOptionIndex() : this.findLastFocusedOptionIndex();
        this.changeFocusedOptionIndex(t, n), !this.overlayVisible && this.show(), t.preventDefault();
      }
    },
    onArrowLeftKey: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1;
      o && (this.focusedOptionIndex = -1);
    },
    onHomeKey: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1;
      if (o) {
        var n = t.currentTarget;
        t.shiftKey ? n.setSelectionRange(0, t.target.selectionStart) : (n.setSelectionRange(0, 0), this.focusedOptionIndex = -1);
      } else
        this.changeFocusedOptionIndex(t, this.findFirstOptionIndex()), !this.overlayVisible && this.show();
      t.preventDefault();
    },
    onEndKey: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1;
      if (o) {
        var n = t.currentTarget;
        if (t.shiftKey)
          n.setSelectionRange(t.target.selectionStart, n.value.length);
        else {
          var r = n.value.length;
          n.setSelectionRange(r, r), this.focusedOptionIndex = -1;
        }
      } else
        this.changeFocusedOptionIndex(t, this.findLastOptionIndex()), !this.overlayVisible && this.show();
      t.preventDefault();
    },
    onPageUpKey: function(t) {
      this.scrollInView(0), t.preventDefault();
    },
    onPageDownKey: function(t) {
      this.scrollInView(this.visibleOptions.length - 1), t.preventDefault();
    },
    onEnterKey: function(t) {
      this.overlayVisible ? (this.focusedOptionIndex !== -1 && this.onOptionSelect(t, this.visibleOptions[this.focusedOptionIndex]), this.hide(!0)) : (this.focusedOptionIndex = -1, this.onArrowDownKey(t)), t.preventDefault();
    },
    onSpaceKey: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1;
      !o && this.onEnterKey(t);
    },
    onEscapeKey: function(t) {
      this.overlayVisible && this.hide(!0), t.preventDefault(), t.stopPropagation();
    },
    onTabKey: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1;
      o || (this.overlayVisible && this.hasFocusableElements() ? (nt(this.$refs.firstHiddenFocusableElementOnOverlay), t.preventDefault()) : (this.focusedOptionIndex !== -1 && this.onOptionSelect(t, this.visibleOptions[this.focusedOptionIndex]), this.overlayVisible && this.hide(this.filter)));
    },
    onBackspaceKey: function(t) {
      var o = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !1;
      o && !this.overlayVisible && this.show();
    },
    onOverlayEnter: function(t) {
      var o = this;
      mo.set("overlay", t, this.$primevue.config.zIndex.overlay), tl(t, {
        position: "absolute",
        top: "0"
      }), this.alignOverlay(), this.scrollInView(), this.$attrSelector && t.setAttribute(this.$attrSelector, ""), setTimeout(function() {
        o.autoFilterFocus && o.filter && nt(o.$refs.filterInput.$el), o.autoUpdateModel();
      }, 1);
    },
    onOverlayAfterEnter: function() {
      this.bindOutsideClickListener(), this.bindScrollListener(), this.bindResizeListener(), this.$emit("show");
    },
    onOverlayLeave: function(t) {
      var o = this;
      t.style.pointerEvents = "none", this.unbindOutsideClickListener(), this.unbindScrollListener(), this.unbindResizeListener(), this.autoFilterFocus && this.filter && !this.editable && this.$nextTick(function() {
        o.$refs.filterInput && nt(o.$refs.filterInput.$el);
      }), this.$emit("hide"), this.overlay = null;
    },
    onOverlayAfterLeave: function(t) {
      mo.clear(t);
    },
    alignOverlay: function() {
      this.appendTo === "self" ? Sh(this.overlay, this.$el) : this.overlay && (this.overlay.style.minWidth = wi(this.$el) + "px", _u(this.overlay, this.$el));
    },
    bindOutsideClickListener: function() {
      var t = this;
      this.outsideClickListener || (this.outsideClickListener = function(o) {
        var n = o.composedPath();
        t.overlayVisible && t.overlay && !n.includes(t.$el) && !n.includes(t.overlay) && t.hide();
      }, document.addEventListener("click", this.outsideClickListener, !0));
    },
    unbindOutsideClickListener: function() {
      this.outsideClickListener && (document.removeEventListener("click", this.outsideClickListener, !0), this.outsideClickListener = null);
    },
    bindScrollListener: function() {
      var t = this;
      this.scrollHandler || (this.scrollHandler = new Uu(this.$refs.container, function() {
        t.overlayVisible && t.hide();
      })), this.scrollHandler.bindScrollListener();
    },
    unbindScrollListener: function() {
      this.scrollHandler && this.scrollHandler.unbindScrollListener();
    },
    bindResizeListener: function() {
      var t = this;
      this.resizeListener || (this.resizeListener = function() {
        t.overlayVisible && !Pu() && t.hide();
      }, window.addEventListener("resize", this.resizeListener));
    },
    unbindResizeListener: function() {
      this.resizeListener && (window.removeEventListener("resize", this.resizeListener), this.resizeListener = null);
    },
    bindLabelClickListener: function() {
      var t = this;
      if (!this.editable && !this.labelClickListener) {
        var o = document.querySelector('label[for="'.concat(this.labelId, '"]'));
        o && ii(o) && (this.labelClickListener = function() {
          nt(t.$refs.focusInput);
        }, o.addEventListener("click", this.labelClickListener));
      }
    },
    unbindLabelClickListener: function() {
      if (this.labelClickListener) {
        var t = document.querySelector('label[for="'.concat(this.labelId, '"]'));
        t && ii(t) && t.removeEventListener("click", this.labelClickListener);
      }
    },
    bindMatchMediaOrientationListener: function() {
      var t = this;
      if (!this.matchMediaOrientationListener) {
        var o = matchMedia("(orientation: portrait)");
        this.queryOrientation = o, this.matchMediaOrientationListener = function() {
          t.alignOverlay();
        }, this.queryOrientation.addEventListener("change", this.matchMediaOrientationListener);
      }
    },
    unbindMatchMediaOrientationListener: function() {
      this.matchMediaOrientationListener && (this.queryOrientation.removeEventListener("change", this.matchMediaOrientationListener), this.queryOrientation = null, this.matchMediaOrientationListener = null);
    },
    hasFocusableElements: function() {
      return ol(this.overlay, ':not([data-p-hidden-focusable="true"])').length > 0;
    },
    isOptionExactMatched: function(t) {
      var o;
      return this.isValidOption(t) && typeof this.getOptionLabel(t) == "string" && ((o = this.getOptionLabel(t)) === null || o === void 0 ? void 0 : o.toLocaleLowerCase(this.filterLocale)) == this.searchValue.toLocaleLowerCase(this.filterLocale);
    },
    isOptionStartsWith: function(t) {
      var o;
      return this.isValidOption(t) && typeof this.getOptionLabel(t) == "string" && ((o = this.getOptionLabel(t)) === null || o === void 0 ? void 0 : o.toLocaleLowerCase(this.filterLocale).startsWith(this.searchValue.toLocaleLowerCase(this.filterLocale)));
    },
    isValidOption: function(t) {
      return _e(t) && !(this.isOptionDisabled(t) || this.isOptionGroup(t));
    },
    isValidSelectedOption: function(t) {
      return this.isValidOption(t) && this.isSelected(t);
    },
    isSelected: function(t) {
      return Za(this.d_value, this.getOptionValue(t), this.equalityKey);
    },
    findFirstOptionIndex: function() {
      var t = this;
      return this.visibleOptions.findIndex(function(o) {
        return t.isValidOption(o);
      });
    },
    findLastOptionIndex: function() {
      var t = this;
      return Cs(this.visibleOptions, function(o) {
        return t.isValidOption(o);
      });
    },
    findNextOptionIndex: function(t) {
      var o = this, n = t < this.visibleOptions.length - 1 ? this.visibleOptions.slice(t + 1).findIndex(function(r) {
        return o.isValidOption(r);
      }) : -1;
      return n > -1 ? n + t + 1 : t;
    },
    findPrevOptionIndex: function(t) {
      var o = this, n = t > 0 ? Cs(this.visibleOptions.slice(0, t), function(r) {
        return o.isValidOption(r);
      }) : -1;
      return n > -1 ? n : t;
    },
    findSelectedOptionIndex: function() {
      var t = this;
      return this.visibleOptions.findIndex(function(o) {
        return t.isValidSelectedOption(o);
      });
    },
    findFirstFocusedOptionIndex: function() {
      var t = this.findSelectedOptionIndex();
      return t < 0 ? this.findFirstOptionIndex() : t;
    },
    findLastFocusedOptionIndex: function() {
      var t = this.findSelectedOptionIndex();
      return t < 0 ? this.findLastOptionIndex() : t;
    },
    searchOptions: function(t, o) {
      var n = this;
      this.searchValue = (this.searchValue || "") + o;
      var r = -1, i = !1;
      return _e(this.searchValue) && (r = this.visibleOptions.findIndex(function(a) {
        return n.isOptionExactMatched(a);
      }), r === -1 && (r = this.visibleOptions.findIndex(function(a) {
        return n.isOptionStartsWith(a);
      })), r !== -1 && (i = !0), r === -1 && this.focusedOptionIndex === -1 && (r = this.findFirstFocusedOptionIndex()), r !== -1 && this.changeFocusedOptionIndex(t, r)), this.searchTimeout && clearTimeout(this.searchTimeout), this.searchTimeout = setTimeout(function() {
        n.searchValue = "", n.searchTimeout = null;
      }, 500), i;
    },
    changeFocusedOptionIndex: function(t, o) {
      this.focusedOptionIndex !== o && (this.focusedOptionIndex = o, this.scrollInView(), this.selectOnFocus && this.onOptionSelect(t, this.visibleOptions[o], !1));
    },
    scrollInView: function() {
      var t = this, o = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : -1;
      this.$nextTick(function() {
        var n = o !== -1 ? "".concat(t.$id, "_").concat(o) : t.focusedOptionId, r = Eo(t.list, 'li[id="'.concat(n, '"]'));
        r ? r.scrollIntoView && r.scrollIntoView({
          block: "nearest",
          inline: "nearest"
        }) : t.virtualScrollerDisabled || t.virtualScroller && t.virtualScroller.scrollToIndex(o !== -1 ? o : t.focusedOptionIndex);
      });
    },
    autoUpdateModel: function() {
      this.autoOptionFocus && (this.focusedOptionIndex = this.findFirstFocusedOptionIndex()), this.selectOnFocus && this.autoOptionFocus && !this.$filled && this.onOptionSelect(null, this.visibleOptions[this.focusedOptionIndex], !1);
    },
    updateModel: function(t, o) {
      this.writeValue(o, t), this.$emit("change", {
        originalEvent: t,
        value: o
      });
    },
    flatOptions: function(t) {
      var o = this;
      return (t || []).reduce(function(n, r, i) {
        n.push({
          optionGroup: r,
          group: !0,
          index: i
        });
        var a = o.getOptionGroupChildren(r);
        return a && a.forEach(function(l) {
          return n.push(l);
        }), n;
      }, []);
    },
    overlayRef: function(t) {
      this.overlay = t;
    },
    listRef: function(t, o) {
      this.list = t, o && o(t);
    },
    virtualScrollerRef: function(t) {
      this.virtualScroller = t;
    }
  },
  computed: {
    visibleOptions: function() {
      var t = this, o = this.optionGroupLabel ? this.flatOptions(this.options) : this.options || [];
      if (this.filterValue) {
        var n = Wh.filter(o, this.searchFields, this.filterValue, this.filterMatchMode, this.filterLocale);
        if (this.optionGroupLabel) {
          var r = this.options || [], i = [];
          return r.forEach(function(a) {
            var l = t.getOptionGroupChildren(a), s = l.filter(function(d) {
              return n.includes(d);
            });
            s.length > 0 && i.push(Zs(Zs({}, a), {}, Ko({}, typeof t.optionGroupChildren == "string" ? t.optionGroupChildren : "items", p0(s))));
          }), this.flatOptions(i);
        }
        return n;
      }
      return o;
    },
    // @deprecated use $filled instead
    hasSelectedOption: function() {
      return this.$filled;
    },
    label: function() {
      var t = this.findSelectedOptionIndex();
      return t !== -1 ? this.getOptionLabel(this.visibleOptions[t]) : this.placeholder || "p-emptylabel";
    },
    editableInputValue: function() {
      var t = this.findSelectedOptionIndex();
      return t !== -1 ? this.getOptionLabel(this.visibleOptions[t]) : this.d_value || "";
    },
    equalityKey: function() {
      return this.optionValue ? null : this.dataKey;
    },
    searchFields: function() {
      return this.filterFields || [this.optionLabel];
    },
    filterResultMessageText: function() {
      return _e(this.visibleOptions) ? this.filterMessageText.replaceAll("{0}", this.visibleOptions.length) : this.emptyFilterMessageText;
    },
    filterMessageText: function() {
      return this.filterMessage || this.$primevue.config.locale.searchMessage || "";
    },
    emptyFilterMessageText: function() {
      return this.emptyFilterMessage || this.$primevue.config.locale.emptySearchMessage || this.$primevue.config.locale.emptyFilterMessage || "";
    },
    emptyMessageText: function() {
      return this.emptyMessage || this.$primevue.config.locale.emptyMessage || "";
    },
    selectionMessageText: function() {
      return this.selectionMessage || this.$primevue.config.locale.selectionMessage || "";
    },
    emptySelectionMessageText: function() {
      return this.emptySelectionMessage || this.$primevue.config.locale.emptySelectionMessage || "";
    },
    selectedMessageText: function() {
      return this.$filled ? this.selectionMessageText.replaceAll("{0}", "1") : this.emptySelectionMessageText;
    },
    focusedOptionId: function() {
      return this.focusedOptionIndex !== -1 ? "".concat(this.$id, "_").concat(this.focusedOptionIndex) : null;
    },
    ariaSetSize: function() {
      var t = this;
      return this.visibleOptions.filter(function(o) {
        return !t.isOptionGroup(o);
      }).length;
    },
    isClearIconVisible: function() {
      return this.showClear && this.d_value != null && !this.disabled && !this.loading;
    },
    virtualScrollerDisabled: function() {
      return !this.virtualScrollerOptions;
    },
    containerDataP: function() {
      return bt(Ko({
        invalid: this.$invalid,
        disabled: this.disabled,
        focus: this.focused,
        fluid: this.$fluid,
        filled: this.$variant === "filled"
      }, this.size, this.size));
    },
    labelDataP: function() {
      return bt(Ko(Ko({
        placeholder: !this.editable && this.label === this.placeholder,
        clearable: this.showClear,
        disabled: this.disabled,
        editable: this.editable
      }, this.size, this.size), "empty", !this.editable && !this.$slots.value && (this.label === "p-emptylabel" || this.label.length === 0)));
    },
    dropdownIconDataP: function() {
      return bt(Ko({}, this.size, this.size));
    },
    overlayDataP: function() {
      return bt(Ko({}, "portal-" + this.appendTo, "portal-" + this.appendTo));
    }
  },
  directives: {
    ripple: $n
  },
  components: {
    InputText: en,
    VirtualScroller: tc,
    Portal: $i,
    InputIcon: Ju,
    IconField: Xu,
    TimesIcon: sl,
    ChevronDownIcon: Yu,
    SpinnerIcon: Ci,
    SearchIcon: Zu,
    CheckIcon: qu,
    BlankIcon: Gu
  }
}, k0 = ["id", "data-p"], w0 = ["name", "id", "value", "placeholder", "tabindex", "disabled", "aria-label", "aria-labelledby", "aria-expanded", "aria-controls", "aria-activedescendant", "aria-invalid", "data-p"], C0 = ["name", "id", "tabindex", "aria-label", "aria-labelledby", "aria-expanded", "aria-controls", "aria-activedescendant", "aria-invalid", "aria-disabled", "data-p"], $0 = ["data-p"], x0 = ["id"], S0 = ["id"], O0 = ["id", "aria-label", "aria-selected", "aria-disabled", "aria-setsize", "aria-posinset", "onMousedown", "onMousemove", "data-p-selected", "data-p-focused", "data-p-disabled"];
function _0(e, t, o, n, r, i) {
  var a = ht("SpinnerIcon"), l = ht("InputText"), s = ht("SearchIcon"), d = ht("InputIcon"), u = ht("IconField"), c = ht("CheckIcon"), g = ht("BlankIcon"), y = ht("VirtualScroller"), O = ht("Portal"), L = Cn("ripple");
  return w(), T("div", X({
    ref: "container",
    id: e.$id,
    class: e.cx("root"),
    onClick: t[12] || (t[12] = function() {
      return i.onContainerClick && i.onContainerClick.apply(i, arguments);
    }),
    "data-p": i.containerDataP
  }, e.ptmi("root")), [e.editable ? (w(), T("input", X({
    key: 0,
    ref: "focusInput",
    name: e.name,
    id: e.labelId || e.inputId,
    type: "text",
    class: [e.cx("label"), e.inputClass, e.labelClass],
    style: [e.inputStyle, e.labelStyle],
    value: i.editableInputValue,
    placeholder: e.placeholder,
    tabindex: e.disabled ? -1 : e.tabindex,
    disabled: e.disabled,
    autocomplete: "off",
    role: "combobox",
    "aria-label": e.ariaLabel,
    "aria-labelledby": e.ariaLabelledby,
    "aria-haspopup": "listbox",
    "aria-expanded": r.overlayVisible,
    "aria-controls": r.overlayVisible ? e.$id + "_list" : void 0,
    "aria-activedescendant": r.focused ? i.focusedOptionId : void 0,
    "aria-invalid": e.invalid || void 0,
    onFocus: t[0] || (t[0] = function() {
      return i.onFocus && i.onFocus.apply(i, arguments);
    }),
    onBlur: t[1] || (t[1] = function() {
      return i.onBlur && i.onBlur.apply(i, arguments);
    }),
    onKeydown: t[2] || (t[2] = function() {
      return i.onKeyDown && i.onKeyDown.apply(i, arguments);
    }),
    onInput: t[3] || (t[3] = function() {
      return i.onEditableInput && i.onEditableInput.apply(i, arguments);
    }),
    "data-p": i.labelDataP
  }, e.ptm("label")), null, 16, w0)) : (w(), T("span", X({
    key: 1,
    ref: "focusInput",
    name: e.name,
    id: e.labelId || e.inputId,
    class: [e.cx("label"), e.inputClass, e.labelClass],
    style: [e.inputStyle, e.labelStyle],
    tabindex: e.disabled ? -1 : e.tabindex,
    role: "combobox",
    "aria-label": e.ariaLabel || (i.label === "p-emptylabel" ? void 0 : i.label),
    "aria-labelledby": e.ariaLabelledby,
    "aria-haspopup": "listbox",
    "aria-expanded": r.overlayVisible,
    "aria-controls": e.$id + "_list",
    "aria-activedescendant": r.focused ? i.focusedOptionId : void 0,
    "aria-invalid": e.invalid || void 0,
    "aria-disabled": e.disabled,
    onFocus: t[4] || (t[4] = function() {
      return i.onFocus && i.onFocus.apply(i, arguments);
    }),
    onBlur: t[5] || (t[5] = function() {
      return i.onBlur && i.onBlur.apply(i, arguments);
    }),
    onKeydown: t[6] || (t[6] = function() {
      return i.onKeyDown && i.onKeyDown.apply(i, arguments);
    }),
    "data-p": i.labelDataP
  }, e.ptm("label")), [ye(e.$slots, "value", {
    value: e.d_value,
    placeholder: e.placeholder
  }, function() {
    var _;
    return [Ae(x(i.label === "p-emptylabel" ? " " : (_ = i.label) !== null && _ !== void 0 ? _ : "empty"), 1)];
  })], 16, C0)), i.isClearIconVisible ? ye(e.$slots, "clearicon", {
    key: 2,
    class: et(e.cx("clearIcon")),
    clearCallback: i.onClearClick
  }, function() {
    return [(w(), ve(yo(e.clearIcon ? "i" : "TimesIcon"), X({
      ref: "clearIcon",
      class: [e.cx("clearIcon"), e.clearIcon],
      onClick: i.onClearClick
    }, e.ptm("clearIcon"), {
      "data-pc-section": "clearicon"
    }), null, 16, ["class", "onClick"]))];
  }) : G("", !0), h("div", X({
    class: e.cx("dropdown")
  }, e.ptm("dropdown")), [e.loading ? ye(e.$slots, "loadingicon", {
    key: 0,
    class: et(e.cx("loadingIcon"))
  }, function() {
    return [e.loadingIcon ? (w(), T("span", X({
      key: 0,
      class: [e.cx("loadingIcon"), "pi-spin", e.loadingIcon],
      "aria-hidden": "true"
    }, e.ptm("loadingIcon")), null, 16)) : (w(), ve(a, X({
      key: 1,
      class: e.cx("loadingIcon"),
      spin: "",
      "aria-hidden": "true"
    }, e.ptm("loadingIcon")), null, 16, ["class"]))];
  }) : ye(e.$slots, "dropdownicon", {
    key: 1,
    class: et(e.cx("dropdownIcon"))
  }, function() {
    return [(w(), ve(yo(e.dropdownIcon ? "span" : "ChevronDownIcon"), X({
      class: [e.cx("dropdownIcon"), e.dropdownIcon],
      "aria-hidden": "true",
      "data-p": i.dropdownIconDataP
    }, e.ptm("dropdownIcon")), null, 16, ["class", "data-p"]))];
  })], 16), Q(O, {
    appendTo: e.appendTo
  }, {
    default: ue(function() {
      return [Q(Ya, X({
        name: "p-anchored-overlay",
        onEnter: i.onOverlayEnter,
        onAfterEnter: i.onOverlayAfterEnter,
        onLeave: i.onOverlayLeave,
        onAfterLeave: i.onOverlayAfterLeave
      }, e.ptm("transition")), {
        default: ue(function() {
          return [r.overlayVisible ? (w(), T("div", X({
            key: 0,
            ref: i.overlayRef,
            class: [e.cx("overlay"), e.panelClass, e.overlayClass],
            style: [e.panelStyle, e.overlayStyle],
            onClick: t[10] || (t[10] = function() {
              return i.onOverlayClick && i.onOverlayClick.apply(i, arguments);
            }),
            onKeydown: t[11] || (t[11] = function() {
              return i.onOverlayKeyDown && i.onOverlayKeyDown.apply(i, arguments);
            }),
            "data-p": i.overlayDataP
          }, e.ptm("overlay")), [h("span", X({
            ref: "firstHiddenFocusableElementOnOverlay",
            role: "presentation",
            "aria-hidden": "true",
            class: "p-hidden-accessible p-hidden-focusable",
            tabindex: 0,
            onFocus: t[7] || (t[7] = function() {
              return i.onFirstHiddenFocus && i.onFirstHiddenFocus.apply(i, arguments);
            })
          }, e.ptm("hiddenFirstFocusableEl"), {
            "data-p-hidden-accessible": !0,
            "data-p-hidden-focusable": !0
          }), null, 16), ye(e.$slots, "header", {
            value: e.d_value,
            options: i.visibleOptions
          }), e.filter ? (w(), T("div", X({
            key: 0,
            class: e.cx("header")
          }, e.ptm("header")), [Q(u, {
            unstyled: e.unstyled,
            pt: e.ptm("pcFilterContainer")
          }, {
            default: ue(function() {
              return [Q(l, {
                ref: "filterInput",
                type: "text",
                value: r.filterValue,
                onVnodeMounted: i.onFilterUpdated,
                onVnodeUpdated: i.onFilterUpdated,
                class: et(e.cx("pcFilter")),
                placeholder: e.filterPlaceholder,
                variant: e.variant,
                unstyled: e.unstyled,
                role: "searchbox",
                autocomplete: "off",
                "aria-owns": e.$id + "_list",
                "aria-activedescendant": i.focusedOptionId,
                onKeydown: i.onFilterKeyDown,
                onBlur: i.onFilterBlur,
                onInput: i.onFilterChange,
                pt: e.ptm("pcFilter"),
                formControl: {
                  novalidate: !0
                }
              }, null, 8, ["value", "onVnodeMounted", "onVnodeUpdated", "class", "placeholder", "variant", "unstyled", "aria-owns", "aria-activedescendant", "onKeydown", "onBlur", "onInput", "pt"]), Q(d, {
                unstyled: e.unstyled,
                pt: e.ptm("pcFilterIconContainer")
              }, {
                default: ue(function() {
                  return [ye(e.$slots, "filtericon", {}, function() {
                    return [e.filterIcon ? (w(), T("span", X({
                      key: 0,
                      class: e.filterIcon
                    }, e.ptm("filterIcon")), null, 16)) : (w(), ve(s, Ec(X({
                      key: 1
                    }, e.ptm("filterIcon"))), null, 16))];
                  })];
                }),
                _: 3
              }, 8, ["unstyled", "pt"])];
            }),
            _: 3
          }, 8, ["unstyled", "pt"]), h("span", X({
            role: "status",
            "aria-live": "polite",
            class: "p-hidden-accessible"
          }, e.ptm("hiddenFilterResult"), {
            "data-p-hidden-accessible": !0
          }), x(i.filterResultMessageText), 17)], 16)) : G("", !0), h("div", X({
            class: e.cx("listContainer"),
            style: {
              "max-height": i.virtualScrollerDisabled ? e.scrollHeight : ""
            }
          }, e.ptm("listContainer")), [Q(y, X({
            ref: i.virtualScrollerRef
          }, e.virtualScrollerOptions, {
            items: i.visibleOptions,
            style: {
              height: e.scrollHeight
            },
            tabindex: -1,
            disabled: i.virtualScrollerDisabled,
            pt: e.ptm("virtualScroller")
          }), Ff({
            content: ue(function(_) {
              var j = _.styleClass, F = _.contentRef, q = _.items, B = _.getItemOptions, M = _.contentStyle, H = _.itemSize;
              return [h("ul", X({
                ref: function(z) {
                  return i.listRef(z, F);
                },
                id: e.$id + "_list",
                class: [e.cx("list"), j],
                style: M,
                role: "listbox"
              }, e.ptm("list")), [(w(!0), T(fe, null, mt(q, function($, z) {
                return w(), T(fe, {
                  key: i.getOptionRenderKey($, i.getOptionIndex(z, B))
                }, [i.isOptionGroup($) ? (w(), T("li", X({
                  key: 0,
                  id: e.$id + "_" + i.getOptionIndex(z, B),
                  style: {
                    height: H ? H + "px" : void 0
                  },
                  class: e.cx("optionGroup"),
                  role: "option"
                }, {
                  ref_for: !0
                }, e.ptm("optionGroup")), [ye(e.$slots, "optiongroup", {
                  option: $.optionGroup,
                  index: i.getOptionIndex(z, B)
                }, function() {
                  return [h("span", X({
                    class: e.cx("optionGroupLabel")
                  }, {
                    ref_for: !0
                  }, e.ptm("optionGroupLabel")), x(i.getOptionGroupLabel($.optionGroup)), 17)];
                })], 16, S0)) : Xe((w(), T("li", X({
                  key: 1,
                  id: e.$id + "_" + i.getOptionIndex(z, B),
                  class: e.cx("option", {
                    option: $,
                    focusedOption: i.getOptionIndex(z, B)
                  }),
                  style: {
                    height: H ? H + "px" : void 0
                  },
                  role: "option",
                  "aria-label": i.getOptionLabel($),
                  "aria-selected": i.isSelected($),
                  "aria-disabled": i.isOptionDisabled($),
                  "aria-setsize": i.ariaSetSize,
                  "aria-posinset": i.getAriaPosInset(i.getOptionIndex(z, B)),
                  onMousedown: function(W) {
                    return i.onOptionSelect(W, $);
                  },
                  onMousemove: function(W) {
                    return i.onOptionMouseMove(W, i.getOptionIndex(z, B));
                  },
                  onClick: t[8] || (t[8] = Xt(function() {
                  }, ["stop"])),
                  "data-p-selected": !e.checkmark && i.isSelected($),
                  "data-p-focused": r.focusedOptionIndex === i.getOptionIndex(z, B),
                  "data-p-disabled": i.isOptionDisabled($)
                }, {
                  ref_for: !0
                }, i.getPTItemOptions($, B, z, "option")), [e.checkmark ? (w(), T(fe, {
                  key: 0
                }, [i.isSelected($) ? (w(), ve(c, X({
                  key: 0,
                  class: e.cx("optionCheckIcon")
                }, {
                  ref_for: !0
                }, e.ptm("optionCheckIcon")), null, 16, ["class"])) : (w(), ve(g, X({
                  key: 1,
                  class: e.cx("optionBlankIcon")
                }, {
                  ref_for: !0
                }, e.ptm("optionBlankIcon")), null, 16, ["class"]))], 64)) : G("", !0), ye(e.$slots, "option", {
                  option: $,
                  selected: i.isSelected($),
                  index: i.getOptionIndex(z, B)
                }, function() {
                  return [h("span", X({
                    class: e.cx("optionLabel")
                  }, {
                    ref_for: !0
                  }, e.ptm("optionLabel")), x(i.getOptionLabel($)), 17)];
                })], 16, O0)), [[L]])], 64);
              }), 128)), r.filterValue && (!q || q && q.length === 0) ? (w(), T("li", X({
                key: 0,
                class: e.cx("emptyMessage"),
                role: "option"
              }, e.ptm("emptyMessage"), {
                "data-p-hidden-accessible": !0
              }), [ye(e.$slots, "emptyfilter", {}, function() {
                return [Ae(x(i.emptyFilterMessageText), 1)];
              })], 16)) : !e.options || e.options && e.options.length === 0 ? (w(), T("li", X({
                key: 1,
                class: e.cx("emptyMessage"),
                role: "option"
              }, e.ptm("emptyMessage"), {
                "data-p-hidden-accessible": !0
              }), [ye(e.$slots, "empty", {}, function() {
                return [Ae(x(i.emptyMessageText), 1)];
              })], 16)) : G("", !0)], 16, x0)];
            }),
            _: 2
          }, [e.$slots.loader ? {
            name: "loader",
            fn: ue(function(_) {
              var j = _.options;
              return [ye(e.$slots, "loader", {
                options: j
              })];
            }),
            key: "0"
          } : void 0]), 1040, ["items", "style", "disabled", "pt"])], 16), ye(e.$slots, "footer", {
            value: e.d_value,
            options: i.visibleOptions
          }), !e.options || e.options && e.options.length === 0 ? (w(), T("span", X({
            key: 1,
            role: "status",
            "aria-live": "polite",
            class: "p-hidden-accessible"
          }, e.ptm("hiddenEmptyMessage"), {
            "data-p-hidden-accessible": !0
          }), x(i.emptyMessageText), 17)) : G("", !0), h("span", X({
            role: "status",
            "aria-live": "polite",
            class: "p-hidden-accessible"
          }, e.ptm("hiddenSelectedMessage"), {
            "data-p-hidden-accessible": !0
          }), x(i.selectedMessageText), 17), h("span", X({
            ref: "lastHiddenFocusableElementOnOverlay",
            role: "presentation",
            "aria-hidden": "true",
            class: "p-hidden-accessible p-hidden-focusable",
            tabindex: 0,
            onFocus: t[9] || (t[9] = function() {
              return i.onLastHiddenFocus && i.onLastHiddenFocus.apply(i, arguments);
            })
          }, e.ptm("hiddenLastFocusableEl"), {
            "data-p-hidden-accessible": !0,
            "data-p-hidden-focusable": !0
          }), null, 16)], 16, $0)) : G("", !0)];
        }),
        _: 3
      }, 16, ["onEnter", "onAfterEnter", "onLeave", "onAfterLeave"])];
    }),
    _: 3
  }, 8, ["appendTo"])], 16, k0);
}
Zn.render = _0;
var B0 = Se.extend({
  name: "focustrap-directive"
}), T0 = we.extend({
  style: B0
});
function Sr(e) {
  "@babel/helpers - typeof";
  return Sr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, Sr(e);
}
function Xs(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function Js(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Xs(Object(o), !0).forEach(function(n) {
      I0(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : Xs(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function I0(e, t, o) {
  return (t = L0(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function L0(e) {
  var t = P0(e, "string");
  return Sr(t) == "symbol" ? t : t + "";
}
function P0(e, t) {
  if (Sr(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (Sr(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var oc = T0.extend("focustrap", {
  mounted: function(t, o) {
    var n = o.value || {}, r = n.disabled;
    r || (this.createHiddenFocusableElements(t, o), this.bind(t, o), this.autoElementFocus(t, o)), t.setAttribute("data-pd-focustrap", !0), this.$el = t;
  },
  updated: function(t, o) {
    var n = o.value || {}, r = n.disabled;
    r && this.unbind(t);
  },
  unmounted: function(t) {
    this.unbind(t);
  },
  methods: {
    getComputedSelector: function(t) {
      return ':not(.p-hidden-focusable):not([data-p-hidden-focusable="true"])'.concat(t ?? "");
    },
    bind: function(t, o) {
      var n = this, r = o.value || {}, i = r.onFocusIn, a = r.onFocusOut;
      t.$_pfocustrap_mutationobserver = new MutationObserver(function(l) {
        l.forEach(function(s) {
          if (s.type === "childList" && !t.contains(document.activeElement)) {
            var d = function(c) {
              var g = $s(c) ? $s(c, n.getComputedSelector(t.$_pfocustrap_focusableselector)) ? c : dn(t, n.getComputedSelector(t.$_pfocustrap_focusableselector)) : dn(c);
              return _e(g) ? g : c.nextSibling && d(c.nextSibling);
            };
            nt(d(s.nextSibling));
          }
        });
      }), t.$_pfocustrap_mutationobserver.disconnect(), t.$_pfocustrap_mutationobserver.observe(t, {
        childList: !0
      }), t.$_pfocustrap_focusinlistener = function(l) {
        return i && i(l);
      }, t.$_pfocustrap_focusoutlistener = function(l) {
        return a && a(l);
      }, t.addEventListener("focusin", t.$_pfocustrap_focusinlistener), t.addEventListener("focusout", t.$_pfocustrap_focusoutlistener);
    },
    unbind: function(t) {
      t.$_pfocustrap_mutationobserver && t.$_pfocustrap_mutationobserver.disconnect(), t.$_pfocustrap_focusinlistener && t.removeEventListener("focusin", t.$_pfocustrap_focusinlistener) && (t.$_pfocustrap_focusinlistener = null), t.$_pfocustrap_focusoutlistener && t.removeEventListener("focusout", t.$_pfocustrap_focusoutlistener) && (t.$_pfocustrap_focusoutlistener = null);
    },
    autoFocus: function(t) {
      this.autoElementFocus(this.$el, {
        value: Js(Js({}, t), {}, {
          autoFocus: !0
        })
      });
    },
    autoElementFocus: function(t, o) {
      var n = o.value || {}, r = n.autoFocusSelector, i = r === void 0 ? "" : r, a = n.firstFocusableSelector, l = a === void 0 ? "" : a, s = n.autoFocus, d = s === void 0 ? !1 : s, u = dn(t, "[autofocus]".concat(this.getComputedSelector(i)));
      d && !u && (u = dn(t, this.getComputedSelector(l))), nt(u);
    },
    onFirstHiddenElementFocus: function(t) {
      var o, n = t.currentTarget, r = t.relatedTarget, i = r === n.$_pfocustrap_lasthiddenfocusableelement || !((o = this.$el) !== null && o !== void 0 && o.contains(r)) ? dn(n.parentElement, this.getComputedSelector(n.$_pfocustrap_focusableselector)) : n.$_pfocustrap_lasthiddenfocusableelement;
      nt(i);
    },
    onLastHiddenElementFocus: function(t) {
      var o, n = t.currentTarget, r = t.relatedTarget, i = r === n.$_pfocustrap_firsthiddenfocusableelement || !((o = this.$el) !== null && o !== void 0 && o.contains(r)) ? Iu(n.parentElement, this.getComputedSelector(n.$_pfocustrap_focusableselector)) : n.$_pfocustrap_firsthiddenfocusableelement;
      nt(i);
    },
    createHiddenFocusableElements: function(t, o) {
      var n = this, r = o.value || {}, i = r.tabIndex, a = i === void 0 ? 0 : i, l = r.firstFocusableSelector, s = l === void 0 ? "" : l, d = r.lastFocusableSelector, u = d === void 0 ? "" : d, c = function(L) {
        return Tu("span", {
          class: "p-hidden-accessible p-hidden-focusable",
          tabIndex: a,
          role: "presentation",
          "aria-hidden": !0,
          "data-p-hidden-accessible": !0,
          "data-p-hidden-focusable": !0,
          onFocus: L == null ? void 0 : L.bind(n)
        });
      }, g = c(this.onFirstHiddenElementFocus), y = c(this.onLastHiddenElementFocus);
      g.$_pfocustrap_lasthiddenfocusableelement = y, g.$_pfocustrap_focusableselector = s, g.setAttribute("data-pc-section", "firstfocusableelement"), y.$_pfocustrap_firsthiddenfocusableelement = g, y.$_pfocustrap_focusableselector = u, y.setAttribute("data-pc-section", "lastfocusableelement"), t.prepend(g), t.append(y);
    }
  }
}), A0 = `
    .p-popover {
        margin-block-start: dt('popover.gutter');
        background: dt('popover.background');
        color: dt('popover.color');
        border: 1px solid dt('popover.border.color');
        border-radius: dt('popover.border.radius');
        box-shadow: dt('popover.shadow');
        will-change: transform;
    }

    .p-popover-content {
        padding: dt('popover.content.padding');
    }

    .p-popover-flipped {
        margin-block-start: calc(dt('popover.gutter') * -1);
        margin-block-end: dt('popover.gutter');
    }

    .p-popover:after,
    .p-popover:before {
        bottom: 100%;
        left: calc(dt('popover.arrow.offset') + dt('popover.arrow.left'));
        content: ' ';
        height: 0;
        width: 0;
        position: absolute;
        pointer-events: none;
    }

    .p-popover:after {
        border-width: calc(dt('popover.gutter') - 2px);
        margin-left: calc(-1 * (dt('popover.gutter') - 2px));
        border-style: solid;
        border-color: transparent;
        border-bottom-color: dt('popover.background');
    }

    .p-popover:before {
        border-width: dt('popover.gutter');
        margin-left: calc(-1 * dt('popover.gutter'));
        border-style: solid;
        border-color: transparent;
        border-bottom-color: dt('popover.border.color');
    }

    .p-popover-flipped:after,
    .p-popover-flipped:before {
        bottom: auto;
        top: 100%;
    }

    .p-popover.p-popover-flipped:after {
        border-bottom-color: transparent;
        border-top-color: dt('popover.background');
    }

    .p-popover.p-popover-flipped:before {
        border-bottom-color: transparent;
        border-top-color: dt('popover.border.color');
    }
`, E0 = {
  root: "p-popover p-component",
  content: "p-popover-content"
}, z0 = Se.extend({
  name: "popover",
  style: A0,
  classes: E0
}), R0 = {
  name: "BasePopover",
  extends: $t,
  props: {
    dismissable: {
      type: Boolean,
      default: !0
    },
    appendTo: {
      type: [String, Object],
      default: "body"
    },
    baseZIndex: {
      type: Number,
      default: 0
    },
    autoZIndex: {
      type: Boolean,
      default: !0
    },
    breakpoints: {
      type: Object,
      default: null
    },
    closeOnEscape: {
      type: Boolean,
      default: !0
    }
  },
  style: z0,
  provide: function() {
    return {
      $pcPopover: this,
      $parentInstance: this
    };
  }
}, Kr = {
  name: "Popover",
  extends: R0,
  inheritAttrs: !1,
  emits: ["show", "hide"],
  data: function() {
    return {
      visible: !1
    };
  },
  watch: {
    dismissable: {
      immediate: !0,
      handler: function(t) {
        t ? this.bindOutsideClickListener() : this.unbindOutsideClickListener();
      }
    }
  },
  selfClick: !1,
  target: null,
  eventTarget: null,
  outsideClickListener: null,
  scrollHandler: null,
  resizeListener: null,
  container: null,
  styleElement: null,
  overlayEventListener: null,
  documentKeydownListener: null,
  contentResizeObserver: null,
  beforeUnmount: function() {
    this.dismissable && this.unbindOutsideClickListener(), this.scrollHandler && (this.scrollHandler.destroy(), this.scrollHandler = null), this.destroyStyle(), this.unbindResizeListener(), this.unbindContentResizeListener(), this.target = null, this.container && this.autoZIndex && mo.clear(this.container), this.overlayEventListener && (Mn.off("overlay-click", this.overlayEventListener), this.overlayEventListener = null), this.container = null;
  },
  mounted: function() {
    this.breakpoints && this.createStyle();
  },
  methods: {
    toggle: function(t, o) {
      this.visible ? this.hide() : this.show(t, o);
    },
    show: function(t, o) {
      this.visible = !0, this.eventTarget = t.currentTarget, this.target = o || t.currentTarget;
    },
    hide: function() {
      this.visible = !1;
    },
    onContentClick: function() {
      this.selfClick = !0;
    },
    onEnter: function(t) {
      var o = this;
      tl(t, {
        position: "absolute",
        top: "0"
      }), this.alignOverlay(), this.dismissable && this.bindOutsideClickListener(), this.bindScrollListener(), this.bindResizeListener(), this.autoZIndex && mo.set("overlay", t, this.baseZIndex || this.$primevue.config.zIndex.overlay), this.overlayEventListener = function(n) {
        o.container.contains(n.target) && (o.selfClick = !0);
      }, this.bindContentResizeListener(), this.focus(), Mn.on("overlay-click", this.overlayEventListener), this.$emit("show"), this.closeOnEscape && this.bindDocumentKeyDownListener();
    },
    onLeave: function() {
      this.unbindOutsideClickListener(), this.unbindScrollListener(), this.unbindResizeListener(), this.unbindDocumentKeyDownListener(), this.unbindContentResizeListener(), Mn.off("overlay-click", this.overlayEventListener), this.overlayEventListener = null, this.$emit("hide");
    },
    onAfterLeave: function(t) {
      this.autoZIndex && mo.clear(t);
    },
    alignOverlay: function() {
      _u(this.container, this.target, !1);
      var t = Yo(this.container), o = Yo(this.target), n = 0;
      t.left < o.left && (n = o.left - t.left), this.container.style.setProperty(al("popover.arrow.left").name, "".concat(n, "px")), t.top < o.top && (this.container.setAttribute("data-p-popover-flipped", "true"), !this.isUnstyled && sr(this.container, "p-popover-flipped"));
    },
    onContentKeydown: function(t) {
      t.code === "Escape" && this.closeOnEscape && (this.hide(), nt(this.target));
    },
    onButtonKeydown: function(t) {
      switch (t.code) {
        case "ArrowDown":
        case "ArrowUp":
        case "ArrowLeft":
        case "ArrowRight":
          t.preventDefault();
      }
    },
    focus: function() {
      var t = this.container.querySelector("[autofocus]");
      t && t.focus();
    },
    onKeyDown: function(t) {
      t.code === "Escape" && this.closeOnEscape && (this.visible = !1);
    },
    bindDocumentKeyDownListener: function() {
      this.documentKeydownListener || (this.documentKeydownListener = this.onKeyDown.bind(this), window.document.addEventListener("keydown", this.documentKeydownListener));
    },
    unbindDocumentKeyDownListener: function() {
      this.documentKeydownListener && (window.document.removeEventListener("keydown", this.documentKeydownListener), this.documentKeydownListener = null);
    },
    bindOutsideClickListener: function() {
      var t = this;
      !this.outsideClickListener && rl() && (this.outsideClickListener = function(o) {
        t.visible && !t.selfClick && !t.isTargetClicked(o) && (t.visible = !1), t.selfClick = !1;
      }, document.addEventListener("click", this.outsideClickListener));
    },
    unbindOutsideClickListener: function() {
      this.outsideClickListener && (document.removeEventListener("click", this.outsideClickListener), this.outsideClickListener = null, this.selfClick = !1);
    },
    bindScrollListener: function() {
      var t = this;
      this.scrollHandler || (this.scrollHandler = new Uu(this.target, function() {
        t.visible && (t.visible = !1);
      })), this.scrollHandler.bindScrollListener();
    },
    unbindScrollListener: function() {
      this.scrollHandler && this.scrollHandler.unbindScrollListener();
    },
    bindResizeListener: function() {
      var t = this;
      this.resizeListener || (this.resizeListener = function() {
        t.visible && !Pu() && (t.visible = !1);
      }, window.addEventListener("resize", this.resizeListener));
    },
    unbindResizeListener: function() {
      this.resizeListener && (window.removeEventListener("resize", this.resizeListener), this.resizeListener = null);
    },
    bindContentResizeListener: function() {
      var t = this;
      this.contentResizeObserver || (this.contentResizeObserver = new ResizeObserver(function() {
        t.visible && t.alignOverlay();
      }), this.contentResizeObserver.observe(this.container));
    },
    unbindContentResizeListener: function() {
      this.contentResizeObserver && (this.contentResizeObserver.disconnect(), this.contentResizeObserver = null);
    },
    isTargetClicked: function(t) {
      return this.eventTarget && (this.eventTarget === t.target || this.eventTarget.contains(t.target));
    },
    containerRef: function(t) {
      this.container = t;
    },
    createStyle: function() {
      if (!this.styleElement && !this.isUnstyled) {
        var t;
        this.styleElement = document.createElement("style"), this.styleElement.type = "text/css", il(this.styleElement, "nonce", (t = this.$primevue) === null || t === void 0 || (t = t.config) === null || t === void 0 || (t = t.csp) === null || t === void 0 ? void 0 : t.nonce), document.head.appendChild(this.styleElement);
        var o = "";
        for (var n in this.breakpoints)
          o += `
                        @media screen and (max-width: `.concat(n, `) {
                            .p-popover[`).concat(this.$attrSelector, `] {
                                width: `).concat(this.breakpoints[n], ` !important;
                            }
                        }
                    `);
        this.styleElement.innerHTML = o;
      }
    },
    destroyStyle: function() {
      this.styleElement && (document.head.removeChild(this.styleElement), this.styleElement = null);
    },
    onOverlayClick: function(t) {
      Mn.emit("overlay-click", {
        originalEvent: t,
        target: this.target
      });
    }
  },
  directives: {
    focustrap: oc,
    ripple: $n
  },
  components: {
    Portal: $i
  }
}, M0 = ["aria-modal"];
function D0(e, t, o, n, r, i) {
  var a = ht("Portal"), l = Cn("focustrap");
  return w(), ve(a, {
    appendTo: e.appendTo
  }, {
    default: ue(function() {
      return [Q(Ya, X({
        name: "p-anchored-overlay",
        onEnter: i.onEnter,
        onLeave: i.onLeave,
        onAfterLeave: i.onAfterLeave
      }, e.ptm("transition")), {
        default: ue(function() {
          return [r.visible ? Xe((w(), T("div", X({
            key: 0,
            ref: i.containerRef,
            role: "dialog",
            "aria-modal": r.visible,
            onClick: t[3] || (t[3] = function() {
              return i.onOverlayClick && i.onOverlayClick.apply(i, arguments);
            }),
            class: e.cx("root")
          }, e.ptmi("root")), [e.$slots.container ? ye(e.$slots, "container", {
            key: 0,
            closeCallback: i.hide,
            keydownCallback: function(d) {
              return i.onButtonKeydown(d);
            }
          }) : (w(), T("div", X({
            key: 1,
            class: e.cx("content"),
            onClick: t[0] || (t[0] = function() {
              return i.onContentClick && i.onContentClick.apply(i, arguments);
            }),
            onMousedown: t[1] || (t[1] = function() {
              return i.onContentClick && i.onContentClick.apply(i, arguments);
            }),
            onKeydown: t[2] || (t[2] = function() {
              return i.onContentKeydown && i.onContentKeydown.apply(i, arguments);
            })
          }, e.ptm("content")), [ye(e.$slots, "default")], 16))], 16, M0)), [[l]]) : G("", !0)];
        }),
        _: 3
      }, 16, ["onEnter", "onLeave", "onAfterLeave"])];
    }),
    _: 3
  }, 8, ["appendTo"]);
}
Kr.render = D0;
var nc = {
  name: "WindowMaximizeIcon",
  extends: no
};
function F0(e) {
  return H0(e) || N0(e) || V0(e) || j0();
}
function j0() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function V0(e, t) {
  if (e) {
    if (typeof e == "string") return Sa(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? Sa(e, t) : void 0;
  }
}
function N0(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function H0(e) {
  if (Array.isArray(e)) return Sa(e);
}
function Sa(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function W0(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), F0(t[0] || (t[0] = [h("path", {
    "fill-rule": "evenodd",
    "clip-rule": "evenodd",
    d: "M7 14H11.8C12.3835 14 12.9431 13.7682 13.3556 13.3556C13.7682 12.9431 14 12.3835 14 11.8V2.2C14 1.61652 13.7682 1.05694 13.3556 0.644365C12.9431 0.231785 12.3835 0 11.8 0H2.2C1.61652 0 1.05694 0.231785 0.644365 0.644365C0.231785 1.05694 0 1.61652 0 2.2V7C0 7.15913 0.063214 7.31174 0.175736 7.42426C0.288258 7.53679 0.44087 7.6 0.6 7.6C0.75913 7.6 0.911742 7.53679 1.02426 7.42426C1.13679 7.31174 1.2 7.15913 1.2 7V2.2C1.2 1.93478 1.30536 1.68043 1.49289 1.49289C1.68043 1.30536 1.93478 1.2 2.2 1.2H11.8C12.0652 1.2 12.3196 1.30536 12.5071 1.49289C12.6946 1.68043 12.8 1.93478 12.8 2.2V11.8C12.8 12.0652 12.6946 12.3196 12.5071 12.5071C12.3196 12.6946 12.0652 12.8 11.8 12.8H7C6.84087 12.8 6.68826 12.8632 6.57574 12.9757C6.46321 13.0883 6.4 13.2409 6.4 13.4C6.4 13.5591 6.46321 13.7117 6.57574 13.8243C6.68826 13.9368 6.84087 14 7 14ZM9.77805 7.42192C9.89013 7.534 10.0415 7.59788 10.2 7.59995C10.3585 7.59788 10.5099 7.534 10.622 7.42192C10.7341 7.30985 10.798 7.15844 10.8 6.99995V3.94242C10.8066 3.90505 10.8096 3.86689 10.8089 3.82843C10.8079 3.77159 10.7988 3.7157 10.7824 3.6623C10.756 3.55552 10.701 3.45698 10.622 3.37798C10.5099 3.2659 10.3585 3.20202 10.2 3.19995H7.00002C6.84089 3.19995 6.68828 3.26317 6.57576 3.37569C6.46324 3.48821 6.40002 3.64082 6.40002 3.79995C6.40002 3.95908 6.46324 4.11169 6.57576 4.22422C6.68828 4.33674 6.84089 4.39995 7.00002 4.39995H8.80006L6.19997 7.00005C6.10158 7.11005 6.04718 7.25246 6.04718 7.40005C6.04718 7.54763 6.10158 7.69004 6.19997 7.80005C6.30202 7.91645 6.44561 7.98824 6.59997 8.00005C6.75432 7.98824 6.89791 7.91645 6.99997 7.80005L9.60002 5.26841V6.99995C9.6021 7.15844 9.66598 7.30985 9.77805 7.42192ZM1.4 14H3.8C4.17066 13.9979 4.52553 13.8498 4.78763 13.5877C5.04973 13.3256 5.1979 12.9707 5.2 12.6V10.2C5.1979 9.82939 5.04973 9.47452 4.78763 9.21242C4.52553 8.95032 4.17066 8.80215 3.8 8.80005H1.4C1.02934 8.80215 0.674468 8.95032 0.412371 9.21242C0.150274 9.47452 0.00210008 9.82939 0 10.2V12.6C0.00210008 12.9707 0.150274 13.3256 0.412371 13.5877C0.674468 13.8498 1.02934 13.9979 1.4 14ZM1.25858 10.0586C1.29609 10.0211 1.34696 10 1.4 10H3.8C3.85304 10 3.90391 10.0211 3.94142 10.0586C3.97893 10.0961 4 10.147 4 10.2V12.6C4 12.6531 3.97893 12.704 3.94142 12.7415C3.90391 12.779 3.85304 12.8 3.8 12.8H1.4C1.34696 12.8 1.29609 12.779 1.25858 12.7415C1.22107 12.704 1.2 12.6531 1.2 12.6V10.2C1.2 10.147 1.22107 10.0961 1.25858 10.0586Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
nc.render = W0;
var rc = {
  name: "WindowMinimizeIcon",
  extends: no
};
function K0(e) {
  return Y0(e) || q0(e) || G0(e) || U0();
}
function U0() {
  throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function G0(e, t) {
  if (e) {
    if (typeof e == "string") return Oa(e, t);
    var o = {}.toString.call(e).slice(8, -1);
    return o === "Object" && e.constructor && (o = e.constructor.name), o === "Map" || o === "Set" ? Array.from(e) : o === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? Oa(e, t) : void 0;
  }
}
function q0(e) {
  if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function Y0(e) {
  if (Array.isArray(e)) return Oa(e);
}
function Oa(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var o = 0, n = Array(t); o < t; o++) n[o] = e[o];
  return n;
}
function Z0(e, t, o, n, r, i) {
  return w(), T("svg", X({
    width: "14",
    height: "14",
    viewBox: "0 0 14 14",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg"
  }, e.pti()), K0(t[0] || (t[0] = [h("path", {
    "fill-rule": "evenodd",
    "clip-rule": "evenodd",
    d: "M11.8 0H2.2C1.61652 0 1.05694 0.231785 0.644365 0.644365C0.231785 1.05694 0 1.61652 0 2.2V7C0 7.15913 0.063214 7.31174 0.175736 7.42426C0.288258 7.53679 0.44087 7.6 0.6 7.6C0.75913 7.6 0.911742 7.53679 1.02426 7.42426C1.13679 7.31174 1.2 7.15913 1.2 7V2.2C1.2 1.93478 1.30536 1.68043 1.49289 1.49289C1.68043 1.30536 1.93478 1.2 2.2 1.2H11.8C12.0652 1.2 12.3196 1.30536 12.5071 1.49289C12.6946 1.68043 12.8 1.93478 12.8 2.2V11.8C12.8 12.0652 12.6946 12.3196 12.5071 12.5071C12.3196 12.6946 12.0652 12.8 11.8 12.8H7C6.84087 12.8 6.68826 12.8632 6.57574 12.9757C6.46321 13.0883 6.4 13.2409 6.4 13.4C6.4 13.5591 6.46321 13.7117 6.57574 13.8243C6.68826 13.9368 6.84087 14 7 14H11.8C12.3835 14 12.9431 13.7682 13.3556 13.3556C13.7682 12.9431 14 12.3835 14 11.8V2.2C14 1.61652 13.7682 1.05694 13.3556 0.644365C12.9431 0.231785 12.3835 0 11.8 0ZM6.368 7.952C6.44137 7.98326 6.52025 7.99958 6.6 8H9.8C9.95913 8 10.1117 7.93678 10.2243 7.82426C10.3368 7.71174 10.4 7.55913 10.4 7.4C10.4 7.24087 10.3368 7.08826 10.2243 6.97574C10.1117 6.86321 9.95913 6.8 9.8 6.8H8.048L10.624 4.224C10.73 4.11026 10.7877 3.95982 10.7849 3.80438C10.7822 3.64894 10.7192 3.50063 10.6093 3.3907C10.4994 3.28077 10.3511 3.2178 10.1956 3.21506C10.0402 3.21232 9.88974 3.27002 9.776 3.376L7.2 5.952V4.2C7.2 4.04087 7.13679 3.88826 7.02426 3.77574C6.91174 3.66321 6.75913 3.6 6.6 3.6C6.44087 3.6 6.28826 3.66321 6.17574 3.77574C6.06321 3.88826 6 4.04087 6 4.2V7.4C6.00042 7.47975 6.01674 7.55862 6.048 7.632C6.07656 7.70442 6.11971 7.7702 6.17475 7.82524C6.2298 7.88029 6.29558 7.92344 6.368 7.952ZM1.4 8.80005H3.8C4.17066 8.80215 4.52553 8.95032 4.78763 9.21242C5.04973 9.47452 5.1979 9.82939 5.2 10.2V12.6C5.1979 12.9707 5.04973 13.3256 4.78763 13.5877C4.52553 13.8498 4.17066 13.9979 3.8 14H1.4C1.02934 13.9979 0.674468 13.8498 0.412371 13.5877C0.150274 13.3256 0.00210008 12.9707 0 12.6V10.2C0.00210008 9.82939 0.150274 9.47452 0.412371 9.21242C0.674468 8.95032 1.02934 8.80215 1.4 8.80005ZM3.94142 12.7415C3.97893 12.704 4 12.6531 4 12.6V10.2C4 10.147 3.97893 10.0961 3.94142 10.0586C3.90391 10.0211 3.85304 10 3.8 10H1.4C1.34696 10 1.29609 10.0211 1.25858 10.0586C1.22107 10.0961 1.2 10.147 1.2 10.2V12.6C1.2 12.6531 1.22107 12.704 1.25858 12.7415C1.29609 12.779 1.34696 12.8 1.4 12.8H3.8C3.85304 12.8 3.90391 12.779 3.94142 12.7415Z",
    fill: "currentColor"
  }, null, -1)])), 16);
}
rc.render = Z0;
function Qs() {
  wh({
    variableName: al("scrollbar.width").name
  });
}
function ed() {
  Ch({
    variableName: al("scrollbar.width").name
  });
}
var X0 = `
    .p-dialog {
        max-height: 90%;
        transform: scale(1);
        border-radius: dt('dialog.border.radius');
        box-shadow: dt('dialog.shadow');
        background: dt('dialog.background');
        border: 1px solid dt('dialog.border.color');
        color: dt('dialog.color');
        will-change: transform;
    }

    .p-dialog-content {
        overflow-y: auto;
        padding: dt('dialog.content.padding');
        flex-grow: 1;
    }

    .p-dialog-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-shrink: 0;
        padding: dt('dialog.header.padding');
    }

    .p-dialog-title {
        font-weight: dt('dialog.title.font.weight');
        font-size: dt('dialog.title.font.size');
    }

    .p-dialog-footer {
        flex-shrink: 0;
        padding: dt('dialog.footer.padding');
        display: flex;
        justify-content: flex-end;
        gap: dt('dialog.footer.gap');
    }

    .p-dialog-header-actions {
        display: flex;
        align-items: center;
        gap: dt('dialog.header.gap');
    }

    .p-dialog-top .p-dialog,
    .p-dialog-bottom .p-dialog,
    .p-dialog-left .p-dialog,
    .p-dialog-right .p-dialog,
    .p-dialog-topleft .p-dialog,
    .p-dialog-topright .p-dialog,
    .p-dialog-bottomleft .p-dialog,
    .p-dialog-bottomright .p-dialog {
        margin: 1rem;
    }

    .p-dialog-maximized {
        width: 100vw !important;
        height: 100vh !important;
        top: 0px !important;
        left: 0px !important;
        max-height: 100%;
        height: 100%;
        border-radius: 0;
    }

    .p-dialog .p-resizable-handle {
        position: absolute;
        font-size: 0.1px;
        display: block;
        cursor: se-resize;
        width: 12px;
        height: 12px;
        right: 1px;
        bottom: 1px;
    }

    .p-dialog-enter-active {
        animation: p-animate-dialog-enter 300ms cubic-bezier(.19,1,.22,1);
    }

    .p-dialog-leave-active {
        animation: p-animate-dialog-leave 300ms cubic-bezier(.19,1,.22,1);
    }

    @keyframes p-animate-dialog-enter {
        from {
            opacity: 0;
            transform: scale(0.93);
        }
    }

    @keyframes p-animate-dialog-leave {
        to {
            opacity: 0;
            transform: scale(0.93);
        }
    }
`, J0 = {
  mask: function(t) {
    var o = t.position, n = t.modal;
    return {
      position: "fixed",
      height: "100%",
      width: "100%",
      left: 0,
      top: 0,
      display: "flex",
      justifyContent: o === "left" || o === "topleft" || o === "bottomleft" ? "flex-start" : o === "right" || o === "topright" || o === "bottomright" ? "flex-end" : "center",
      alignItems: o === "top" || o === "topleft" || o === "topright" ? "flex-start" : o === "bottom" || o === "bottomleft" || o === "bottomright" ? "flex-end" : "center",
      pointerEvents: n ? "auto" : "none"
    };
  },
  root: {
    display: "flex",
    flexDirection: "column",
    pointerEvents: "auto"
  }
}, Q0 = {
  mask: function(t) {
    var o = t.props, n = ["left", "right", "top", "topleft", "topright", "bottom", "bottomleft", "bottomright"], r = n.find(function(i) {
      return i === o.position;
    });
    return ["p-dialog-mask", {
      "p-overlay-mask p-overlay-mask-enter-active": o.modal
    }, r ? "p-dialog-".concat(r) : ""];
  },
  root: function(t) {
    var o = t.props, n = t.instance;
    return ["p-dialog p-component", {
      "p-dialog-maximized": o.maximizable && n.maximized
    }];
  },
  header: "p-dialog-header",
  title: "p-dialog-title",
  headerActions: "p-dialog-header-actions",
  pcMaximizeButton: "p-dialog-maximize-button",
  pcCloseButton: "p-dialog-close-button",
  content: "p-dialog-content",
  footer: "p-dialog-footer"
}, ev = Se.extend({
  name: "dialog",
  style: X0,
  classes: Q0,
  inlineStyles: J0
}), tv = {
  name: "BaseDialog",
  extends: $t,
  props: {
    header: {
      type: null,
      default: null
    },
    footer: {
      type: null,
      default: null
    },
    visible: {
      type: Boolean,
      default: !1
    },
    modal: {
      type: Boolean,
      default: null
    },
    contentStyle: {
      type: null,
      default: null
    },
    contentClass: {
      type: String,
      default: null
    },
    contentProps: {
      type: null,
      default: null
    },
    maximizable: {
      type: Boolean,
      default: !1
    },
    dismissableMask: {
      type: Boolean,
      default: !1
    },
    closable: {
      type: Boolean,
      default: !0
    },
    closeOnEscape: {
      type: Boolean,
      default: !0
    },
    showHeader: {
      type: Boolean,
      default: !0
    },
    blockScroll: {
      type: Boolean,
      default: !1
    },
    baseZIndex: {
      type: Number,
      default: 0
    },
    autoZIndex: {
      type: Boolean,
      default: !0
    },
    position: {
      type: String,
      default: "center"
    },
    breakpoints: {
      type: Object,
      default: null
    },
    draggable: {
      type: Boolean,
      default: !0
    },
    keepInViewport: {
      type: Boolean,
      default: !0
    },
    minX: {
      type: Number,
      default: 0
    },
    minY: {
      type: Number,
      default: 0
    },
    appendTo: {
      type: [String, Object],
      default: "body"
    },
    closeIcon: {
      type: String,
      default: void 0
    },
    maximizeIcon: {
      type: String,
      default: void 0
    },
    minimizeIcon: {
      type: String,
      default: void 0
    },
    closeButtonProps: {
      type: Object,
      default: function() {
        return {
          severity: "secondary",
          text: !0,
          rounded: !0
        };
      }
    },
    maximizeButtonProps: {
      type: Object,
      default: function() {
        return {
          severity: "secondary",
          text: !0,
          rounded: !0
        };
      }
    },
    _instance: null
  },
  style: ev,
  provide: function() {
    return {
      $pcDialog: this,
      $parentInstance: this
    };
  }
}, mn = {
  name: "Dialog",
  extends: tv,
  inheritAttrs: !1,
  emits: ["update:visible", "show", "hide", "after-hide", "maximize", "unmaximize", "dragstart", "dragend"],
  provide: function() {
    var t = this;
    return {
      dialogRef: be(function() {
        return t._instance;
      })
    };
  },
  data: function() {
    return {
      containerVisible: this.visible,
      maximized: !1,
      focusableMax: null,
      focusableClose: null,
      target: null
    };
  },
  documentKeydownListener: null,
  container: null,
  mask: null,
  content: null,
  headerContainer: null,
  footerContainer: null,
  maximizableButton: null,
  closeButton: null,
  styleElement: null,
  dragging: null,
  documentDragListener: null,
  documentDragEndListener: null,
  lastPageX: null,
  lastPageY: null,
  maskMouseDownTarget: null,
  updated: function() {
    this.visible && (this.containerVisible = this.visible);
  },
  beforeUnmount: function() {
    this.unbindDocumentState(), this.unbindGlobalListeners(), this.destroyStyle(), this.mask && this.autoZIndex && mo.clear(this.mask), this.container = null, this.mask = null;
  },
  mounted: function() {
    this.breakpoints && this.createStyle();
  },
  methods: {
    close: function() {
      this.$emit("update:visible", !1);
    },
    onEnter: function() {
      this.$emit("show"), this.target = document.activeElement, this.enableDocumentSettings(), this.bindGlobalListeners(), this.autoZIndex && mo.set("modal", this.mask, this.baseZIndex || this.$primevue.config.zIndex.modal);
    },
    onAfterEnter: function() {
      this.focus();
    },
    onBeforeLeave: function() {
      this.modal && !this.isUnstyled && sr(this.mask, "p-overlay-mask-leave-active"), this.dragging && this.documentDragEndListener && this.documentDragEndListener();
    },
    onLeave: function() {
      this.$emit("hide"), nt(this.target), this.target = null, this.focusableClose = null, this.focusableMax = null;
    },
    onAfterLeave: function() {
      this.autoZIndex && mo.clear(this.mask), this.containerVisible = !1, this.unbindDocumentState(), this.unbindGlobalListeners(), this.$emit("after-hide");
    },
    onMaskMouseDown: function(t) {
      this.maskMouseDownTarget = t.target;
    },
    onMaskMouseUp: function() {
      this.dismissableMask && this.modal && this.mask === this.maskMouseDownTarget && this.close();
    },
    focus: function() {
      var t = function(r) {
        return r && r.querySelector("[autofocus]");
      }, o = this.$slots.footer && t(this.footerContainer);
      o || (o = this.$slots.header && t(this.headerContainer), o || (o = this.$slots.default && t(this.content), o || (this.maximizable ? (this.focusableMax = !0, o = this.maximizableButton) : (this.focusableClose = !0, o = this.closeButton)))), o && nt(o, {
        focusVisible: !0
      });
    },
    maximize: function(t) {
      this.maximized ? (this.maximized = !1, this.$emit("unmaximize", t)) : (this.maximized = !0, this.$emit("maximize", t)), this.modal || (this.maximized ? Qs() : ed());
    },
    enableDocumentSettings: function() {
      (this.modal || !this.modal && this.blockScroll || this.maximizable && this.maximized) && Qs();
    },
    unbindDocumentState: function() {
      (this.modal || !this.modal && this.blockScroll || this.maximizable && this.maximized) && ed();
    },
    onKeyDown: function(t) {
      t.code === "Escape" && this.closeOnEscape && !t.isComposing && this.close();
    },
    bindDocumentKeyDownListener: function() {
      this.documentKeydownListener || (this.documentKeydownListener = this.onKeyDown.bind(this), window.document.addEventListener("keydown", this.documentKeydownListener));
    },
    unbindDocumentKeyDownListener: function() {
      this.documentKeydownListener && (window.document.removeEventListener("keydown", this.documentKeydownListener), this.documentKeydownListener = null);
    },
    containerRef: function(t) {
      this.container = t;
    },
    maskRef: function(t) {
      this.mask = t;
    },
    contentRef: function(t) {
      this.content = t;
    },
    headerContainerRef: function(t) {
      this.headerContainer = t;
    },
    footerContainerRef: function(t) {
      this.footerContainer = t;
    },
    maximizableRef: function(t) {
      this.maximizableButton = t ? t.$el : void 0;
    },
    closeButtonRef: function(t) {
      this.closeButton = t ? t.$el : void 0;
    },
    createStyle: function() {
      if (!this.styleElement && !this.isUnstyled) {
        var t;
        this.styleElement = document.createElement("style"), this.styleElement.type = "text/css", il(this.styleElement, "nonce", (t = this.$primevue) === null || t === void 0 || (t = t.config) === null || t === void 0 || (t = t.csp) === null || t === void 0 ? void 0 : t.nonce), document.head.appendChild(this.styleElement);
        var o = "";
        for (var n in this.breakpoints)
          o += `
                        @media screen and (max-width: `.concat(n, `) {
                            .p-dialog[`).concat(this.$attrSelector, `] {
                                width: `).concat(this.breakpoints[n], ` !important;
                            }
                        }
                    `);
        this.styleElement.innerHTML = o;
      }
    },
    destroyStyle: function() {
      this.styleElement && (document.head.removeChild(this.styleElement), this.styleElement = null);
    },
    initDrag: function(t) {
      t.target.closest("div").getAttribute("data-pc-section") !== "headeractions" && this.draggable && (this.dragging = !0, this.lastPageX = t.pageX, this.lastPageY = t.pageY, this.container.style.margin = "0", document.body.setAttribute("data-p-unselectable-text", "true"), !this.isUnstyled && tl(document.body, {
        "user-select": "none"
      }), this.$emit("dragstart", t));
    },
    bindGlobalListeners: function() {
      this.draggable && (this.bindDocumentDragListener(), this.bindDocumentDragEndListener()), this.closeOnEscape && this.bindDocumentKeyDownListener();
    },
    unbindGlobalListeners: function() {
      this.unbindDocumentDragListener(), this.unbindDocumentDragEndListener(), this.unbindDocumentKeyDownListener();
    },
    bindDocumentDragListener: function() {
      var t = this;
      this.documentDragListener = function(o) {
        if (t.dragging) {
          var n = wi(t.container), r = nl(t.container), i = o.pageX - t.lastPageX, a = o.pageY - t.lastPageY, l = t.container.getBoundingClientRect(), s = l.left + i, d = l.top + a, u = el(), c = getComputedStyle(t.container), g = parseFloat(c.marginLeft), y = parseFloat(c.marginTop);
          t.container.style.position = "fixed", t.keepInViewport ? (s >= t.minX && s + n < u.width && (t.lastPageX = o.pageX, t.container.style.left = s - g + "px"), d >= t.minY && d + r < u.height && (t.lastPageY = o.pageY, t.container.style.top = d - y + "px")) : (t.lastPageX = o.pageX, t.container.style.left = s - g + "px", t.lastPageY = o.pageY, t.container.style.top = d - y + "px");
        }
      }, window.document.addEventListener("mousemove", this.documentDragListener);
    },
    unbindDocumentDragListener: function() {
      this.documentDragListener && (window.document.removeEventListener("mousemove", this.documentDragListener), this.documentDragListener = null);
    },
    bindDocumentDragEndListener: function() {
      var t = this;
      this.documentDragEndListener = function(o) {
        t.dragging && (t.dragging = !1, document.body.removeAttribute("data-p-unselectable-text"), !t.isUnstyled && (document.body.style["user-select"] = ""), t.$emit("dragend", o));
      }, window.document.addEventListener("mouseup", this.documentDragEndListener);
    },
    unbindDocumentDragEndListener: function() {
      this.documentDragEndListener && (window.document.removeEventListener("mouseup", this.documentDragEndListener), this.documentDragEndListener = null);
    }
  },
  computed: {
    maximizeIconComponent: function() {
      return this.maximized ? this.minimizeIcon ? "span" : "WindowMinimizeIcon" : this.maximizeIcon ? "span" : "WindowMaximizeIcon";
    },
    ariaLabelledById: function() {
      return this.header != null || this.$attrs["aria-labelledby"] !== null ? this.$id + "_header" : null;
    },
    closeAriaLabel: function() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.close : void 0;
    },
    dataP: function() {
      return bt({
        maximized: this.maximized,
        modal: this.modal
      });
    }
  },
  directives: {
    ripple: $n,
    focustrap: oc
  },
  components: {
    Button: pe,
    Portal: $i,
    WindowMinimizeIcon: rc,
    WindowMaximizeIcon: nc,
    TimesIcon: sl
  }
};
function Or(e) {
  "@babel/helpers - typeof";
  return Or = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(t) {
    return typeof t;
  } : function(t) {
    return t && typeof Symbol == "function" && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
  }, Or(e);
}
function td(e, t) {
  var o = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), o.push.apply(o, n);
  }
  return o;
}
function od(e) {
  for (var t = 1; t < arguments.length; t++) {
    var o = arguments[t] != null ? arguments[t] : {};
    t % 2 ? td(Object(o), !0).forEach(function(n) {
      ov(e, n, o[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(o)) : td(Object(o)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(o, n));
    });
  }
  return e;
}
function ov(e, t, o) {
  return (t = nv(t)) in e ? Object.defineProperty(e, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = o, e;
}
function nv(e) {
  var t = rv(e, "string");
  return Or(t) == "symbol" ? t : t + "";
}
function rv(e, t) {
  if (Or(e) != "object" || !e) return e;
  var o = e[Symbol.toPrimitive];
  if (o !== void 0) {
    var n = o.call(e, t);
    if (Or(n) != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var iv = ["data-p"], av = ["aria-labelledby", "aria-modal", "data-p"], lv = ["id"], sv = ["data-p"];
function dv(e, t, o, n, r, i) {
  var a = ht("Button"), l = ht("Portal"), s = Cn("focustrap");
  return w(), ve(l, {
    appendTo: e.appendTo
  }, {
    default: ue(function() {
      return [r.containerVisible ? (w(), T("div", X({
        key: 0,
        ref: i.maskRef,
        class: e.cx("mask"),
        style: e.sx("mask", !0, {
          position: e.position,
          modal: e.modal
        }),
        onMousedown: t[1] || (t[1] = function() {
          return i.onMaskMouseDown && i.onMaskMouseDown.apply(i, arguments);
        }),
        onMouseup: t[2] || (t[2] = function() {
          return i.onMaskMouseUp && i.onMaskMouseUp.apply(i, arguments);
        }),
        "data-p": i.dataP
      }, e.ptm("mask")), [Q(Ya, X({
        name: "p-dialog",
        onEnter: i.onEnter,
        onAfterEnter: i.onAfterEnter,
        onBeforeLeave: i.onBeforeLeave,
        onLeave: i.onLeave,
        onAfterLeave: i.onAfterLeave,
        appear: ""
      }, e.ptm("transition")), {
        default: ue(function() {
          return [e.visible ? Xe((w(), T("div", X({
            key: 0,
            ref: i.containerRef,
            class: e.cx("root"),
            style: e.sx("root"),
            role: "dialog",
            "aria-labelledby": i.ariaLabelledById,
            "aria-modal": e.modal,
            "data-p": i.dataP
          }, e.ptmi("root")), [e.$slots.container ? ye(e.$slots, "container", {
            key: 0,
            closeCallback: i.close,
            maximizeCallback: function(u) {
              return i.maximize(u);
            },
            initDragCallback: i.initDrag
          }) : (w(), T(fe, {
            key: 1
          }, [e.showHeader ? (w(), T("div", X({
            key: 0,
            ref: i.headerContainerRef,
            class: e.cx("header"),
            onMousedown: t[0] || (t[0] = function() {
              return i.initDrag && i.initDrag.apply(i, arguments);
            })
          }, e.ptm("header")), [ye(e.$slots, "header", {
            class: et(e.cx("title"))
          }, function() {
            return [e.header ? (w(), T("span", X({
              key: 0,
              id: i.ariaLabelledById,
              class: e.cx("title")
            }, e.ptm("title")), x(e.header), 17, lv)) : G("", !0)];
          }), h("div", X({
            class: e.cx("headerActions")
          }, e.ptm("headerActions")), [e.maximizable ? ye(e.$slots, "maximizebutton", {
            key: 0,
            maximized: r.maximized,
            maximizeCallback: function(u) {
              return i.maximize(u);
            }
          }, function() {
            return [Q(a, X({
              ref: i.maximizableRef,
              autofocus: r.focusableMax,
              class: e.cx("pcMaximizeButton"),
              onClick: i.maximize,
              tabindex: e.maximizable ? "0" : "-1",
              unstyled: e.unstyled
            }, e.maximizeButtonProps, {
              pt: e.ptm("pcMaximizeButton"),
              "data-pc-group-section": "headericon"
            }), {
              icon: ue(function(d) {
                return [ye(e.$slots, "maximizeicon", {
                  maximized: r.maximized
                }, function() {
                  return [(w(), ve(yo(i.maximizeIconComponent), X({
                    class: [d.class, r.maximized ? e.minimizeIcon : e.maximizeIcon]
                  }, e.ptm("pcMaximizeButton").icon), null, 16, ["class"]))];
                })];
              }),
              _: 3
            }, 16, ["autofocus", "class", "onClick", "tabindex", "unstyled", "pt"])];
          }) : G("", !0), e.closable ? ye(e.$slots, "closebutton", {
            key: 1,
            closeCallback: i.close
          }, function() {
            return [Q(a, X({
              ref: i.closeButtonRef,
              autofocus: r.focusableClose,
              class: e.cx("pcCloseButton"),
              onClick: i.close,
              "aria-label": i.closeAriaLabel,
              unstyled: e.unstyled
            }, e.closeButtonProps, {
              pt: e.ptm("pcCloseButton"),
              "data-pc-group-section": "headericon"
            }), {
              icon: ue(function(d) {
                return [ye(e.$slots, "closeicon", {}, function() {
                  return [(w(), ve(yo(e.closeIcon ? "span" : "TimesIcon"), X({
                    class: [e.closeIcon, d.class]
                  }, e.ptm("pcCloseButton").icon), null, 16, ["class"]))];
                })];
              }),
              _: 3
            }, 16, ["autofocus", "class", "onClick", "aria-label", "unstyled", "pt"])];
          }) : G("", !0)], 16)], 16)) : G("", !0), h("div", X({
            ref: i.contentRef,
            class: [e.cx("content"), e.contentClass],
            style: e.contentStyle,
            "data-p": i.dataP
          }, od(od({}, e.contentProps), e.ptm("content"))), [ye(e.$slots, "default")], 16, sv), e.footer || e.$slots.footer ? (w(), T("div", X({
            key: 1,
            ref: i.footerContainerRef,
            class: e.cx("footer")
          }, e.ptm("footer")), [ye(e.$slots, "footer", {}, function() {
            return [Ae(x(e.footer), 1)];
          })], 16)) : G("", !0)], 64))], 16, av)), [[s, {
            disabled: !e.modal
          }]]) : G("", !0)];
        }),
        _: 3
      }, 16, ["onEnter", "onAfterEnter", "onBeforeLeave", "onLeave", "onAfterLeave"])], 16, iv)) : G("", !0)];
    }),
    _: 3
  }, 8, ["appendTo"]);
}
mn.render = dv;
var uv = `
    .p-progressbar {
        display: block;
        position: relative;
        overflow: hidden;
        height: dt('progressbar.height');
        background: dt('progressbar.background');
        border-radius: dt('progressbar.border.radius');
    }

    .p-progressbar-value {
        margin: 0;
        background: dt('progressbar.value.background');
    }

    .p-progressbar-label {
        color: dt('progressbar.label.color');
        font-size: dt('progressbar.label.font.size');
        font-weight: dt('progressbar.label.font.weight');
    }

    .p-progressbar-determinate .p-progressbar-value {
        height: 100%;
        width: 0%;
        position: absolute;
        display: none;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        transition: width 1s ease-in-out;
    }

    .p-progressbar-determinate .p-progressbar-label {
        display: inline-flex;
    }

    .p-progressbar-indeterminate .p-progressbar-value::before {
        content: '';
        position: absolute;
        background: inherit;
        inset-block-start: 0;
        inset-inline-start: 0;
        inset-block-end: 0;
        will-change: inset-inline-start, inset-inline-end;
        animation: p-progressbar-indeterminate-anim 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
    }

    .p-progressbar-indeterminate .p-progressbar-value::after {
        content: '';
        position: absolute;
        background: inherit;
        inset-block-start: 0;
        inset-inline-start: 0;
        inset-block-end: 0;
        will-change: inset-inline-start, inset-inline-end;
        animation: p-progressbar-indeterminate-anim-short 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) infinite;
        animation-delay: 1.15s;
    }

    @keyframes p-progressbar-indeterminate-anim {
        0% {
            inset-inline-start: -35%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
        100% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
    }
    @-webkit-keyframes p-progressbar-indeterminate-anim {
        0% {
            inset-inline-start: -35%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
        100% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
    }

    @keyframes p-progressbar-indeterminate-anim-short {
        0% {
            inset-inline-start: -200%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
        100% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
    }
    @-webkit-keyframes p-progressbar-indeterminate-anim-short {
        0% {
            inset-inline-start: -200%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
        100% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
    }
`, cv = {
  root: function(t) {
    var o = t.instance;
    return ["p-progressbar p-component", {
      "p-progressbar-determinate": o.determinate,
      "p-progressbar-indeterminate": o.indeterminate
    }];
  },
  value: "p-progressbar-value",
  label: "p-progressbar-label"
}, fv = Se.extend({
  name: "progressbar",
  style: uv,
  classes: cv
}), pv = {
  name: "BaseProgressBar",
  extends: $t,
  props: {
    value: {
      type: Number,
      default: null
    },
    mode: {
      type: String,
      default: "determinate"
    },
    showValue: {
      type: Boolean,
      default: !0
    }
  },
  style: fv,
  provide: function() {
    return {
      $pcProgressBar: this,
      $parentInstance: this
    };
  }
}, ic = {
  name: "ProgressBar",
  extends: pv,
  inheritAttrs: !1,
  computed: {
    progressStyle: function() {
      return {
        width: this.value + "%",
        display: "flex"
      };
    },
    indeterminate: function() {
      return this.mode === "indeterminate";
    },
    determinate: function() {
      return this.mode === "determinate";
    },
    dataP: function() {
      return bt({
        determinate: this.determinate,
        indeterminate: this.indeterminate
      });
    }
  }
}, hv = ["aria-valuenow", "data-p"], gv = ["data-p"], mv = ["data-p"], bv = ["data-p"];
function vv(e, t, o, n, r, i) {
  return w(), T("div", X({
    role: "progressbar",
    class: e.cx("root"),
    "aria-valuemin": "0",
    "aria-valuenow": e.value,
    "aria-valuemax": "100",
    "data-p": i.dataP
  }, e.ptmi("root")), [i.determinate ? (w(), T("div", X({
    key: 0,
    class: e.cx("value"),
    style: i.progressStyle,
    "data-p": i.dataP
  }, e.ptm("value")), [e.value != null && e.value !== 0 && e.showValue ? (w(), T("div", X({
    key: 0,
    class: e.cx("label"),
    "data-p": i.dataP
  }, e.ptm("label")), [ye(e.$slots, "default", {}, function() {
    return [Ae(x(e.value + "%"), 1)];
  })], 16, mv)) : G("", !0)], 16, gv)) : i.indeterminate ? (w(), T("div", X({
    key: 1,
    class: e.cx("value"),
    "data-p": i.dataP
  }, e.ptm("value")), null, 16, bv)) : G("", !0)], 16, hv);
}
ic.render = vv;
const yv = ["aria-label"], kv = {
  key: 0,
  class: "file-availability",
  role: "status"
}, wv = { key: 0 }, Cv = {
  key: 1,
  class: "file-error",
  role: "alert"
}, $v = { class: "file-target" }, xv = ["disabled", "title"], Sv = ["aria-label"], Ov = {
  key: 0,
  "aria-hidden": "true"
}, _v = ["disabled", "title", "aria-current", "onClick"], Bv = { class: "file-navigation" }, Tv = { class: "file-hidden-toggle" }, Iv = { class: "file-actions" }, Lv = {
  key: 1,
  class: "file-find"
}, Pv = ["aria-label"], Av = ["disabled", "title", "onClick"], Ev = { class: "file-name" }, zv = ["title"], Rv = { class: "file-name" }, Mv = {
  key: 0,
  class: "file-size"
}, Dv = {
  key: 3,
  class: "aura-empty"
}, Fv = ["aria-label"], jv = { "aria-hidden": "true" }, Vv = {
  key: 0,
  class: "transfer-count"
}, Nv = {
  id: "file-jobs",
  class: "file-jobs"
}, Hv = {
  key: 0,
  class: "aura-empty"
}, Wv = { class: "file-job-details" }, Kv = ["title"], Uv = ["title"], Gv = { class: "file-job-progress" }, qv = {
  key: 1,
  class: "file-error"
}, Yv = { key: 0 }, Zv = { class: "file-dialog-path" }, Xv = { for: "file-new-name" }, Jv = {
  key: 2,
  class: "file-error",
  role: "alert"
}, Qv = {
  __name: "Files",
  props: { state: Object, visible: Boolean, controls: { type: Object, required: !0 } },
  setup(e) {
    const t = e, o = /* @__PURE__ */ tn(/* @__PURE__ */ new Map()), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ tn(/* @__PURE__ */ new Map()), i = (b, v) => t.controls.request(b, v), a = be(() => {
      const { server: b, connection: v, user: E } = t.state || {}, R = b || v;
      return R && E ? JSON.stringify([R, E]) : null;
    }), l = be(() => o.get(a.value)), s = /* @__PURE__ */ ne(!1), d = /* @__PURE__ */ ne("");
    Me([a, () => {
      var b;
      return (b = l.value) == null ? void 0 : b.directory;
    }], () => {
      d.value = "";
    });
    const u = be(() => {
      var E;
      const b = ((E = l.value) == null ? void 0 : E.entries) || [], v = d.value.trim().toLocaleLowerCase();
      return b.filter((R) => (s.value || !R.name.startsWith(".")) && R.name.toLocaleLowerCase().includes(v));
    }), c = /* @__PURE__ */ ne(""), g = /* @__PURE__ */ ne(null), y = /* @__PURE__ */ ne(null), O = /* @__PURE__ */ ne(!1), L = /* @__PURE__ */ ne(""), _ = /* @__PURE__ */ ne(null), j = /* @__PURE__ */ ne(""), F = /* @__PURE__ */ ne(""), q = /* @__PURE__ */ ne(!1), B = /* @__PURE__ */ ne(!1), M = be(() => {
      var v;
      const b = t.state;
      return b != null && b.terminalId ? b.terminalClosed ? { title: f("终端已断开"), detail: f("请切换到已连接的终端，或从「服务器」重新打开连接。") } : (v = l.value) != null && v.loading ? { title: f("正在读取目录…") } : b.monitoring ? { title: f("正在采集服务器指标"), detail: f("采集完成后会自动恢复文件操作。") } : b.fileTransfer ? { title: f("此终端正在传输文件"), detail: f("传输完成后即可操作，也可在底部「传输」面板取消。") } : b.automation ? b.automation.phase === "stopping" ? { title: f("正在退出自动化…"), detail: f("完成后会自动更新可用操作。") } : { title: f("自动化流程仍占用此终端"), detail: f("「{0}」{1}。退出后将放弃剩余步骤，当前命令会留在终端。", b.automation.name, b.automation.phase === "paused" ? f("已暂停") : f("正在执行")), leave: !0 } : b.user ? b.filesReady ? null : { title: f("终端正在执行命令或等待输入"), detail: b.inputNotice || f("请在终端完成当前操作，或切换到其它空闲终端。") } : { title: f("正在连接或等待登录"), detail: b.inputNotice || f("请在终端完成登录，出现命令提示符后即可操作文件。") } : { title: f("先打开一个终端"), detail: f("在左侧「服务器」选择连接，登录后即可操作文件。") };
    });
    let H, $, z = !1, Z;
    const W = be(() => ({ running: f("传输中"), succeeded: f("完成"), cancelled: f("已取消"), failed: f("失败"), conflict: f("文件冲突") })), A = be(() => {
      const b = u.value.length, v = b.toLocaleString(Ke.value);
      return Ke.value === "en-US" && b === 1 ? f("{0} 项（单数）", v) : f("{0} 项", v);
    });
    function P(b) {
      var v;
      return b ? typeof b == "string" ? b : ((v = window.workbenchServiceText) == null ? void 0 : v.call(window, b, "error", Ke.value)) || b.error || b.message || "" : "";
    }
    const I = be(() => [...r.values()].filter((b) => !b.released || b.status === "running").length), te = be(() => {
      var b, v;
      return ((b = t.state) == null ? void 0 : b.filesReady) && !((v = l.value) != null && v.loading);
    }), ce = be(() => {
      var b;
      return te.value && !!((b = l.value) != null && b.directory);
    }), ie = be(() => {
      var v;
      const b = (((v = l.value) == null ? void 0 : v.directory) || "").split("/").filter(Boolean);
      return [{ name: "/", path: "/" }, ...b.map((E, R) => ({ name: E, path: "/" + b.slice(0, R + 1).join("/") }))];
    });
    function re(b) {
      return {
        terminal: t.state.terminalId,
        connection: t.state.connection,
        user: t.state.user,
        directory: b,
        scope: a.value,
        server: t.state.terminalName
      };
    }
    function me(b) {
      return b.scope === a.value;
    }
    async function Ue() {
      const { terminalId: b, automation: v } = t.state;
      if (v) {
        B.value = !0, L.value = "";
        try {
          await t.controls.leaveAutomation(b, v.id);
        } catch (E) {
          L.value = E;
        } finally {
          B.value = !1;
        }
      }
    }
    function Re(b, v) {
      return JSON.stringify([b, v]);
    }
    function De(b) {
      const v = ["B", "KB", "MB", "GB", "TB", "PB"];
      let E = 0;
      for (; b >= 1024 && E < v.length - 1; )
        b /= 1024, E++;
      return `${Number(b).toLocaleString(Ke.value, { minimumFractionDigits: E ? 1 : 0, maximumFractionDigits: E ? 1 : 0 })} ${v[E]}`;
    }
    function Fe(b, v) {
      return b.replace(/\/$/, "") + "/" + v;
    }
    async function Ge(b) {
      var U;
      if (!b || !te.value || !a.value) return;
      const v = re(b);
      l.value || o.set(v.scope, { directory: "", home: "", entries: [], loading: !1, error: "" });
      const E = o.get(v.scope), R = t.state.directory;
      (E.terminal !== v.terminal || E.terminalDirectory !== R) && Object.assign(E, { directory: "", home: "", entries: [] }), E.terminal = v.terminal, E.terminalDirectory = R, E.loading = !0, E.error = "", L.value = "";
      try {
        const V = await i("files", { mode: "list", ...v });
        Object.assign(E, V), n.set(Re(v.terminal, v.scope), { terminalDirectory: R, directory: V.directory }), me(v) && v.terminal === ((U = t.state) == null ? void 0 : U.terminalId) && (c.value = V.directory);
      } catch (V) {
        E.error = V;
      } finally {
        E.loading = !1;
      }
    }
    Me([a, () => {
      var b;
      return (b = t.state) == null ? void 0 : b.terminalId;
    }], () => {
      var b;
      c.value = ((b = l.value) == null ? void 0 : b.directory) || "", L.value = "";
    }), Me([() => {
      var b;
      return (b = l.value) == null ? void 0 : b.directory;
    }, () => t.visible], () => {
      const b = g.value;
      b && (b.scrollLeft = b.scrollWidth);
    }, { flush: "post" }), Me([
      a,
      () => {
        var b;
        return (b = t.state) == null ? void 0 : b.terminalId;
      },
      () => {
        var b;
        return (b = t.state) == null ? void 0 : b.directory;
      },
      () => t.visible,
      () => {
        var b;
        return (b = t.state) == null ? void 0 : b.filesReady;
      },
      () => {
        var b;
        return (b = t.state) == null ? void 0 : b.workspace;
      },
      () => {
        var b;
        return (b = l.value) == null ? void 0 : b.loading;
      },
      () => {
        var b;
        return (b = l.value) == null ? void 0 : b.refresh;
      }
    ], () => {
      const { terminalId: b, directory: v, workspace: E } = t.state || {};
      if (!a.value || !b || !v || !t.visible || !te.value || !E) return;
      const R = l.value;
      if (!R || R.terminal !== b || R.terminalDirectory !== v) {
        const U = n.get(Re(b, a.value));
        Ge((U == null ? void 0 : U.terminalDirectory) === v ? U.directory : v);
      } else R.refresh && (R.refresh = !1, Ge(R.directory || v));
    }, { flush: "post", immediate: !0 });
    async function Ce() {
      if (z) return;
      const b = [...r.values()].filter((v) => !v.released || v.status === "running");
      if (b.length) {
        z = !0;
        try {
          await Promise.all(b.map(async (v) => {
            try {
              const E = await i(`files/${v.id}/status`);
              if (r.set(v.id, { ...v, ...E }), E.released && E.direction === "upload" && E.status === "succeeded") {
                const R = o.get(v.scope);
                (R == null ? void 0 : R.directory) === v.directory && (me(v) && t.visible && te.value ? Ge(v.directory) : R.refresh = !0);
              }
            } catch (E) {
              [401, 404].includes(E.status) && r.set(v.id, { ...v, released: !0, status: "failed", error: E.message, errorResponse: E });
            }
          }));
        } finally {
          z = !1;
        }
      }
    }
    function Ne(b, v) {
      r.set(b.id, { ...b, scope: v.scope });
      const E = [...r.values()].filter((R) => R.released && R.status !== "running");
      for (const R of E.slice(0, -8)) r.delete(R.id);
      O.value = !0;
    }
    async function tt(b) {
      try {
        await i(`files/${b.id}/cancel`, {}), await Ce();
      } catch (v) {
        L.value = v;
      }
    }
    async function je(b, v, E = b.name, R = null) {
      q.value = !0, F.value = "", L.value = "";
      try {
        const U = await i("files", { mode: "upload", ...v, name: E, size: b.size, overwrite: !!R, version: R });
        _.value = null, Ne(U, v), ro(U, b);
      } catch (U) {
        if (U.status === 409)
          try {
            const V = await i("files", { mode: "inspect", ...v, name: E });
            j.value = E, _.value = { type: "conflict", file: b, destination: v, name: E, version: V.version };
          } catch (V) {
            L.value = V;
          }
        else _.value ? F.value = U : L.value = U;
      } finally {
        q.value = !1;
      }
    }
    async function ro(b, v) {
      try {
        const E = await fetch(`/api/files/${b.id}/upload`, { method: "POST", body: v });
        if (!E.ok) {
          const R = await E.json();
          throw Object.assign(new Error(R.error), R);
        }
      } catch (E) {
        const R = r.get(b.id);
        (R == null ? void 0 : R.status) === "running" && r.set(b.id, { ...R, error: E.message, errorResponse: E });
      } finally {
        await Ce();
      }
    }
    function Tt() {
      $ = re(l.value.directory), y.value.click();
    }
    function Ro(b) {
      const v = b.target.files[0];
      b.target.value = "", v && $ && je(v, $), $ = null;
    }
    async function m(b) {
      const v = re(l.value.directory);
      L.value = "";
      try {
        const E = await i("files", { mode: "download", ...v, name: b.name });
        Ne(E, v);
        const R = document.createElement("a");
        R.href = `/api/files/${E.id}/download`, R.download = b.name, document.body.append(R), R.click(), R.remove();
      } catch (E) {
        L.value = E;
      }
    }
    function C() {
      j.value = "", F.value = "", _.value = { type: "mkdir", destination: re(l.value.directory) };
    }
    async function D() {
      const { destination: b } = _.value;
      q.value = !0, F.value = "";
      try {
        await i("files", { mode: "mkdir", ...b, name: j.value }), _.value = null, me(b) && (await wt(), te.value ? await Ge(b.directory) : l.value && (l.value.refresh = !0));
      } catch (v) {
        F.value = v;
      } finally {
        q.value = !1;
      }
    }
    function K(b = !1) {
      const v = H;
      H = void 0, _.value = null, v == null || v(b);
    }
    return Me(I, (b) => {
      b > 0 && !Z ? Z = setInterval(Ce, 450) : b === 0 && Z && (clearInterval(Z), Z = null);
    }, { immediate: !0 }), kn(() => {
      t.controls.onTransferClose((b) => new Promise((v) => {
        if (_.value) {
          v(!1);
          return;
        }
        F.value = "", H = v, _.value = { type: "close", server: b };
      }));
    }), wn(() => {
      Z && (clearInterval(Z), Z = null), H == null || H(!1), t.controls.onTransferClose(null);
    }), (b, v) => {
      var E, R, U, V, ee, J, oe, ae, he, Be;
      return w(), T(fe, null, [
        e.visible ? (w(), T("section", {
          key: 0,
          class: "aura-files",
          "aria-label": p(f)("远程文件")
        }, [
          M.value ? (w(), T("div", kv, [
            h("strong", null, x(M.value.title), 1),
            M.value.detail ? (w(), T("p", wv, x(M.value.detail), 1)) : G("", !0),
            M.value.leave ? (w(), ve(p(pe), {
              key: 1,
              label: p(f)("退出自动化"),
              size: "small",
              severity: "secondary",
              outlined: "",
              loading: B.value,
              onClick: Ue
            }, null, 8, ["label", "loading"])) : G("", !0),
            (R = (E = e.state) == null ? void 0 : E.otherTerminals) != null && R.length ? (w(), ve(p(Zn), {
              key: 2,
              modelValue: null,
              options: e.state.otherTerminals,
              optionLabel: "label",
              optionValue: "id",
              placeholder: p(f)("切换终端"),
              "aria-label": p(f)("切换终端"),
              size: "small",
              "onUpdate:modelValue": v[0] || (v[0] = (Y) => e.controls.focusTerminal(Y))
            }, null, 8, ["options", "placeholder", "aria-label"])) : G("", !0)
          ])) : G("", !0),
          L.value || (U = l.value) != null && U.error ? (w(), T("p", Cv, x(P(L.value || l.value.error)), 1)) : G("", !0),
          a.value ? (w(), T(fe, { key: 2 }, [
            h("div", $v, [
              h("strong", null, [
                Ae(x(e.state.terminalName) + " ", 1),
                h("span", null, "· " + x(e.state.user), 1)
              ]),
              h("button", {
                class: "terminal-directory",
                disabled: !te.value,
                title: e.state.directory,
                onClick: v[1] || (v[1] = (Y) => Ge(e.state.directory))
              }, [
                h("span", null, x(p(f)("终端目录")), 1),
                h("code", null, x(e.state.directory), 1)
              ], 8, xv)
            ]),
            h("form", {
              class: "file-path",
              onSubmit: v[3] || (v[3] = Xt((Y) => Ge(c.value), ["prevent"]))
            }, [
              Q(p(en), {
                modelValue: c.value,
                "onUpdate:modelValue": v[2] || (v[2] = (Y) => c.value = Y),
                size: "small",
                "aria-label": p(f)("服务器目录路径"),
                placeholder: p(f)("输入目录路径"),
                spellcheck: "false"
              }, null, 8, ["modelValue", "aria-label", "placeholder"]),
              Q(p(pe), {
                type: "submit",
                label: p(f)("前往"),
                size: "small",
                severity: "secondary",
                outlined: "",
                disabled: !te.value || !c.value
              }, null, 8, ["label", "disabled"])
            ], 32),
            (V = l.value) != null && V.directory ? (w(), T("nav", {
              key: 0,
              ref_key: "breadcrumbNav",
              ref: g,
              class: "file-breadcrumbs",
              "aria-label": p(f)("当前目录")
            }, [
              (w(!0), T(fe, null, mt(ie.value, (Y, $e) => (w(), T(fe, {
                key: Y.path
              }, [
                $e > 1 ? (w(), T("span", Ov, "/")) : G("", !0),
                h("button", {
                  disabled: !te.value,
                  title: Y.path,
                  "aria-current": $e === ie.value.length - 1 ? "location" : void 0,
                  onClick: (qe) => Ge(Y.path)
                }, x(Y.name), 9, _v)
              ], 64))), 128))
            ], 8, Sv)) : G("", !0),
            h("div", Bv, [
              Q(p(pe), {
                label: p(f)("上一级"),
                size: "small",
                severity: "secondary",
                text: "",
                disabled: !te.value || ie.value.length < 2,
                onClick: v[4] || (v[4] = (Y) => Ge(ie.value.at(-2).path))
              }, null, 8, ["label", "disabled"]),
              Q(p(pe), {
                label: p(f)("主目录"),
                size: "small",
                severity: "secondary",
                text: "",
                disabled: !te.value || !((ee = l.value) != null && ee.home),
                onClick: v[5] || (v[5] = (Y) => Ge(l.value.home))
              }, null, 8, ["label", "disabled"]),
              Q(p(pe), {
                label: p(f)("刷新"),
                size: "small",
                severity: "secondary",
                text: "",
                disabled: !te.value,
                onClick: v[6] || (v[6] = (Y) => {
                  var $e;
                  return Ge((($e = l.value) == null ? void 0 : $e.directory) || e.state.directory);
                })
              }, null, 8, ["label", "disabled"]),
              h("label", Tv, [
                Xe(h("input", {
                  "onUpdate:modelValue": v[7] || (v[7] = (Y) => s.value = Y),
                  type: "checkbox"
                }, null, 512), [
                  [Qp, s.value]
                ]),
                Ae(x(p(f)("显示隐藏文件")), 1)
              ])
            ]),
            h("div", Iv, [
              Q(p(pe), {
                label: p(f)("上传文件"),
                size: "small",
                disabled: !ce.value,
                onClick: Tt
              }, null, 8, ["label", "disabled"]),
              h("input", {
                ref_key: "fileInput",
                ref: y,
                type: "file",
                hidden: "",
                onChange: Ro
              }, null, 544),
              Q(p(pe), {
                label: p(f)("新建文件夹"),
                size: "small",
                severity: "secondary",
                outlined: "",
                disabled: !ce.value,
                onClick: C
              }, null, 8, ["label", "disabled"])
            ]),
            (oe = (J = l.value) == null ? void 0 : J.entries) != null && oe.length ? (w(), T("div", Lv, [
              Q(p(en), {
                modelValue: d.value,
                "onUpdate:modelValue": v[8] || (v[8] = (Y) => d.value = Y),
                type: "search",
                size: "small",
                "aria-label": p(f)("在当前目录筛选"),
                placeholder: p(f)("筛选当前目录")
              }, null, 8, ["modelValue", "aria-label", "placeholder"]),
              h("span", null, x(A.value), 1)
            ])) : G("", !0),
            u.value.length ? (w(), T("ul", {
              key: 2,
              class: "file-list",
              "aria-label": p(f)("目录内容")
            }, [
              (w(!0), T(fe, null, mt(u.value, (Y) => (w(), T("li", {
                key: Y.name
              }, [
                Y.kind === "directory" ? (w(), T("button", {
                  key: 0,
                  class: "file-item folder-item",
                  disabled: !te.value,
                  title: Y.name,
                  onClick: ($e) => Ge(Fe(l.value.directory, Y.name))
                }, [
                  v[17] || (v[17] = h("span", {
                    class: "folder-mark",
                    "aria-hidden": "true"
                  }, null, -1)),
                  h("span", Ev, x(Y.name), 1),
                  v[18] || (v[18] = h("span", { "aria-hidden": "true" }, "›", -1))
                ], 8, Av)) : (w(), T("div", {
                  key: 1,
                  class: "file-item",
                  title: Y.name
                }, [
                  v[19] || (v[19] = h("span", {
                    class: "file-mark",
                    "aria-hidden": "true"
                  }, null, -1)),
                  h("span", Rv, x(Y.name), 1),
                  Y.kind === "file" ? (w(), T("span", Mv, x(De(Y.size)), 1)) : G("", !0),
                  Y.kind === "file" ? (w(), ve(p(pe), {
                    key: 1,
                    label: p(f)("下载"),
                    size: "small",
                    severity: "secondary",
                    text: "",
                    "aria-label": p(f)("下载 ") + Y.name,
                    disabled: !ce.value,
                    onClick: ($e) => m(Y)
                  }, null, 8, ["label", "aria-label", "disabled", "onClick"])) : G("", !0)
                ], 8, zv))
              ]))), 128))
            ], 8, Pv)) : (ae = l.value) != null && ae.directory && !l.value.loading ? (w(), T("p", Dv, x(d.value.trim() ? p(f)("当前目录没有匹配的项目。") : l.value.entries.length ? p(f)("此目录仅含隐藏项目。") : p(f)("这个目录是空的。")), 1)) : G("", !0)
          ], 64)) : G("", !0)
        ], 8, yv)) : G("", !0),
        (w(), ve(fn, {
          defer: "",
          to: "#aura-transfers"
        }, [
          h("section", {
            class: "file-dock",
            "aria-label": p(f)("文件传输")
          }, [
            Q(p(pe), {
              class: "file-dock-toggle",
              label: p(f)("传输"),
              size: "small",
              severity: "secondary",
              text: "",
              "aria-expanded": O.value,
              "aria-controls": "file-jobs",
              onClick: v[9] || (v[9] = (Y) => O.value = !O.value)
            }, {
              default: ue(() => [
                h("span", jv, x(O.value ? "⌄" : "›"), 1),
                v[20] || (v[20] = h("svg", {
                  viewBox: "0 0 24 24",
                  class: "wb-symbol",
                  "aria-hidden": "true",
                  width: "15",
                  height: "15",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  h("path", { d: "M7 3v16m-4-4 4 4 4-4m6 6V5m-4 4 4-4 4 4" })
                ], -1)),
                h("span", null, x(p(f)("传输")), 1),
                I.value ? (w(), T("span", Vv, x(I.value.toLocaleString(p(Ke))), 1)) : G("", !0)
              ]),
              _: 1
            }, 8, ["label", "aria-expanded"]),
            Xe(h("div", Nv, [
              r.size ? G("", !0) : (w(), T("p", Hv, x(p(f)("上传或下载时，可以在这里查看进度。")), 1)),
              (w(!0), T(fe, null, mt([...r.values()].reverse(), (Y) => (w(), T("article", {
                key: Y.id,
                class: "file-job"
              }, [
                h("div", Wv, [
                  h("strong", {
                    title: Y.name
                  }, x(Y.direction === "upload" ? p(f)("上传") : p(f)("下载")) + " · " + x(Y.name), 9, Kv),
                  h("code", {
                    title: Fe(Y.directory, Y.name)
                  }, x(Y.server) + " · " + x(Y.user) + " · " + x(Fe(Y.directory, Y.name)), 9, Uv)
                ]),
                h("div", Gv, [
                  Y.status === "running" && Y.size ? (w(), ve(p(ic), {
                    key: 0,
                    value: Math.floor(Y.transferred / Y.size * 100),
                    showValue: !1,
                    "aria-label": Y.name + p(f)(" 传输进度")
                  }, null, 8, ["value", "aria-label"])) : G("", !0),
                  h("small", null, [
                    Ae(x(W.value[Y.status]), 1),
                    Y.status === "running" && Y.size ? (w(), T(fe, { key: 0 }, [
                      Ae(" · " + x(De(Y.transferred)) + " / " + x(De(Y.size)), 1)
                    ], 64)) : G("", !0)
                  ]),
                  Y.error ? (w(), T("small", qv, x(P(Y.errorResponse || Y)), 1)) : G("", !0)
                ]),
                Y.status === "running" && !Y.released ? (w(), ve(p(pe), {
                  key: 0,
                  label: p(f)("取消传输"),
                  size: "small",
                  severity: "secondary",
                  text: "",
                  onClick: ($e) => tt(Y)
                }, null, 8, ["label", "onClick"])) : G("", !0)
              ]))), 128))
            ], 512), [
              [Ho, O.value]
            ])
          ], 8, Fv)
        ])),
        Q(p(mn), {
          visible: !!_.value,
          modal: "",
          closable: !q.value,
          dismissableMask: !1,
          header: ((he = _.value) == null ? void 0 : he.type) === "close" ? p(f)("关闭终端") : ((Be = _.value) == null ? void 0 : Be.type) === "conflict" ? _.value.version ? p(f)("目标目录已有同名文件") : p(f)("原文件已移除") : p(f)("新建文件夹"),
          style: { width: "min(30rem, 93vw)" },
          "onUpdate:visible": v[16] || (v[16] = (Y) => {
            Y || K();
          })
        }, {
          footer: ue(() => {
            var Y;
            return [
              ((Y = _.value) == null ? void 0 : Y.type) === "close" ? (w(), T(fe, { key: 0 }, [
                Q(p(pe), {
                  label: p(f)("保留终端"),
                  severity: "secondary",
                  text: "",
                  onClick: v[12] || (v[12] = ($e) => K())
                }, null, 8, ["label"]),
                Q(p(pe), {
                  label: p(f)("中断传输并关闭"),
                  severity: "danger",
                  onClick: v[13] || (v[13] = ($e) => K(!0))
                }, null, 8, ["label"])
              ], 64)) : _.value ? (w(), T(fe, { key: 1 }, [
                Q(p(pe), {
                  label: p(f)("取消"),
                  severity: "secondary",
                  text: "",
                  disabled: q.value,
                  onClick: v[14] || (v[14] = ($e) => K())
                }, null, 8, ["label", "disabled"]),
                _.value.type === "conflict" ? (w(), ve(p(pe), {
                  key: 0,
                  label: p(f)("覆盖原文件"),
                  severity: "danger",
                  outlined: "",
                  disabled: q.value || !_.value.version,
                  onClick: v[15] || (v[15] = ($e) => je(_.value.file, _.value.destination, _.value.name, _.value.version))
                }, null, 8, ["label", "disabled"])) : G("", !0),
                Q(p(pe), {
                  type: "submit",
                  form: "file-name-form",
                  label: _.value.type === "mkdir" ? p(f)("创建") : _.value.version ? p(f)("改名上传") : p(f)("上传"),
                  loading: q.value,
                  disabled: !j.value || _.value.type === "conflict" && _.value.version && j.value === _.value.name
                }, null, 8, ["label", "loading", "disabled"])
              ], 64)) : G("", !0)
            ];
          }),
          default: ue(() => {
            var Y;
            return [
              ((Y = _.value) == null ? void 0 : Y.type) === "close" ? (w(), T("p", Yv, x(p(f)("关闭 {0} 会中断正在进行的文件传输。", _.value.server)), 1)) : _.value ? (w(), T(fe, { key: 1 }, [
                h("p", Zv, [
                  Ae(x(_.value.destination.server) + " · " + x(_.value.destination.user), 1),
                  v[21] || (v[21] = h("br", null, null, -1)),
                  h("code", null, x(_.value.type === "conflict" ? Fe(_.value.destination.directory, _.value.name) : _.value.destination.directory), 1)
                ]),
                h("form", {
                  id: "file-name-form",
                  class: "file-dialog-field",
                  onSubmit: v[11] || (v[11] = Xt(($e) => _.value.type === "mkdir" ? D() : je(_.value.file, _.value.destination, j.value), ["prevent"]))
                }, [
                  h("label", Xv, x(_.value.type === "mkdir" ? p(f)("文件夹名称") : p(f)("另存的文件名")), 1),
                  Q(p(en), {
                    modelValue: j.value,
                    "onUpdate:modelValue": v[10] || (v[10] = ($e) => j.value = $e),
                    id: "file-new-name",
                    disabled: q.value,
                    autocomplete: "off"
                  }, null, 8, ["modelValue", "disabled"])
                ], 32)
              ], 64)) : G("", !0),
              F.value ? (w(), T("p", Jv, x(P(F.value)), 1)) : G("", !0)
            ];
          }),
          _: 1
        }, 8, ["visible", "closable", "header"])
      ], 64);
    };
  }
}, e1 = ["aria-label"], t1 = { class: "aura-monitor-heading" }, o1 = {
  key: 0,
  class: "aura-monitor-summary",
  "aria-live": "polite"
}, n1 = {
  key: 0,
  role: "status"
}, r1 = {
  key: 1,
  class: "aura-monitor-message error",
  role: "alert"
}, i1 = {
  key: 2,
  class: "aura-monitor-message",
  role: "status"
}, a1 = {
  key: 3,
  class: "aura-monitor-message"
}, l1 = { class: "aura-monitor-card-head" }, s1 = { class: "aura-monitor-server-title" }, d1 = { class: "aura-monitor-endpoint" }, u1 = { class: "monitor-collect-actions" }, c1 = { key: 0 }, f1 = {
  key: 0,
  class: "aura-monitor-message",
  role: "status"
}, p1 = {
  key: 1,
  class: "aura-monitor-message"
}, h1 = {
  key: 2,
  class: "aura-monitor-message",
  role: "status"
}, g1 = {
  key: 3,
  class: "aura-monitor-message error"
}, m1 = {
  key: 4,
  class: "aura-monitor-message"
}, b1 = { class: "aura-monitor-metrics" }, v1 = { class: "aura-monitor-metric" }, y1 = { class: "monitor-track" }, k1 = { class: "aura-monitor-metric" }, w1 = { class: "monitor-track" }, C1 = {
  key: 0,
  class: "aura-monitor-disk-summary"
}, $1 = { class: "monitor-track" }, x1 = ["title"], S1 = {
  key: 1,
  class: "aura-monitor-message"
}, O1 = { class: "aura-monitor-details" }, _1 = { class: "monitor-expand-label" }, B1 = { class: "monitor-collapse-label" }, T1 = { class: "aura-monitor-metrics" }, I1 = { class: "aura-monitor-metric" }, L1 = { class: "monitor-track" }, P1 = { class: "aura-monitor-metric monitor-load" }, A1 = {
  key: 0,
  class: "aura-monitor-section"
}, E1 = { class: "monitor-track" }, z1 = { class: "aura-monitor-io" }, R1 = { class: "aura-monitor-system" }, M1 = { class: "aura-monitor-card-foot" }, D1 = {
  key: 6,
  class: "aura-monitor-check-time"
}, F1 = {
  __name: "Monitor",
  props: {
    controls: { type: Object, required: !0 },
    visible: { type: Boolean, default: !1 }
  },
  setup(e) {
    const t = e, o = /* @__PURE__ */ ne([]), n = /* @__PURE__ */ ne(!1), r = /* @__PURE__ */ ne(null), i = (A) => A == null ? "—" : Number(A).toLocaleString(Ke.value), a = be(() => {
      const A = o.value.length, P = i(A);
      return Ke.value === "en-US" && A === 1 ? f("{0} 台服务器 · 已连接自动采集（单数）", P) : f("{0} 台服务器 · 已连接自动采集", P);
    });
    function l(A) {
      return Ke.value === "en-US" && A === 1 ? f("{0} 个挂载点（单数）", i(A)) : f("{0} 个挂载点", i(A));
    }
    function s(A) {
      var P, I;
      return ((P = window.workbenchServiceText) == null ? void 0 : P.call(window, A, "error", Ke.value)) || ((I = window.workbenchServiceText) == null ? void 0 : I.call(window, A, "message", Ke.value)) || A.error || A.message || "";
    }
    const d = be(() => r.value && (s(r.value) || f("读取服务器监控失败"))), u = be(() => o.value.filter((A) => A.status === "online").length), c = be(() => o.value.filter((A) => A.refreshing).length), g = be(() => o.value.filter((A) => !["online", "unsupported", "loading", "idle", "waiting"].includes(A.status)).length);
    let y = null, O = null, L = !1;
    async function _(A = !1, P = null) {
      if (!t.visible) return;
      if (O) {
        if (!P) return;
        O.abort();
      }
      clearTimeout(y);
      const I = new AbortController();
      O = I, n.value = !0;
      let te = 15e3, ce = !1;
      try {
        const ie = await t.controls.request("monitor?progressive=1" + (A ? "&poll=1" : ""), P ? { server: P.id } : void 0, I.signal);
        if (I.signal.aborted) return;
        o.value = ie.servers || [], r.value = null, ce = !!ie.refreshing, te = ce ? 500 : 15e3, n.value = ce;
      } catch (ie) {
        I.signal.aborted || (r.value = ie || {}, n.value = !1);
      } finally {
        O === I && (O = null), !L && t.visible && !I.signal.aborted && (y = setTimeout(() => void _(ce), te));
      }
    }
    function j(A) {
      if (!Number.isFinite(A) || A <= 0) return "0 B";
      const P = ["B", "KB", "MB", "GB", "TB"], I = Math.max(0, Math.min(Math.floor(Math.log(A) / Math.log(1024)), P.length - 1)), te = I ? 1 : 0;
      return `${(A / 1024 ** I).toLocaleString(Ke.value, { minimumFractionDigits: te, maximumFractionDigits: te })} ${P[I]}`;
    }
    function F(A) {
      return (A.disks || []).reduce((P, I) => !P || I.percent > P.percent ? I : P, null);
    }
    function q(A) {
      return `${j(A)}/s`;
    }
    function B(A) {
      const P = Math.max(0, Number(A) || 0), I = Math.floor(P / 86400), te = Math.floor(P % 86400 / 3600), ce = Math.floor(P % 3600 / 60), ie = i(I), re = i(te), me = i(ce);
      if (Ke.value === "en-US") {
        const Ue = f("天缩写"), Re = f("小时缩写"), De = f("分钟缩写");
        return I ? `${ie}${Ue}${te ? ` ${re}${Re}` : ""}` : te ? `${re}${Re}${ce ? ` ${me}${De}` : ""}` : `${me}${De}`;
      }
      return I ? f("{0} 天 {1} 小时", ie, re) : te ? f("{0} 小时 {1} 分钟", re, me) : f("{0} 分钟", me);
    }
    function M(A) {
      return `${Math.max(0, Math.min(100, Number(A) || 0)).toFixed(0)}%`;
    }
    function H(A) {
      return {
        idle: f("未采集"),
        waiting: f("等待终端空闲"),
        loading: f("正在采集"),
        online: f("采集正常"),
        connection_error: f("连接失败"),
        authentication_error: f("认证失败"),
        host_key_error: f("指纹待确认"),
        collection_error: f("采集失败"),
        unsupported: f("暂不支持")
      }[A] || f("采集失败");
    }
    function $(A) {
      return A === "online" ? "success" : ["unsupported", "loading", "idle", "waiting"].includes(A) ? "secondary" : "danger";
    }
    function z(A) {
      if (!A) return "—";
      const P = new Date(A);
      return Number.isNaN(P.getTime()) ? A : P.toLocaleString(Ke.value);
    }
    async function Z(A) {
      !A.connected && A.kind === "nested" ? (await W(A), _(!1)) : await _(!1, A);
    }
    async function W(A) {
      var P, I;
      if (A.connected && A.terminal) {
        t.controls.focusTerminal(A.terminal);
        return;
      }
      A.connection && ((I = (P = t.controls).focusConnection) != null && I.call(P, A.connection) || await t.controls.connect(A.connection));
    }
    return Me(() => t.visible, (A) => {
      clearTimeout(y), O == null || O.abort(), O = null, n.value = !1, A && _();
    }, { immediate: !0 }), wn(() => {
      L = !0, clearTimeout(y), O == null || O.abort();
    }), (A, P) => (w(), T("section", {
      class: "aura-monitor",
      "aria-label": p(f)("服务器监控")
    }, [
      h("header", t1, [
        h("div", null, [
          h("strong", null, x(p(f)("服务器监控")), 1),
          h("small", null, x(a.value), 1)
        ]),
        Q(p(pe), {
          label: p(f)("刷新已连接"),
          size: "small",
          severity: "secondary",
          text: "",
          loading: n.value,
          onClick: P[0] || (P[0] = (I) => _(!1))
        }, null, 8, ["label", "loading"])
      ]),
      r.value ? G("", !0) : (w(), T("div", o1, [
        h("span", null, [
          P[1] || (P[1] = h("i", { class: "monitor-dot online" }, null, -1)),
          Ae(x(p(f)("正常")) + " " + x(i(u.value)), 1)
        ]),
        h("span", null, [
          P[2] || (P[2] = h("i", { class: "monitor-dot failed" }, null, -1)),
          Ae(x(p(f)("采集异常")) + " " + x(i(g.value)), 1)
        ]),
        c.value ? (w(), T("span", n1, x(p(f)("正在采集 {0} 台", i(c.value))), 1)) : G("", !0)
      ])),
      r.value ? (w(), T("p", r1, [
        Ae(x(d.value), 1),
        o.value.length ? (w(), T(fe, { key: 0 }, [
          Ae(x(p(f)("。以下为上次检查结果，状态待确认。")), 1)
        ], 64)) : G("", !0)
      ])) : n.value && !o.value.length ? (w(), T("p", i1, x(p(f)("正在采集服务器指标…")), 1)) : o.value.length ? G("", !0) : (w(), T("p", a1, x(p(f)("暂无已保存的服务器连接。")), 1)),
      (w(!0), T(fe, null, mt(o.value, (I) => {
        var te, ce, ie;
        return w(), T("article", {
          key: I.id,
          class: "aura-monitor-card"
        }, [
          h("header", l1, [
            h("div", s1, [
              h("strong", null, x(I.name), 1),
              Q(p(ll), {
                value: r.value ? p(f)("状态待确认") : I.refreshing ? p(f)("正在采集") : I.waiting ? p(f)("终端忙碌") : I.connected ? H(I.status) : p(f)("未连接"),
                severity: r.value ? "warn" : I.refreshing ? "info" : !I.connected || I.waiting ? "secondary" : $(I.status)
              }, null, 8, ["value", "severity"])
            ]),
            I.connection ? (w(), ve(p(pe), {
              key: 0,
              label: p(f)("终端"),
              size: "small",
              severity: "secondary",
              text: "",
              "aria-label": p(f)("打开 {0} 的终端", I.name),
              onClick: (re) => W(I)
            }, null, 8, ["label", "aria-label", "onClick"])) : G("", !0)
          ]),
          h("p", d1, [
            Ae(x(I.host), 1),
            I.port ? (w(), T(fe, { key: 0 }, [
              Ae(":" + x(I.port), 1)
            ], 64)) : G("", !0),
            I.user ? (w(), T(fe, { key: 1 }, [
              Ae(" · " + x(I.user), 1)
            ], 64)) : G("", !0)
          ]),
          h("div", u1, [
            Q(p(pe), {
              label: !I.connected && I.kind === "nested" ? p(f)("连接并采集") : p(f)("手动采集"),
              size: "small",
              severity: "secondary",
              outlined: "",
              disabled: I.refreshing || I.waiting || !I.connection,
              onClick: (re) => Z(I)
            }, null, 8, ["label", "disabled", "onClick"]),
            I.connected ? G("", !0) : (w(), T("small", c1, x(p(f)("自动采集已暂停")), 1))
          ]),
          I.waiting ? (w(), T("p", f1, x(p(f)("终端正在执行命令或传输文件，空闲后自动采集。")), 1)) : G("", !0),
          !I.connected && I.kind === "nested" ? (w(), T("p", p1, x(p(f)("连接目标机并按提示完成跳板机认证后采集。")), 1)) : G("", !0),
          I.refreshing ? (w(), T("p", h1, x(I.sampledAt ? p(f)("正在刷新，下方为上次采集结果。") : p(f)("正在连接并采集指标…")), 1)) : G("", !0),
          I.error || I.message ? (w(), T("p", g1, x(s(I)), 1)) : G("", !0),
          ["online", "unsupported", "loading", "idle", "waiting"].includes(I.status) ? G("", !0) : (w(), T("p", m1, x(I.lastSampledAt ? p(f)("上次成功采集 ") + z(I.lastSampledAt) : p(f)("尚无成功采集记录。")), 1)),
          I.status === "online" ? (w(), T(fe, { key: 5 }, [
            h("div", b1, [
              h("div", v1, [
                h("div", null, [
                  P[3] || (P[3] = h("span", null, "CPU", -1)),
                  h("b", null, x(M(I.cpuPercent)), 1)
                ]),
                h("div", y1, [
                  h("i", {
                    style: Gt({ width: M(I.cpuPercent) })
                  }, null, 4)
                ]),
                h("small", null, x(i(I.cpuCores)) + " vCPU", 1)
              ]),
              h("div", k1, [
                h("div", null, [
                  h("span", null, x(p(f)("内存")), 1),
                  h("b", null, x(M(I.memoryPercent)), 1)
                ]),
                h("div", w1, [
                  h("i", {
                    class: "memory",
                    style: Gt({ width: M(I.memoryPercent) })
                  }, null, 4)
                ]),
                h("small", null, x(j(I.memoryUsed)) + " / " + x(j(I.memoryTotal)), 1)
              ])
            ]),
            F(I) ? (w(), T("div", C1, [
              h("div", null, [
                h("span", null, x(p(f)("磁盘")), 1),
                h("b", null, x(M(F(I).percent)), 1)
              ]),
              h("div", $1, [
                h("i", {
                  class: et({ warning: F(I).percent >= 80 }),
                  style: Gt({ width: M(F(I).percent) })
                }, null, 6)
              ]),
              h("small", {
                title: F(I).mount
              }, x(p(f)("已采集分区中最高 ·")) + " " + x(F(I).mount), 9, x1)
            ])) : (w(), T("p", S1, x(p(f)("磁盘数据暂不可用")), 1)),
            h("details", O1, [
              h("summary", null, [
                h("span", _1, x(p(f)("更多指标")), 1),
                h("span", B1, x(p(f)("收起详情")), 1)
              ]),
              h("div", T1, [
                h("div", I1, [
                  h("div", null, [
                    P[4] || (P[4] = h("span", null, "Swap", -1)),
                    h("b", null, x(M(I.swapPercent)), 1)
                  ]),
                  h("div", L1, [
                    h("i", {
                      class: "swap",
                      style: Gt({ width: M(I.swapPercent) })
                    }, null, 4)
                  ]),
                  h("small", null, x(j(I.swapUsed)) + " / " + x(j(I.swapTotal)), 1)
                ]),
                h("div", P1, [
                  h("div", null, [
                    h("span", null, x(p(f)("系统负载")), 1),
                    h("b", null, x(((te = I.load) == null ? void 0 : te[0]) ?? "—"), 1)
                  ]),
                  h("small", null, x(p(f)("1 / 5 / 15 分钟")), 1),
                  h("strong", null, x(((ce = I.load) == null ? void 0 : ce.join(" / ")) || "—"), 1)
                ])
              ]),
              (ie = I.disks) != null && ie.length ? (w(), T("section", A1, [
                h("header", null, [
                  h("strong", null, x(p(f)("磁盘分区")), 1),
                  h("small", null, x(l(I.disks.length)), 1)
                ]),
                (w(!0), T(fe, null, mt(I.disks, (re) => (w(), T("div", {
                  key: re.mount,
                  class: "aura-monitor-disk"
                }, [
                  h("div", null, [
                    h("b", null, x(re.mount), 1),
                    h("span", null, x(j(re.used)) + " / " + x(j(re.total)), 1),
                    h("strong", null, x(re.percent) + "%", 1)
                  ]),
                  h("div", E1, [
                    h("i", {
                      class: et({ warning: re.percent >= 80 }),
                      style: Gt({ width: M(re.percent) })
                    }, null, 6)
                  ])
                ]))), 128))
              ])) : G("", !0),
              h("div", z1, [
                h("div", null, [
                  h("span", null, x(p(f)("↓ 网络接收")), 1),
                  h("b", null, x(q(I.networkRxRate)), 1),
                  h("small", null, x(p(f)("累计")) + " " + x(j(I.networkRxBytes)), 1)
                ]),
                h("div", null, [
                  h("span", null, x(p(f)("↑ 网络发送")), 1),
                  h("b", null, x(q(I.networkTxRate)), 1),
                  h("small", null, x(p(f)("累计")) + " " + x(j(I.networkTxBytes)), 1)
                ]),
                h("div", null, [
                  h("span", null, x(p(f)("磁盘读取")), 1),
                  h("b", null, x(q(I.diskReadRate)), 1)
                ]),
                h("div", null, [
                  h("span", null, x(p(f)("磁盘写入")), 1),
                  h("b", null, x(q(I.diskWriteRate)), 1)
                ])
              ]),
              h("div", R1, [
                h("span", null, x(p(f)("运行")) + " " + x(B(I.uptimeSeconds)), 1),
                h("span", null, x(I.os), 1),
                h("span", null, x(p(f)("进程")) + " " + x(i(I.processes)), 1),
                h("span", null, "TCP " + x(i(I.tcpConnections)), 1)
              ]),
              h("footer", M1, x(p(f)("内核")) + " " + x(I.kernel) + " " + x(p(f)("· 采集")) + " " + x(z(I.sampledAt)), 1)
            ])
          ], 64)) : G("", !0),
          I.checkedAt ? (w(), T("p", D1, x(p(f)("最近检查")) + " " + x(z(I.checkedAt)), 1)) : G("", !0)
        ]);
      }), 128))
    ], 8, e1));
  }
}, ac = (e) => e.replace(/[A-Z]/g, (t) => t.toLowerCase());
function* lc(e, t) {
  const o = ac(e);
  for (let n = o.indexOf(t); n !== -1; n = o.indexOf(t, n + t.length)) yield n;
}
function* j1(e) {
  var r, i, a, l;
  const t = e.buffer.active;
  let o = [], n = "";
  for (let s = 0; s < t.length; s++) {
    const d = t.getLine(s);
    if (!d) continue;
    !d.isWrapped && o.length && (yield { batch: o, str: n }, o = [], n = "");
    const u = !!((r = t.getLine(s + 1)) != null && r.isWrapped);
    let c = d.translateToString(!u);
    u && ((i = d.getCell(d.length - 1)) == null ? void 0 : i.getChars()) === "" && ((l = (a = t.getLine(s + 1)) == null ? void 0 : a.getCell(0)) == null ? void 0 : l.getWidth()) === 2 && (c = c.trimEnd()), o.push({ row: s, line: d, start: n.length, end: n.length + c.length }), n += c;
  }
  o.length && (yield { batch: o, str: n });
}
function V1(e, t, o, n, r) {
  const i = lc(t, o);
  let a = i.next().value, l = -1;
  if (a !== void 0)
    for (const s of e) {
      if (a >= s.end) continue;
      let d = s.start;
      for (let u = 0; u < s.line.length && d < s.end; u++) {
        const c = s.line.getCell(u);
        if (!c || !c.getWidth()) continue;
        const g = d + (c.getChars() || " ").length;
        for (; g > a; ) {
          const y = s.row * n + u;
          if (l < 0 && (l = y), g < a + o.length) break;
          if (r.push({ x: l % n, y: Math.floor(l / n), length: y + c.getWidth() - l }), l = -1, a = i.next().value, a === void 0) return;
        }
        d = g;
      }
    }
}
function N1(e, t, o) {
  const n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = new Range();
  let i = n.nextNode(), a = 0, l = !1;
  for (; i; ) {
    const s = a + i.length;
    if (!l && t >= a && t < s && (r.setStart(i, t - a), l = !0), l && t + o <= s)
      return r.setEnd(i, t + o - a), r;
    a = s, i = n.nextNode();
  }
}
function H1(e, t) {
  var r, i;
  if (!e || !t) return [];
  const o = ac(t), n = [];
  if (e.sample)
    for (const a of e.sample.querySelectorAll("p"))
      for (const l of lc(a.textContent, o)) {
        const s = N1(a, l, t.length);
        s && n.push({ range: s, row: a });
      }
  else if ((i = (r = e.terminal) == null ? void 0 : r.buffer) != null && i.active) {
    const a = e.terminal;
    for (const { str: l, batch: s } of j1(a)) V1(s, l, o, a.cols, n);
  }
  return n;
}
function dl(e) {
  var t, o, n;
  e && (e.sample ? ((o = (t = globalThis.CSS) == null ? void 0 : t.highlights) == null || o.delete("lumen-hit"), e.sample.querySelectorAll(".lumen-hit").forEach((r) => r.classList.remove("lumen-hit"))) : (n = e.terminal) == null || n.clearSelection());
}
function nd(e, t) {
  var n;
  if (dl(e), !t) return;
  if (e.sample) {
    const r = e.sample, i = t.range;
    (n = globalThis.CSS) != null && n.highlights && globalThis.Highlight && CSS.highlights.set("lumen-hit", new Highlight(i)), t.row.classList.add("lumen-hit");
    const a = i.getBoundingClientRect();
    r.scrollTop += a.y - r.getBoundingClientRect().y - r.clientHeight * 0.42;
    return;
  }
  const o = e.terminal;
  o.scrollToLine(Math.max(0, t.y - Math.floor(o.rows * 0.42))), o.select(t.x, t.y, t.length);
}
function W1(e) {
  var t;
  dl(e), e != null && e.sample ? e.sample.scrollTop = e.sample.scrollHeight : (t = e == null ? void 0 : e.terminal) == null || t.scrollToBottom();
}
const K1 = ["aria-label"], U1 = { for: "output-query" }, G1 = { class: "output-query-wrap" }, q1 = ["placeholder", "aria-label"], Y1 = { "aria-live": "polite" }, Z1 = { class: "output-actions" }, X1 = ["disabled", "aria-label", "title"], J1 = ["disabled", "aria-label", "title"], Q1 = ["aria-label", "title"], ey = {
  __name: "OutputSearch",
  props: { controls: Object, state: Object },
  setup(e) {
    const t = e, o = /* @__PURE__ */ ne(""), n = /* @__PURE__ */ ne(null), r = /* @__PURE__ */ ne(!1), i = /* @__PURE__ */ Gr([]), a = /* @__PURE__ */ ne(-1), l = (M) => M.toLocaleString(Ke.value);
    let s, d = 0, u, c, g;
    function y() {
      cancelAnimationFrame(d), u == null || u.dispose(), u = null, c == null || c.dispose(), c = null, clearTimeout(g), g = null, i.value.length && dl(s), o.value = "", i.value = [], a.value = -1;
    }
    function O(M = !1, H = !0) {
      const $ = s;
      y(), s = null, r.value = !1, wt(() => {
        var z, Z, W;
        !$ || !((z = t.state) != null && z.workspace) || $.id !== ((Z = t.state) == null ? void 0 : Z.terminalId) || (M && W1($), H && ((W = $.terminal) == null || W.focus()));
      });
    }
    function L(M = !0) {
      var $;
      if (cancelAnimationFrame(d), !r.value) return;
      if ((($ = t.controls.outputFrame()) == null ? void 0 : $.terminal) !== (s == null ? void 0 : s.terminal)) {
        O(!1, !1);
        return;
      }
      const H = H1(s, o.value);
      a.value = H.length ? M ? H.length - 1 : Math.min(H.length - 1, Math.max(0, a.value)) : -1, i.value = H, nd(s, H[a.value]);
    }
    function _() {
      cancelAnimationFrame(d), d = requestAnimationFrame(() => L());
    }
    function j(M) {
      if (!r.value || !o.value) return;
      const H = i.value.length;
      H && (a.value = (a.value + M + H) % H, nd(s, i.value[a.value]));
    }
    async function F() {
      var H, $, z, Z, W, A, P;
      const M = t.controls.outputFrame();
      if (!(!M || !((H = t.state) != null && H.workspace))) {
        if (!r.value) {
          s = M, r.value = !0;
          const I = () => {
            !o.value || g || (g = setTimeout(() => {
              g = null, !(!r.value || !o.value) && (cancelAnimationFrame(d), d = requestAnimationFrame(() => L(!1)));
            }, 180));
          };
          u = (z = ($ = s.terminal) == null ? void 0 : $.onWriteParsed) == null ? void 0 : z.call($, I), c = (W = (Z = s.terminal) == null ? void 0 : Z.onResize) == null ? void 0 : W.call(Z, I);
        }
        await wt(), (A = n.value) == null || A.focus(), (P = n.value) == null || P.select();
      }
    }
    function q(M) {
      M.target.closest(".terminal-card.focused .find-output") && F();
    }
    function B(M) {
      var H;
      !((H = t.state) != null && H.workspace) || M.isComposing || M.defaultPrevented || document.querySelector("dialog[open],.p-dialog,.p-popover") || (M.ctrlKey || M.metaKey) && M.shiftKey && M.key.toLowerCase() === "f" && !M.target.closest("input,textarea,[contenteditable=true],.xterm-host") && (M.preventDefault(), F());
    }
    return Me(() => {
      var M, H;
      return [(M = t.state) == null ? void 0 : M.terminalId, (H = t.state) == null ? void 0 : H.workspace];
    }, () => {
      var M, H, $;
      r.value && (!((M = t.state) != null && M.workspace) || (s == null ? void 0 : s.id) !== ((H = t.state) == null ? void 0 : H.terminalId) || (($ = t.controls.outputFrame()) == null ? void 0 : $.terminal) !== (s == null ? void 0 : s.terminal)) && O(!1, !1);
    }), kn(() => {
      document.addEventListener("click", q), document.addEventListener("keydown", B);
    }), wn(() => {
      document.removeEventListener("click", q), document.removeEventListener("keydown", B), y();
    }), (M, H) => r.value ? (w(), T("div", {
      key: 0,
      class: "output-bar",
      role: "search",
      "aria-label": p(f)("当前终端输出"),
      onKeydown: H[6] || (H[6] = Gn(Xt(($) => O(), ["stop", "prevent"]), ["esc"]))
    }, [
      h("label", U1, x(p(f)("终端")) + " " + x(e.state.selectedOrdinal), 1),
      h("div", G1, [
        Xe(h("input", {
          id: "output-query",
          ref_key: "input",
          ref: n,
          type: "search",
          autocomplete: "off",
          autocorrect: "off",
          spellcheck: "false",
          autocapitalize: "off",
          "onUpdate:modelValue": H[0] || (H[0] = ($) => o.value = $),
          placeholder: p(f)("仅查找当前窗口的输出"),
          "aria-label": p(f)("查找当前窗口的输出"),
          maxlength: "160",
          onInput: _,
          onKeydown: H[1] || (H[1] = Gn(Xt(($) => !$.isComposing && j($.shiftKey ? -1 : 1), ["prevent"]), ["enter"]))
        }, null, 40, q1), [
          [Un, o.value]
        ]),
        h("output", Y1, x(o.value ? i.value.length ? l(a.value + 1) + " / " + l(i.value.length) : p(f)("无结果") : ""), 1)
      ]),
      h("div", Z1, [
        h("button", {
          type: "button",
          disabled: !i.value.length,
          "aria-label": p(f)("上一处"),
          title: p(f)("上一处 · Shift + Enter"),
          onClick: H[2] || (H[2] = ($) => j(-1))
        }, [...H[7] || (H[7] = [
          h("svg", { viewBox: "0 0 24 24" }, [
            h("path", { d: "m5 15 7-7 7 7" })
          ], -1)
        ])], 8, X1),
        h("button", {
          type: "button",
          disabled: !i.value.length,
          "aria-label": p(f)("下一处"),
          title: p(f)("下一处 · Enter"),
          onClick: H[3] || (H[3] = ($) => j(1))
        }, [...H[8] || (H[8] = [
          h("svg", { viewBox: "0 0 24 24" }, [
            h("path", { d: "m5 9 7 7 7-7" })
          ], -1)
        ])], 8, J1)
      ]),
      h("button", {
        type: "button",
        class: "output-tail",
        onClick: H[4] || (H[4] = ($) => O(!0))
      }, x(p(f)("回末行")), 1),
      h("button", {
        type: "button",
        "aria-label": p(f)("关闭输出查找"),
        title: p(f)("关闭 · Esc"),
        onClick: H[5] || (H[5] = ($) => O())
      }, [...H[9] || (H[9] = [
        h("svg", { viewBox: "0 0 24 24" }, [
          h("path", { d: "M6 6l12 12M6 18 18 6" })
        ], -1)
      ])], 8, Q1)
    ], 40, K1)) : G("", !0);
  }
}, ty = ["title", "aria-label"], oy = ["aria-label", "placeholder"], ny = ["disabled"], ry = { class: "desk-list" }, iy = ["onClick"], ay = {
  viewBox: "0 0 32 28",
  width: "32",
  height: "28",
  "aria-hidden": "true"
}, ly = ["d"], sy = ["onClick"], dy = {
  key: 0,
  class: "desk-empty"
}, uy = { key: 0 }, cy = ["onUpdate:modelValue", "disabled", "aria-label"], fy = { value: "" }, py = ["value"], hy = {
  key: 0,
  role: "status"
}, gy = { class: "desk-actions" }, my = ["disabled"], by = {
  key: 2,
  class: "error",
  role: "alert"
}, vy = {
  __name: "SavedLayouts",
  props: { controls: Object, state: Object },
  setup(e) {
    const t = e, o = /* @__PURE__ */ ne(!1), n = /* @__PURE__ */ ne(""), r = /* @__PURE__ */ ne(""), i = /* @__PURE__ */ ne(null), a = /* @__PURE__ */ ne([]), l = /* @__PURE__ */ ne(null), s = document.documentElement.hasAttribute("data-offline-sample") ? "ssh-workbench.meridian-preview.desks.v1" : "ssh-workbench.desks.v1", d = be(() => ({ auto: f("平铺"), columns: f("左右分屏"), rows: f("上下分屏"), floating: f("自由布局"), tabs: f("标签") }));
    function u($) {
      const z = $.toLocaleString(Ke.value);
      return Ke.value === "en-US" && $ === 1 ? f("{0} 个窗口（单数）", z) : f("{0} 个窗口", z);
    }
    function c($) {
      var z;
      return typeof $ == "string" ? f($) : ((z = window.workbenchServiceText) == null ? void 0 : z.call(window, $, "error", Ke.value)) || $.message;
    }
    const g = /* @__PURE__ */ ne([]);
    function y($) {
      if (!$ || typeof $.name != "string" || !$.name.trim() || $.name.length > 28 || !Object.hasOwn(d.value, $.mode) || !Array.isArray($.refs) || !$.refs.length || $.refs.length > 12 || !Number.isInteger($.active) || $.active < 0 || $.active >= $.refs.length || !$.refs.every((W) => typeof W == "string" && W.length > 0 && W.length <= 255) || !Array.isArray($.groups) || !Array.isArray($.positions) || $.groups.length > 12 || $.positions.length > $.refs.length || !$.positions.every((W) => !W || Array.isArray(W) && W.length === 4 && W.every(Number.isFinite))) return !1;
      const z = /* @__PURE__ */ new Set();
      function Z(W, A) {
        return A > 12 ? !1 : Number.isInteger(W) && W >= 0 && W < $.refs.length && !z.has(W) ? (z.add(W), !0) : W && typeof W == "object" && ["rows", "columns"].includes(W.axis) && W.ratio > 0 && W.ratio < 1 && Number.isFinite(W.ratio) && Z(W.first, A + 1) && Z(W.second, A + 1);
      }
      return $.groups.every((W) => W && typeof W == "object" && Z(W, 0));
    }
    function O() {
      n.value = "", i.value = null, l.value = null, r.value = "", o.value = !0;
      try {
        const $ = JSON.parse(localStorage.getItem(s) || "[]");
        if (!Array.isArray($) || !$.every(y)) throw Error();
        g.value = $;
      } catch {
        r.value = "浏览器未能读取本机布局，请检查本地存储设置。";
      }
    }
    function L($) {
      try {
        return localStorage.setItem(s, JSON.stringify($)), g.value = $, r.value = "", !0;
      } catch {
        return r.value = "无法保存到本浏览器。请确认本地存储可用。", !1;
      }
    }
    function _() {
      const $ = n.value.trim();
      if ($) {
        if (g.value.some((z) => z.name === $)) {
          r.value = "已经有同名布局，请换个名称。";
          return;
        }
        try {
          const z = { name: $, ...t.controls.captureArrangement() };
          if (!y(z)) {
            r.value = "当前布局无法保存。请核对打开的终端。";
            return;
          }
          L([z, ...g.value]) && (n.value = "");
        } catch (z) {
          r.value = z;
        }
      }
    }
    function j($) {
      if (l.value !== $) {
        l.value = $;
        return;
      }
      L(g.value.filter((z) => z !== $)) && (l.value = null);
    }
    function F($) {
      return t.controls.arrangementOptions($);
    }
    const q = be(() => {
      var $;
      return !i.value || !(($ = t.state) != null && $.sessionIndex) ? [] : (Ke.value, i.value.refs.map((z) => F(z)));
    });
    function B($) {
      i.value = $, r.value = "", l.value = null, a.value = q.value.map(({ choices: z }, Z) => z.length === 1 && $.refs.filter((W) => W === $.refs[Z]).length === 1 ? z[0].value : "");
    }
    const M = be(() => i.value && a.value.length === i.value.refs.length && a.value.every(($, z) => {
      var Z;
      return $ && ((Z = q.value[z]) == null ? void 0 : Z.choices.some((W) => W.value === $));
    }) && new Set(a.value).size === a.value.length);
    function H() {
      if (M.value)
        try {
          t.controls.applyArrangement(i.value, a.value), o.value = !1;
        } catch ($) {
          r.value = $;
        }
    }
    return Me(() => {
      var $;
      return ($ = t.state) == null ? void 0 : $.loggedIn;
    }, ($) => {
      $ || (o.value = !1);
    }), ($, z) => {
      var Z;
      return w(), T(fe, null, [
        (Z = e.state) != null && Z.loggedIn ? (w(), T("button", {
          key: 0,
          class: "desk-trigger",
          type: "button",
          title: p(f)("常用布局"),
          "aria-label": p(f)("常用布局"),
          onClick: O
        }, [...z[3] || (z[3] = [
          h("svg", {
            viewBox: "0 0 24 24",
            width: "19",
            height: "19",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.75",
            "stroke-linejoin": "round"
          }, [
            h("rect", {
              x: "3",
              y: "4",
              width: "18",
              height: "16",
              rx: "3"
            }),
            h("path", { d: "M10 4v16m0-8h11" })
          ], -1)
        ])], 8, ty)) : G("", !0),
        Q(p(mn), {
          visible: o.value,
          "onUpdate:visible": z[2] || (z[2] = (W) => o.value = W),
          modal: "",
          header: i.value ? p(f)("恢复 · ") + i.value.name : p(f)("常用布局"),
          class: "lumen-desks",
          style: { width: "min(475px,94vw)" },
          draggable: !1
        }, {
          default: ue(() => {
            var W;
            return [
              i.value ? (w(), T(fe, { key: 1 }, [
                h("p", null, x(p(f)("只重排已打开的会话，不连接服务器，不发命令。请核对要接收输入的窗口。")), 1),
                (w(!0), T(fe, null, mt(q.value, (A, P) => (w(), T("label", {
                  class: "desk-bind",
                  key: P
                }, [
                  h("span", null, [
                    Ae(x(P + 1) + " · " + x(A.title) + " ", 1),
                    P === i.value.active ? (w(), T("b", uy, x(p(f)("输入目标")), 1)) : G("", !0)
                  ]),
                  Xe(h("select", {
                    "onUpdate:modelValue": (I) => a.value[P] = I,
                    disabled: !A.choices.length,
                    "aria-label": p(f)("窗口 ") + (P + 1)
                  }, [
                    h("option", fy, x(A.choices.length ? p(f)("请选择会话") : p(f)("没有匹配会话，请先手动打开")), 1),
                    (w(!0), T(fe, null, mt(A.choices, (I) => (w(), T("option", {
                      key: I.value,
                      value: I.value
                    }, x(I.label), 9, py))), 128))
                  ], 8, cy), [
                    [eh, a.value[P]]
                  ])
                ]))), 128)),
                a.value.every(Boolean) && !M.value ? (w(), T("p", hy, x(p(f)("每个窗口需要匹配不同的有效会话。")), 1)) : G("", !0),
                h("div", gy, [
                  h("button", {
                    type: "button",
                    onClick: z[1] || (z[1] = (A) => {
                      i.value = null, r.value = "";
                    })
                  }, x(p(f)("返回")), 1),
                  h("button", {
                    type: "button",
                    class: "primary",
                    disabled: !M.value,
                    onClick: H
                  }, x(p(f)("恢复布局")), 9, my)
                ])
              ], 64)) : (w(), T(fe, { key: 0 }, [
                h("p", null, x(p(f)("仅在本浏览器保存布局和连接引用，不保存密码、命令或终端输出。")), 1),
                h("form", {
                  class: "desk-save",
                  onSubmit: Xt(_, ["prevent"])
                }, [
                  Xe(h("input", {
                    "aria-label": p(f)("布局名称"),
                    placeholder: p(f)("例如：发布与日志"),
                    "onUpdate:modelValue": z[0] || (z[0] = (A) => n.value = A),
                    maxlength: "28",
                    autocomplete: "off",
                    required: ""
                  }, null, 8, oy), [
                    [Un, n.value]
                  ]),
                  h("button", {
                    class: "primary",
                    type: "submit",
                    disabled: !n.value.trim() || !((W = e.state) != null && W.terminalCount)
                  }, x(p(f)("保存当前布局")), 9, ny)
                ], 32),
                h("ul", ry, [
                  (w(!0), T(fe, null, mt(g.value, (A) => (w(), T("li", {
                    key: A.name
                  }, [
                    h("button", {
                      class: "desk-pick",
                      type: "button",
                      onClick: (P) => B(A)
                    }, [
                      (w(), T("svg", ay, [
                        z[4] || (z[4] = h("rect", {
                          width: "31",
                          height: "27",
                          x: ".5",
                          y: ".5",
                          rx: "6",
                          fill: "currentColor",
                          opacity: ".10"
                        }, null, -1)),
                        z[5] || (z[5] = h("rect", {
                          x: "5",
                          y: "6",
                          width: "22",
                          height: "16",
                          rx: "3",
                          stroke: "currentColor",
                          "stroke-width": "1.5",
                          fill: "none"
                        }, null, -1)),
                        h("path", {
                          d: A.mode === "rows" ? "M5 14h22" : "M16 6v16",
                          stroke: "currentColor",
                          "stroke-width": "1.5"
                        }, null, 8, ly)
                      ])),
                      h("span", null, [
                        Ae(x(A.name), 1),
                        h("small", null, x(A.groups.length && A.mode === "tabs" ? p(f)("自定义分屏") : d.value[A.mode]) + " · " + x(u(A.refs.length)), 1)
                      ])
                    ], 8, iy),
                    h("button", {
                      type: "button",
                      class: "desk-remove",
                      onClick: (P) => j(A)
                    }, x(l.value === A ? p(f)("确认移除") : p(f)("移除")), 9, sy)
                  ]))), 128))
                ]),
                g.value.length ? G("", !0) : (w(), T("p", dy, x(p(f)("先排好窗口，再给这组布局起个名字。")), 1))
              ], 64)),
              r.value ? (w(), T("p", by, x(c(r.value)), 1)) : G("", !0)
            ];
          }),
          _: 1
        }, 8, ["visible", "header"])
      ], 64);
    };
  }
};
var yy = { transitionDuration: "{transition.duration}" }, ky = { borderWidth: "0 0 1px 0", borderColor: "{content.border.color}" }, wy = { color: "{text.muted.color}", hoverColor: "{text.color}", activeColor: "{text.color}", activeHoverColor: "{text.color}", padding: "1.125rem", fontWeight: "600", borderRadius: "0", borderWidth: "0", borderColor: "{content.border.color}", background: "{content.background}", hoverBackground: "{content.background}", activeBackground: "{content.background}", activeHoverBackground: "{content.background}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "-1px", shadow: "{focus.ring.shadow}" }, toggleIcon: { color: "{text.muted.color}", hoverColor: "{text.color}", activeColor: "{text.color}", activeHoverColor: "{text.color}" }, first: { topBorderRadius: "{content.border.radius}", borderWidth: "0" }, last: { bottomBorderRadius: "{content.border.radius}", activeBottomBorderRadius: "0" } }, Cy = { borderWidth: "0", borderColor: "{content.border.color}", background: "{content.background}", color: "{text.color}", padding: "0 1.125rem 1.125rem 1.125rem" }, $y = { root: yy, panel: ky, header: wy, content: Cy }, xy = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", filledHoverBackground: "{form.field.filled.hover.background}", filledFocusBackground: "{form.field.filled.focus.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.focus.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", placeholderColor: "{form.field.placeholder.color}", invalidPlaceholderColor: "{form.field.invalid.placeholder.color}", shadow: "{form.field.shadow}", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{form.field.focus.ring.width}", style: "{form.field.focus.ring.style}", color: "{form.field.focus.ring.color}", offset: "{form.field.focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}" }, Sy = { background: "{overlay.select.background}", borderColor: "{overlay.select.border.color}", borderRadius: "{overlay.select.border.radius}", color: "{overlay.select.color}", shadow: "{overlay.select.shadow}" }, Oy = { padding: "{list.padding}", gap: "{list.gap}" }, _y = { focusBackground: "{list.option.focus.background}", selectedBackground: "{list.option.selected.background}", selectedFocusBackground: "{list.option.selected.focus.background}", color: "{list.option.color}", focusColor: "{list.option.focus.color}", selectedColor: "{list.option.selected.color}", selectedFocusColor: "{list.option.selected.focus.color}", padding: "{list.option.padding}", borderRadius: "{list.option.border.radius}" }, By = { background: "{list.option.group.background}", color: "{list.option.group.color}", fontWeight: "{list.option.group.font.weight}", padding: "{list.option.group.padding}" }, Ty = { width: "2.5rem", sm: { width: "2rem" }, lg: { width: "3rem" }, borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.border.color}", activeBorderColor: "{form.field.border.color}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, Iy = { borderRadius: "{border.radius.sm}" }, Ly = { padding: "{list.option.padding}" }, Py = { light: { chip: { focusBackground: "{surface.200}", focusColor: "{surface.800}" }, dropdown: { background: "{surface.100}", hoverBackground: "{surface.200}", activeBackground: "{surface.300}", color: "{surface.600}", hoverColor: "{surface.700}", activeColor: "{surface.800}" } }, dark: { chip: { focusBackground: "{surface.700}", focusColor: "{surface.0}" }, dropdown: { background: "{surface.800}", hoverBackground: "{surface.700}", activeBackground: "{surface.600}", color: "{surface.300}", hoverColor: "{surface.200}", activeColor: "{surface.100}" } } }, Ay = { root: xy, overlay: Sy, list: Oy, option: _y, optionGroup: By, dropdown: Ty, chip: Iy, emptyMessage: Ly, colorScheme: Py }, Ey = { width: "2rem", height: "2rem", fontSize: "1rem", background: "{content.border.color}", color: "{content.color}", borderRadius: "{content.border.radius}" }, zy = { size: "1rem" }, Ry = { borderColor: "{content.background}", offset: "-0.75rem" }, My = { width: "3rem", height: "3rem", fontSize: "1.5rem", icon: { size: "1.5rem" }, group: { offset: "-1rem" } }, Dy = { width: "4rem", height: "4rem", fontSize: "2rem", icon: { size: "2rem" }, group: { offset: "-1.5rem" } }, Fy = { root: Ey, icon: zy, group: Ry, lg: My, xl: Dy }, jy = { borderRadius: "{border.radius.md}", padding: "0 0.5rem", fontSize: "0.75rem", fontWeight: "700", minWidth: "1.5rem", height: "1.5rem" }, Vy = { size: "0.5rem" }, Ny = { fontSize: "0.625rem", minWidth: "1.25rem", height: "1.25rem" }, Hy = { fontSize: "0.875rem", minWidth: "1.75rem", height: "1.75rem" }, Wy = { fontSize: "1rem", minWidth: "2rem", height: "2rem" }, Ky = { light: { primary: { background: "{primary.color}", color: "{primary.contrast.color}" }, secondary: { background: "{surface.100}", color: "{surface.600}" }, success: { background: "{green.500}", color: "{surface.0}" }, info: { background: "{sky.500}", color: "{surface.0}" }, warn: { background: "{orange.500}", color: "{surface.0}" }, danger: { background: "{red.500}", color: "{surface.0}" }, contrast: { background: "{surface.950}", color: "{surface.0}" } }, dark: { primary: { background: "{primary.color}", color: "{primary.contrast.color}" }, secondary: { background: "{surface.800}", color: "{surface.300}" }, success: { background: "{green.400}", color: "{green.950}" }, info: { background: "{sky.400}", color: "{sky.950}" }, warn: { background: "{orange.400}", color: "{orange.950}" }, danger: { background: "{red.400}", color: "{red.950}" }, contrast: { background: "{surface.0}", color: "{surface.950}" } } }, Uy = { root: jy, dot: Vy, sm: Ny, lg: Hy, xl: Wy, colorScheme: Ky }, Gy = { borderRadius: { none: "0", xs: "2px", sm: "4px", md: "6px", lg: "8px", xl: "12px" }, emerald: { 50: "#ecfdf5", 100: "#d1fae5", 200: "#a7f3d0", 300: "#6ee7b7", 400: "#34d399", 500: "#10b981", 600: "#059669", 700: "#047857", 800: "#065f46", 900: "#064e3b", 950: "#022c22" }, green: { 50: "#f0fdf4", 100: "#dcfce7", 200: "#bbf7d0", 300: "#86efac", 400: "#4ade80", 500: "#22c55e", 600: "#16a34a", 700: "#15803d", 800: "#166534", 900: "#14532d", 950: "#052e16" }, lime: { 50: "#f7fee7", 100: "#ecfccb", 200: "#d9f99d", 300: "#bef264", 400: "#a3e635", 500: "#84cc16", 600: "#65a30d", 700: "#4d7c0f", 800: "#3f6212", 900: "#365314", 950: "#1a2e05" }, red: { 50: "#fef2f2", 100: "#fee2e2", 200: "#fecaca", 300: "#fca5a5", 400: "#f87171", 500: "#ef4444", 600: "#dc2626", 700: "#b91c1c", 800: "#991b1b", 900: "#7f1d1d", 950: "#450a0a" }, orange: { 50: "#fff7ed", 100: "#ffedd5", 200: "#fed7aa", 300: "#fdba74", 400: "#fb923c", 500: "#f97316", 600: "#ea580c", 700: "#c2410c", 800: "#9a3412", 900: "#7c2d12", 950: "#431407" }, amber: { 50: "#fffbeb", 100: "#fef3c7", 200: "#fde68a", 300: "#fcd34d", 400: "#fbbf24", 500: "#f59e0b", 600: "#d97706", 700: "#b45309", 800: "#92400e", 900: "#78350f", 950: "#451a03" }, yellow: { 50: "#fefce8", 100: "#fef9c3", 200: "#fef08a", 300: "#fde047", 400: "#facc15", 500: "#eab308", 600: "#ca8a04", 700: "#a16207", 800: "#854d0e", 900: "#713f12", 950: "#422006" }, teal: { 50: "#f0fdfa", 100: "#ccfbf1", 200: "#99f6e4", 300: "#5eead4", 400: "#2dd4bf", 500: "#14b8a6", 600: "#0d9488", 700: "#0f766e", 800: "#115e59", 900: "#134e4a", 950: "#042f2e" }, cyan: { 50: "#ecfeff", 100: "#cffafe", 200: "#a5f3fc", 300: "#67e8f9", 400: "#22d3ee", 500: "#06b6d4", 600: "#0891b2", 700: "#0e7490", 800: "#155e75", 900: "#164e63", 950: "#083344" }, sky: { 50: "#f0f9ff", 100: "#e0f2fe", 200: "#bae6fd", 300: "#7dd3fc", 400: "#38bdf8", 500: "#0ea5e9", 600: "#0284c7", 700: "#0369a1", 800: "#075985", 900: "#0c4a6e", 950: "#082f49" }, blue: { 50: "#eff6ff", 100: "#dbeafe", 200: "#bfdbfe", 300: "#93c5fd", 400: "#60a5fa", 500: "#3b82f6", 600: "#2563eb", 700: "#1d4ed8", 800: "#1e40af", 900: "#1e3a8a", 950: "#172554" }, indigo: { 50: "#eef2ff", 100: "#e0e7ff", 200: "#c7d2fe", 300: "#a5b4fc", 400: "#818cf8", 500: "#6366f1", 600: "#4f46e5", 700: "#4338ca", 800: "#3730a3", 900: "#312e81", 950: "#1e1b4b" }, violet: { 50: "#f5f3ff", 100: "#ede9fe", 200: "#ddd6fe", 300: "#c4b5fd", 400: "#a78bfa", 500: "#8b5cf6", 600: "#7c3aed", 700: "#6d28d9", 800: "#5b21b6", 900: "#4c1d95", 950: "#2e1065" }, purple: { 50: "#faf5ff", 100: "#f3e8ff", 200: "#e9d5ff", 300: "#d8b4fe", 400: "#c084fc", 500: "#a855f7", 600: "#9333ea", 700: "#7e22ce", 800: "#6b21a8", 900: "#581c87", 950: "#3b0764" }, fuchsia: { 50: "#fdf4ff", 100: "#fae8ff", 200: "#f5d0fe", 300: "#f0abfc", 400: "#e879f9", 500: "#d946ef", 600: "#c026d3", 700: "#a21caf", 800: "#86198f", 900: "#701a75", 950: "#4a044e" }, pink: { 50: "#fdf2f8", 100: "#fce7f3", 200: "#fbcfe8", 300: "#f9a8d4", 400: "#f472b6", 500: "#ec4899", 600: "#db2777", 700: "#be185d", 800: "#9d174d", 900: "#831843", 950: "#500724" }, rose: { 50: "#fff1f2", 100: "#ffe4e6", 200: "#fecdd3", 300: "#fda4af", 400: "#fb7185", 500: "#f43f5e", 600: "#e11d48", 700: "#be123c", 800: "#9f1239", 900: "#881337", 950: "#4c0519" }, slate: { 50: "#f8fafc", 100: "#f1f5f9", 200: "#e2e8f0", 300: "#cbd5e1", 400: "#94a3b8", 500: "#64748b", 600: "#475569", 700: "#334155", 800: "#1e293b", 900: "#0f172a", 950: "#020617" }, gray: { 50: "#f9fafb", 100: "#f3f4f6", 200: "#e5e7eb", 300: "#d1d5db", 400: "#9ca3af", 500: "#6b7280", 600: "#4b5563", 700: "#374151", 800: "#1f2937", 900: "#111827", 950: "#030712" }, zinc: { 50: "#fafafa", 100: "#f4f4f5", 200: "#e4e4e7", 300: "#d4d4d8", 400: "#a1a1aa", 500: "#71717a", 600: "#52525b", 700: "#3f3f46", 800: "#27272a", 900: "#18181b", 950: "#09090b" }, neutral: { 50: "#fafafa", 100: "#f5f5f5", 200: "#e5e5e5", 300: "#d4d4d4", 400: "#a3a3a3", 500: "#737373", 600: "#525252", 700: "#404040", 800: "#262626", 900: "#171717", 950: "#0a0a0a" }, stone: { 50: "#fafaf9", 100: "#f5f5f4", 200: "#e7e5e4", 300: "#d6d3d1", 400: "#a8a29e", 500: "#78716c", 600: "#57534e", 700: "#44403c", 800: "#292524", 900: "#1c1917", 950: "#0c0a09" } }, qy = { transitionDuration: "0.2s", focusRing: { width: "1px", style: "solid", color: "{primary.color}", offset: "2px", shadow: "none" }, disabledOpacity: "0.6", iconSize: "1rem", anchorGutter: "2px", primary: { 50: "{emerald.50}", 100: "{emerald.100}", 200: "{emerald.200}", 300: "{emerald.300}", 400: "{emerald.400}", 500: "{emerald.500}", 600: "{emerald.600}", 700: "{emerald.700}", 800: "{emerald.800}", 900: "{emerald.900}", 950: "{emerald.950}" }, formField: { paddingX: "0.75rem", paddingY: "0.5rem", sm: { fontSize: "0.875rem", paddingX: "0.625rem", paddingY: "0.375rem" }, lg: { fontSize: "1.125rem", paddingX: "0.875rem", paddingY: "0.625rem" }, borderRadius: "{border.radius.md}", focusRing: { width: "0", style: "none", color: "transparent", offset: "0", shadow: "none" }, transitionDuration: "{transition.duration}" }, list: { padding: "0.25rem 0.25rem", gap: "2px", header: { padding: "0.5rem 1rem 0.25rem 1rem" }, option: { padding: "0.5rem 0.75rem", borderRadius: "{border.radius.sm}" }, optionGroup: { padding: "0.5rem 0.75rem", fontWeight: "600" } }, content: { borderRadius: "{border.radius.md}" }, mask: { transitionDuration: "0.15s" }, navigation: { list: { padding: "0.25rem 0.25rem", gap: "2px" }, item: { padding: "0.5rem 0.75rem", borderRadius: "{border.radius.sm}", gap: "0.5rem" }, submenuLabel: { padding: "0.5rem 0.75rem", fontWeight: "600" }, submenuIcon: { size: "0.875rem" } }, overlay: { select: { borderRadius: "{border.radius.md}", shadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)" }, popover: { borderRadius: "{border.radius.md}", padding: "0.75rem", shadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)" }, modal: { borderRadius: "{border.radius.xl}", padding: "1.25rem", shadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }, navigation: { shadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)" } }, colorScheme: { light: { surface: { 0: "#ffffff", 50: "{slate.50}", 100: "{slate.100}", 200: "{slate.200}", 300: "{slate.300}", 400: "{slate.400}", 500: "{slate.500}", 600: "{slate.600}", 700: "{slate.700}", 800: "{slate.800}", 900: "{slate.900}", 950: "{slate.950}" }, primary: { color: "{primary.500}", contrastColor: "#ffffff", hoverColor: "{primary.600}", activeColor: "{primary.700}" }, highlight: { background: "{primary.50}", focusBackground: "{primary.100}", color: "{primary.700}", focusColor: "{primary.800}" }, mask: { background: "rgba(0,0,0,0.4)", color: "{surface.200}" }, formField: { background: "{surface.0}", disabledBackground: "{surface.200}", filledBackground: "{surface.50}", filledHoverBackground: "{surface.50}", filledFocusBackground: "{surface.50}", borderColor: "{surface.300}", hoverBorderColor: "{surface.400}", focusBorderColor: "{primary.color}", invalidBorderColor: "{red.400}", color: "{surface.700}", disabledColor: "{surface.500}", placeholderColor: "{surface.500}", invalidPlaceholderColor: "{red.600}", floatLabelColor: "{surface.500}", floatLabelFocusColor: "{primary.600}", floatLabelActiveColor: "{surface.500}", floatLabelInvalidColor: "{form.field.invalid.placeholder.color}", iconColor: "{surface.400}", shadow: "0 0 #0000, 0 0 #0000, 0 1px 2px 0 rgba(18, 18, 23, 0.05)" }, text: { color: "{surface.700}", hoverColor: "{surface.800}", mutedColor: "{surface.500}", hoverMutedColor: "{surface.600}" }, content: { background: "{surface.0}", hoverBackground: "{surface.100}", borderColor: "{surface.200}", color: "{text.color}", hoverColor: "{text.hover.color}" }, overlay: { select: { background: "{surface.0}", borderColor: "{surface.200}", color: "{text.color}" }, popover: { background: "{surface.0}", borderColor: "{surface.200}", color: "{text.color}" }, modal: { background: "{surface.0}", borderColor: "{surface.200}", color: "{text.color}" } }, list: { option: { focusBackground: "{surface.100}", selectedBackground: "{highlight.background}", selectedFocusBackground: "{highlight.focus.background}", color: "{text.color}", focusColor: "{text.hover.color}", selectedColor: "{highlight.color}", selectedFocusColor: "{highlight.focus.color}", icon: { color: "{surface.400}", focusColor: "{surface.500}" } }, optionGroup: { background: "transparent", color: "{text.muted.color}" } }, navigation: { item: { focusBackground: "{surface.100}", activeBackground: "{surface.100}", color: "{text.color}", focusColor: "{text.hover.color}", activeColor: "{text.hover.color}", icon: { color: "{surface.400}", focusColor: "{surface.500}", activeColor: "{surface.500}" } }, submenuLabel: { background: "transparent", color: "{text.muted.color}" }, submenuIcon: { color: "{surface.400}", focusColor: "{surface.500}", activeColor: "{surface.500}" } } }, dark: { surface: { 0: "#ffffff", 50: "{zinc.50}", 100: "{zinc.100}", 200: "{zinc.200}", 300: "{zinc.300}", 400: "{zinc.400}", 500: "{zinc.500}", 600: "{zinc.600}", 700: "{zinc.700}", 800: "{zinc.800}", 900: "{zinc.900}", 950: "{zinc.950}" }, primary: { color: "{primary.400}", contrastColor: "{surface.900}", hoverColor: "{primary.300}", activeColor: "{primary.200}" }, highlight: { background: "color-mix(in srgb, {primary.400}, transparent 84%)", focusBackground: "color-mix(in srgb, {primary.400}, transparent 76%)", color: "rgba(255,255,255,.87)", focusColor: "rgba(255,255,255,.87)" }, mask: { background: "rgba(0,0,0,0.6)", color: "{surface.200}" }, formField: { background: "{surface.950}", disabledBackground: "{surface.700}", filledBackground: "{surface.800}", filledHoverBackground: "{surface.800}", filledFocusBackground: "{surface.800}", borderColor: "{surface.600}", hoverBorderColor: "{surface.500}", focusBorderColor: "{primary.color}", invalidBorderColor: "{red.300}", color: "{surface.0}", disabledColor: "{surface.400}", placeholderColor: "{surface.400}", invalidPlaceholderColor: "{red.400}", floatLabelColor: "{surface.400}", floatLabelFocusColor: "{primary.color}", floatLabelActiveColor: "{surface.400}", floatLabelInvalidColor: "{form.field.invalid.placeholder.color}", iconColor: "{surface.400}", shadow: "0 0 #0000, 0 0 #0000, 0 1px 2px 0 rgba(18, 18, 23, 0.05)" }, text: { color: "{surface.0}", hoverColor: "{surface.0}", mutedColor: "{surface.400}", hoverMutedColor: "{surface.300}" }, content: { background: "{surface.900}", hoverBackground: "{surface.800}", borderColor: "{surface.700}", color: "{text.color}", hoverColor: "{text.hover.color}" }, overlay: { select: { background: "{surface.900}", borderColor: "{surface.700}", color: "{text.color}" }, popover: { background: "{surface.900}", borderColor: "{surface.700}", color: "{text.color}" }, modal: { background: "{surface.900}", borderColor: "{surface.700}", color: "{text.color}" } }, list: { option: { focusBackground: "{surface.800}", selectedBackground: "{highlight.background}", selectedFocusBackground: "{highlight.focus.background}", color: "{text.color}", focusColor: "{text.hover.color}", selectedColor: "{highlight.color}", selectedFocusColor: "{highlight.focus.color}", icon: { color: "{surface.500}", focusColor: "{surface.400}" } }, optionGroup: { background: "transparent", color: "{text.muted.color}" } }, navigation: { item: { focusBackground: "{surface.800}", activeBackground: "{surface.800}", color: "{text.color}", focusColor: "{text.hover.color}", activeColor: "{text.hover.color}", icon: { color: "{surface.500}", focusColor: "{surface.400}", activeColor: "{surface.400}" } }, submenuLabel: { background: "transparent", color: "{text.muted.color}" }, submenuIcon: { color: "{surface.500}", focusColor: "{surface.400}", activeColor: "{surface.400}" } } } } }, Yy = { primitive: Gy, semantic: qy }, Zy = { borderRadius: "{content.border.radius}" }, Xy = { root: Zy }, Jy = { padding: "1rem", background: "{content.background}", gap: "0.5rem", transitionDuration: "{transition.duration}" }, Qy = { color: "{text.muted.color}", hoverColor: "{text.color}", borderRadius: "{content.border.radius}", gap: "{navigation.item.gap}", icon: { color: "{navigation.item.icon.color}", hoverColor: "{navigation.item.icon.focus.color}" }, focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, ek = { color: "{navigation.item.icon.color}" }, tk = { root: Jy, item: Qy, separator: ek }, ok = { borderRadius: "{form.field.border.radius}", roundedBorderRadius: "2rem", gap: "0.5rem", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", iconOnlyWidth: "2.5rem", sm: { fontSize: "{form.field.sm.font.size}", paddingX: "{form.field.sm.padding.x}", paddingY: "{form.field.sm.padding.y}", iconOnlyWidth: "2rem" }, lg: { fontSize: "{form.field.lg.font.size}", paddingX: "{form.field.lg.padding.x}", paddingY: "{form.field.lg.padding.y}", iconOnlyWidth: "3rem" }, label: { fontWeight: "500" }, raisedShadow: "0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", offset: "{focus.ring.offset}" }, badgeSize: "1rem", transitionDuration: "{form.field.transition.duration}" }, nk = { light: { root: { primary: { background: "{primary.color}", hoverBackground: "{primary.hover.color}", activeBackground: "{primary.active.color}", borderColor: "{primary.color}", hoverBorderColor: "{primary.hover.color}", activeBorderColor: "{primary.active.color}", color: "{primary.contrast.color}", hoverColor: "{primary.contrast.color}", activeColor: "{primary.contrast.color}", focusRing: { color: "{primary.color}", shadow: "none" } }, secondary: { background: "{surface.100}", hoverBackground: "{surface.200}", activeBackground: "{surface.300}", borderColor: "{surface.100}", hoverBorderColor: "{surface.200}", activeBorderColor: "{surface.300}", color: "{surface.600}", hoverColor: "{surface.700}", activeColor: "{surface.800}", focusRing: { color: "{surface.600}", shadow: "none" } }, info: { background: "{sky.500}", hoverBackground: "{sky.600}", activeBackground: "{sky.700}", borderColor: "{sky.500}", hoverBorderColor: "{sky.600}", activeBorderColor: "{sky.700}", color: "#ffffff", hoverColor: "#ffffff", activeColor: "#ffffff", focusRing: { color: "{sky.500}", shadow: "none" } }, success: { background: "{green.500}", hoverBackground: "{green.600}", activeBackground: "{green.700}", borderColor: "{green.500}", hoverBorderColor: "{green.600}", activeBorderColor: "{green.700}", color: "#ffffff", hoverColor: "#ffffff", activeColor: "#ffffff", focusRing: { color: "{green.500}", shadow: "none" } }, warn: { background: "{orange.500}", hoverBackground: "{orange.600}", activeBackground: "{orange.700}", borderColor: "{orange.500}", hoverBorderColor: "{orange.600}", activeBorderColor: "{orange.700}", color: "#ffffff", hoverColor: "#ffffff", activeColor: "#ffffff", focusRing: { color: "{orange.500}", shadow: "none" } }, help: { background: "{purple.500}", hoverBackground: "{purple.600}", activeBackground: "{purple.700}", borderColor: "{purple.500}", hoverBorderColor: "{purple.600}", activeBorderColor: "{purple.700}", color: "#ffffff", hoverColor: "#ffffff", activeColor: "#ffffff", focusRing: { color: "{purple.500}", shadow: "none" } }, danger: { background: "{red.500}", hoverBackground: "{red.600}", activeBackground: "{red.700}", borderColor: "{red.500}", hoverBorderColor: "{red.600}", activeBorderColor: "{red.700}", color: "#ffffff", hoverColor: "#ffffff", activeColor: "#ffffff", focusRing: { color: "{red.500}", shadow: "none" } }, contrast: { background: "{surface.950}", hoverBackground: "{surface.900}", activeBackground: "{surface.800}", borderColor: "{surface.950}", hoverBorderColor: "{surface.900}", activeBorderColor: "{surface.800}", color: "{surface.0}", hoverColor: "{surface.0}", activeColor: "{surface.0}", focusRing: { color: "{surface.950}", shadow: "none" } } }, outlined: { primary: { hoverBackground: "{primary.50}", activeBackground: "{primary.100}", borderColor: "{primary.200}", color: "{primary.color}" }, secondary: { hoverBackground: "{surface.50}", activeBackground: "{surface.100}", borderColor: "{surface.200}", color: "{surface.500}" }, success: { hoverBackground: "{green.50}", activeBackground: "{green.100}", borderColor: "{green.200}", color: "{green.500}" }, info: { hoverBackground: "{sky.50}", activeBackground: "{sky.100}", borderColor: "{sky.200}", color: "{sky.500}" }, warn: { hoverBackground: "{orange.50}", activeBackground: "{orange.100}", borderColor: "{orange.200}", color: "{orange.500}" }, help: { hoverBackground: "{purple.50}", activeBackground: "{purple.100}", borderColor: "{purple.200}", color: "{purple.500}" }, danger: { hoverBackground: "{red.50}", activeBackground: "{red.100}", borderColor: "{red.200}", color: "{red.500}" }, contrast: { hoverBackground: "{surface.50}", activeBackground: "{surface.100}", borderColor: "{surface.700}", color: "{surface.950}" }, plain: { hoverBackground: "{surface.50}", activeBackground: "{surface.100}", borderColor: "{surface.200}", color: "{surface.700}" } }, text: { primary: { hoverBackground: "{primary.50}", activeBackground: "{primary.100}", color: "{primary.color}" }, secondary: { hoverBackground: "{surface.50}", activeBackground: "{surface.100}", color: "{surface.500}" }, success: { hoverBackground: "{green.50}", activeBackground: "{green.100}", color: "{green.500}" }, info: { hoverBackground: "{sky.50}", activeBackground: "{sky.100}", color: "{sky.500}" }, warn: { hoverBackground: "{orange.50}", activeBackground: "{orange.100}", color: "{orange.500}" }, help: { hoverBackground: "{purple.50}", activeBackground: "{purple.100}", color: "{purple.500}" }, danger: { hoverBackground: "{red.50}", activeBackground: "{red.100}", color: "{red.500}" }, contrast: { hoverBackground: "{surface.50}", activeBackground: "{surface.100}", color: "{surface.950}" }, plain: { hoverBackground: "{surface.50}", activeBackground: "{surface.100}", color: "{surface.700}" } }, link: { color: "{primary.color}", hoverColor: "{primary.color}", activeColor: "{primary.color}" } }, dark: { root: { primary: { background: "{primary.color}", hoverBackground: "{primary.hover.color}", activeBackground: "{primary.active.color}", borderColor: "{primary.color}", hoverBorderColor: "{primary.hover.color}", activeBorderColor: "{primary.active.color}", color: "{primary.contrast.color}", hoverColor: "{primary.contrast.color}", activeColor: "{primary.contrast.color}", focusRing: { color: "{primary.color}", shadow: "none" } }, secondary: { background: "{surface.800}", hoverBackground: "{surface.700}", activeBackground: "{surface.600}", borderColor: "{surface.800}", hoverBorderColor: "{surface.700}", activeBorderColor: "{surface.600}", color: "{surface.300}", hoverColor: "{surface.200}", activeColor: "{surface.100}", focusRing: { color: "{surface.300}", shadow: "none" } }, info: { background: "{sky.400}", hoverBackground: "{sky.300}", activeBackground: "{sky.200}", borderColor: "{sky.400}", hoverBorderColor: "{sky.300}", activeBorderColor: "{sky.200}", color: "{sky.950}", hoverColor: "{sky.950}", activeColor: "{sky.950}", focusRing: { color: "{sky.400}", shadow: "none" } }, success: { background: "{green.400}", hoverBackground: "{green.300}", activeBackground: "{green.200}", borderColor: "{green.400}", hoverBorderColor: "{green.300}", activeBorderColor: "{green.200}", color: "{green.950}", hoverColor: "{green.950}", activeColor: "{green.950}", focusRing: { color: "{green.400}", shadow: "none" } }, warn: { background: "{orange.400}", hoverBackground: "{orange.300}", activeBackground: "{orange.200}", borderColor: "{orange.400}", hoverBorderColor: "{orange.300}", activeBorderColor: "{orange.200}", color: "{orange.950}", hoverColor: "{orange.950}", activeColor: "{orange.950}", focusRing: { color: "{orange.400}", shadow: "none" } }, help: { background: "{purple.400}", hoverBackground: "{purple.300}", activeBackground: "{purple.200}", borderColor: "{purple.400}", hoverBorderColor: "{purple.300}", activeBorderColor: "{purple.200}", color: "{purple.950}", hoverColor: "{purple.950}", activeColor: "{purple.950}", focusRing: { color: "{purple.400}", shadow: "none" } }, danger: { background: "{red.400}", hoverBackground: "{red.300}", activeBackground: "{red.200}", borderColor: "{red.400}", hoverBorderColor: "{red.300}", activeBorderColor: "{red.200}", color: "{red.950}", hoverColor: "{red.950}", activeColor: "{red.950}", focusRing: { color: "{red.400}", shadow: "none" } }, contrast: { background: "{surface.0}", hoverBackground: "{surface.100}", activeBackground: "{surface.200}", borderColor: "{surface.0}", hoverBorderColor: "{surface.100}", activeBorderColor: "{surface.200}", color: "{surface.950}", hoverColor: "{surface.950}", activeColor: "{surface.950}", focusRing: { color: "{surface.0}", shadow: "none" } } }, outlined: { primary: { hoverBackground: "color-mix(in srgb, {primary.color}, transparent 96%)", activeBackground: "color-mix(in srgb, {primary.color}, transparent 84%)", borderColor: "{primary.700}", color: "{primary.color}" }, secondary: { hoverBackground: "rgba(255,255,255,0.04)", activeBackground: "rgba(255,255,255,0.16)", borderColor: "{surface.700}", color: "{surface.400}" }, success: { hoverBackground: "color-mix(in srgb, {green.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {green.400}, transparent 84%)", borderColor: "{green.700}", color: "{green.400}" }, info: { hoverBackground: "color-mix(in srgb, {sky.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {sky.400}, transparent 84%)", borderColor: "{sky.700}", color: "{sky.400}" }, warn: { hoverBackground: "color-mix(in srgb, {orange.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {orange.400}, transparent 84%)", borderColor: "{orange.700}", color: "{orange.400}" }, help: { hoverBackground: "color-mix(in srgb, {purple.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {purple.400}, transparent 84%)", borderColor: "{purple.700}", color: "{purple.400}" }, danger: { hoverBackground: "color-mix(in srgb, {red.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {red.400}, transparent 84%)", borderColor: "{red.700}", color: "{red.400}" }, contrast: { hoverBackground: "{surface.800}", activeBackground: "{surface.700}", borderColor: "{surface.500}", color: "{surface.0}" }, plain: { hoverBackground: "{surface.800}", activeBackground: "{surface.700}", borderColor: "{surface.600}", color: "{surface.0}" } }, text: { primary: { hoverBackground: "color-mix(in srgb, {primary.color}, transparent 96%)", activeBackground: "color-mix(in srgb, {primary.color}, transparent 84%)", color: "{primary.color}" }, secondary: { hoverBackground: "{surface.800}", activeBackground: "{surface.700}", color: "{surface.400}" }, success: { hoverBackground: "color-mix(in srgb, {green.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {green.400}, transparent 84%)", color: "{green.400}" }, info: { hoverBackground: "color-mix(in srgb, {sky.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {sky.400}, transparent 84%)", color: "{sky.400}" }, warn: { hoverBackground: "color-mix(in srgb, {orange.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {orange.400}, transparent 84%)", color: "{orange.400}" }, help: { hoverBackground: "color-mix(in srgb, {purple.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {purple.400}, transparent 84%)", color: "{purple.400}" }, danger: { hoverBackground: "color-mix(in srgb, {red.400}, transparent 96%)", activeBackground: "color-mix(in srgb, {red.400}, transparent 84%)", color: "{red.400}" }, contrast: { hoverBackground: "{surface.800}", activeBackground: "{surface.700}", color: "{surface.0}" }, plain: { hoverBackground: "{surface.800}", activeBackground: "{surface.700}", color: "{surface.0}" } }, link: { color: "{primary.color}", hoverColor: "{primary.color}", activeColor: "{primary.color}" } } }, rk = { root: ok, colorScheme: nk }, ik = { background: "{content.background}", borderRadius: "{border.radius.xl}", color: "{content.color}", shadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)" }, ak = { padding: "1.25rem", gap: "0.5rem" }, lk = { gap: "0.5rem" }, sk = { fontSize: "1.25rem", fontWeight: "500" }, dk = { color: "{text.muted.color}" }, uk = { root: ik, body: ak, caption: lk, title: sk, subtitle: dk }, ck = { transitionDuration: "{transition.duration}" }, fk = { gap: "0.25rem" }, pk = { padding: "1rem", gap: "0.5rem" }, hk = { width: "2rem", height: "0.5rem", borderRadius: "{content.border.radius}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, gk = { light: { indicator: { background: "{surface.200}", hoverBackground: "{surface.300}", activeBackground: "{primary.color}" } }, dark: { indicator: { background: "{surface.700}", hoverBackground: "{surface.600}", activeBackground: "{primary.color}" } } }, mk = { root: ck, content: fk, indicatorList: pk, indicator: hk, colorScheme: gk }, bk = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", filledHoverBackground: "{form.field.filled.hover.background}", filledFocusBackground: "{form.field.filled.focus.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.focus.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", placeholderColor: "{form.field.placeholder.color}", invalidPlaceholderColor: "{form.field.invalid.placeholder.color}", shadow: "{form.field.shadow}", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{form.field.focus.ring.width}", style: "{form.field.focus.ring.style}", color: "{form.field.focus.ring.color}", offset: "{form.field.focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { fontSize: "{form.field.sm.font.size}", paddingX: "{form.field.sm.padding.x}", paddingY: "{form.field.sm.padding.y}" }, lg: { fontSize: "{form.field.lg.font.size}", paddingX: "{form.field.lg.padding.x}", paddingY: "{form.field.lg.padding.y}" } }, vk = { width: "2.5rem", color: "{form.field.icon.color}" }, yk = { background: "{overlay.select.background}", borderColor: "{overlay.select.border.color}", borderRadius: "{overlay.select.border.radius}", color: "{overlay.select.color}", shadow: "{overlay.select.shadow}" }, kk = { padding: "{list.padding}", gap: "{list.gap}", mobileIndent: "1rem" }, wk = { focusBackground: "{list.option.focus.background}", selectedBackground: "{list.option.selected.background}", selectedFocusBackground: "{list.option.selected.focus.background}", color: "{list.option.color}", focusColor: "{list.option.focus.color}", selectedColor: "{list.option.selected.color}", selectedFocusColor: "{list.option.selected.focus.color}", padding: "{list.option.padding}", borderRadius: "{list.option.border.radius}", icon: { color: "{list.option.icon.color}", focusColor: "{list.option.icon.focus.color}", size: "0.875rem" } }, Ck = { color: "{form.field.icon.color}" }, $k = { root: bk, dropdown: vk, overlay: yk, list: kk, option: wk, clearIcon: Ck }, xk = { borderRadius: "{border.radius.sm}", width: "1.25rem", height: "1.25rem", background: "{form.field.background}", checkedBackground: "{primary.color}", checkedHoverBackground: "{primary.hover.color}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.border.color}", checkedBorderColor: "{primary.color}", checkedHoverBorderColor: "{primary.hover.color}", checkedFocusBorderColor: "{primary.color}", checkedDisabledBorderColor: "{form.field.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", shadow: "{form.field.shadow}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { width: "1rem", height: "1rem" }, lg: { width: "1.5rem", height: "1.5rem" } }, Sk = { size: "0.875rem", color: "{form.field.color}", checkedColor: "{primary.contrast.color}", checkedHoverColor: "{primary.contrast.color}", disabledColor: "{form.field.disabled.color}", sm: { size: "0.75rem" }, lg: { size: "1rem" } }, Ok = { root: xk, icon: Sk }, _k = { borderRadius: "16px", paddingX: "0.75rem", paddingY: "0.5rem", gap: "0.5rem", transitionDuration: "{transition.duration}" }, Bk = { width: "2rem", height: "2rem" }, Tk = { size: "1rem" }, Ik = { size: "1rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" } }, Lk = { light: { root: { background: "{surface.100}", color: "{surface.800}" }, icon: { color: "{surface.800}" }, removeIcon: { color: "{surface.800}" } }, dark: { root: { background: "{surface.800}", color: "{surface.0}" }, icon: { color: "{surface.0}" }, removeIcon: { color: "{surface.0}" } } }, Pk = { root: _k, image: Bk, icon: Tk, removeIcon: Ik, colorScheme: Lk }, Ak = { transitionDuration: "{transition.duration}" }, Ek = { width: "1.5rem", height: "1.5rem", borderRadius: "{form.field.border.radius}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, zk = { shadow: "{overlay.popover.shadow}", borderRadius: "{overlay.popover.borderRadius}" }, Rk = { light: { panel: { background: "{surface.800}", borderColor: "{surface.900}" }, handle: { color: "{surface.0}" } }, dark: { panel: { background: "{surface.900}", borderColor: "{surface.700}" }, handle: { color: "{surface.0}" } } }, Mk = { root: Ak, preview: Ek, panel: zk, colorScheme: Rk }, Dk = { size: "2rem", color: "{overlay.modal.color}" }, Fk = { gap: "1rem" }, jk = { icon: Dk, content: Fk }, Vk = { background: "{overlay.popover.background}", borderColor: "{overlay.popover.border.color}", color: "{overlay.popover.color}", borderRadius: "{overlay.popover.border.radius}", shadow: "{overlay.popover.shadow}", gutter: "10px", arrowOffset: "1.25rem" }, Nk = { padding: "{overlay.popover.padding}", gap: "1rem" }, Hk = { size: "1.5rem", color: "{overlay.popover.color}" }, Wk = { gap: "0.5rem", padding: "0 {overlay.popover.padding} {overlay.popover.padding} {overlay.popover.padding}" }, Kk = { root: Vk, content: Nk, icon: Hk, footer: Wk }, Uk = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", borderRadius: "{content.border.radius}", shadow: "{overlay.navigation.shadow}", transitionDuration: "{transition.duration}" }, Gk = { padding: "{navigation.list.padding}", gap: "{navigation.list.gap}" }, qk = { focusBackground: "{navigation.item.focus.background}", activeBackground: "{navigation.item.active.background}", color: "{navigation.item.color}", focusColor: "{navigation.item.focus.color}", activeColor: "{navigation.item.active.color}", padding: "{navigation.item.padding}", borderRadius: "{navigation.item.border.radius}", gap: "{navigation.item.gap}", icon: { color: "{navigation.item.icon.color}", focusColor: "{navigation.item.icon.focus.color}", activeColor: "{navigation.item.icon.active.color}" } }, Yk = { mobileIndent: "1rem" }, Zk = { size: "{navigation.submenu.icon.size}", color: "{navigation.submenu.icon.color}", focusColor: "{navigation.submenu.icon.focus.color}", activeColor: "{navigation.submenu.icon.active.color}" }, Xk = { borderColor: "{content.border.color}" }, Jk = { root: Uk, list: Gk, item: qk, submenu: Yk, submenuIcon: Zk, separator: Xk }, Qk = { transitionDuration: "{transition.duration}" }, ew = { background: "{content.background}", borderColor: "{datatable.border.color}", color: "{content.color}", borderWidth: "0 0 1px 0", padding: "0.75rem 1rem", sm: { padding: "0.375rem 0.5rem" }, lg: { padding: "1rem 1.25rem" } }, tw = { background: "{content.background}", hoverBackground: "{content.hover.background}", selectedBackground: "{highlight.background}", borderColor: "{datatable.border.color}", color: "{content.color}", hoverColor: "{content.hover.color}", selectedColor: "{highlight.color}", gap: "0.5rem", padding: "0.75rem 1rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "-1px", shadow: "{focus.ring.shadow}" }, sm: { padding: "0.375rem 0.5rem" }, lg: { padding: "1rem 1.25rem" } }, ow = { fontWeight: "600" }, nw = { background: "{content.background}", hoverBackground: "{content.hover.background}", selectedBackground: "{highlight.background}", color: "{content.color}", hoverColor: "{content.hover.color}", selectedColor: "{highlight.color}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "-1px", shadow: "{focus.ring.shadow}" } }, rw = { borderColor: "{datatable.border.color}", padding: "0.75rem 1rem", sm: { padding: "0.375rem 0.5rem" }, lg: { padding: "1rem 1.25rem" } }, iw = { background: "{content.background}", borderColor: "{datatable.border.color}", color: "{content.color}", padding: "0.75rem 1rem", sm: { padding: "0.375rem 0.5rem" }, lg: { padding: "1rem 1.25rem" } }, aw = { fontWeight: "600" }, lw = { background: "{content.background}", borderColor: "{datatable.border.color}", color: "{content.color}", borderWidth: "0 0 1px 0", padding: "0.75rem 1rem", sm: { padding: "0.375rem 0.5rem" }, lg: { padding: "1rem 1.25rem" } }, sw = { color: "{primary.color}" }, dw = { width: "0.5rem" }, uw = { width: "1px", color: "{primary.color}" }, cw = { color: "{text.muted.color}", hoverColor: "{text.hover.muted.color}", size: "0.875rem" }, fw = { size: "2rem" }, pw = { hoverBackground: "{content.hover.background}", selectedHoverBackground: "{content.background}", color: "{text.muted.color}", hoverColor: "{text.color}", selectedHoverColor: "{primary.color}", size: "1.75rem", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, hw = { inlineGap: "0.5rem", overlaySelect: { background: "{overlay.select.background}", borderColor: "{overlay.select.border.color}", borderRadius: "{overlay.select.border.radius}", color: "{overlay.select.color}", shadow: "{overlay.select.shadow}" }, overlayPopover: { background: "{overlay.popover.background}", borderColor: "{overlay.popover.border.color}", borderRadius: "{overlay.popover.border.radius}", color: "{overlay.popover.color}", shadow: "{overlay.popover.shadow}", padding: "{overlay.popover.padding}", gap: "0.5rem" }, rule: { borderColor: "{content.border.color}" }, constraintList: { padding: "{list.padding}", gap: "{list.gap}" }, constraint: { focusBackground: "{list.option.focus.background}", selectedBackground: "{list.option.selected.background}", selectedFocusBackground: "{list.option.selected.focus.background}", color: "{list.option.color}", focusColor: "{list.option.focus.color}", selectedColor: "{list.option.selected.color}", selectedFocusColor: "{list.option.selected.focus.color}", separator: { borderColor: "{content.border.color}" }, padding: "{list.option.padding}", borderRadius: "{list.option.border.radius}" } }, gw = { borderColor: "{datatable.border.color}", borderWidth: "0 0 1px 0" }, mw = { borderColor: "{datatable.border.color}", borderWidth: "0 0 1px 0" }, bw = { light: { root: { borderColor: "{content.border.color}" }, row: { stripedBackground: "{surface.50}" }, bodyCell: { selectedBorderColor: "{primary.100}" } }, dark: { root: { borderColor: "{surface.800}" }, row: { stripedBackground: "{surface.950}" }, bodyCell: { selectedBorderColor: "{primary.900}" } } }, vw = { root: Qk, header: ew, headerCell: tw, columnTitle: ow, row: nw, bodyCell: rw, footerCell: iw, columnFooter: aw, footer: lw, dropPoint: sw, columnResizer: dw, resizeIndicator: uw, sortIcon: cw, loadingIcon: fw, rowToggleButton: pw, filter: hw, paginatorTop: gw, paginatorBottom: mw, colorScheme: bw }, yw = { borderColor: "transparent", borderWidth: "0", borderRadius: "0", padding: "0" }, kw = { background: "{content.background}", color: "{content.color}", borderColor: "{content.border.color}", borderWidth: "0 0 1px 0", padding: "0.75rem 1rem", borderRadius: "0" }, ww = { background: "{content.background}", color: "{content.color}", borderColor: "transparent", borderWidth: "0", padding: "0", borderRadius: "0" }, Cw = { background: "{content.background}", color: "{content.color}", borderColor: "{content.border.color}", borderWidth: "1px 0 0 0", padding: "0.75rem 1rem", borderRadius: "0" }, $w = { borderColor: "{content.border.color}", borderWidth: "0 0 1px 0" }, xw = { borderColor: "{content.border.color}", borderWidth: "1px 0 0 0" }, Sw = { root: yw, header: kw, content: ww, footer: Cw, paginatorTop: $w, paginatorBottom: xw }, Ow = { transitionDuration: "{transition.duration}" }, _w = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", borderRadius: "{content.border.radius}", shadow: "{overlay.popover.shadow}", padding: "{overlay.popover.padding}" }, Bw = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", padding: "0 0 0.5rem 0" }, Tw = { gap: "0.5rem", fontWeight: "500" }, Iw = { width: "2.5rem", sm: { width: "2rem" }, lg: { width: "3rem" }, borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.border.color}", activeBorderColor: "{form.field.border.color}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, Lw = { color: "{form.field.icon.color}" }, Pw = { hoverBackground: "{content.hover.background}", color: "{content.color}", hoverColor: "{content.hover.color}", padding: "0.25rem 0.5rem", borderRadius: "{content.border.radius}" }, Aw = { hoverBackground: "{content.hover.background}", color: "{content.color}", hoverColor: "{content.hover.color}", padding: "0.25rem 0.5rem", borderRadius: "{content.border.radius}" }, Ew = { borderColor: "{content.border.color}", gap: "{overlay.popover.padding}" }, zw = { margin: "0.5rem 0 0 0" }, Rw = { padding: "0.25rem", fontWeight: "500", color: "{content.color}" }, Mw = { hoverBackground: "{content.hover.background}", selectedBackground: "{primary.color}", rangeSelectedBackground: "{highlight.background}", color: "{content.color}", hoverColor: "{content.hover.color}", selectedColor: "{primary.contrast.color}", rangeSelectedColor: "{highlight.color}", width: "2rem", height: "2rem", borderRadius: "50%", padding: "0.25rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, Dw = { margin: "0.5rem 0 0 0" }, Fw = { padding: "0.375rem", borderRadius: "{content.border.radius}" }, jw = { margin: "0.5rem 0 0 0" }, Vw = { padding: "0.375rem", borderRadius: "{content.border.radius}" }, Nw = { padding: "0.5rem 0 0 0", borderColor: "{content.border.color}" }, Hw = { padding: "0.5rem 0 0 0", borderColor: "{content.border.color}", gap: "0.5rem", buttonGap: "0.25rem" }, Ww = { light: { dropdown: { background: "{surface.100}", hoverBackground: "{surface.200}", activeBackground: "{surface.300}", color: "{surface.600}", hoverColor: "{surface.700}", activeColor: "{surface.800}" }, today: { background: "{surface.200}", color: "{surface.900}" } }, dark: { dropdown: { background: "{surface.800}", hoverBackground: "{surface.700}", activeBackground: "{surface.600}", color: "{surface.300}", hoverColor: "{surface.200}", activeColor: "{surface.100}" }, today: { background: "{surface.700}", color: "{surface.0}" } } }, Kw = { root: Ow, panel: _w, header: Bw, title: Tw, dropdown: Iw, inputIcon: Lw, selectMonth: Pw, selectYear: Aw, group: Ew, dayView: zw, weekDay: Rw, date: Mw, monthView: Dw, month: Fw, yearView: jw, year: Vw, buttonbar: Nw, timePicker: Hw, colorScheme: Ww }, Uw = { background: "{overlay.modal.background}", borderColor: "{overlay.modal.border.color}", color: "{overlay.modal.color}", borderRadius: "{overlay.modal.border.radius}", shadow: "{overlay.modal.shadow}" }, Gw = { padding: "{overlay.modal.padding}", gap: "0.5rem" }, qw = { fontSize: "1.25rem", fontWeight: "600" }, Yw = { padding: "0 {overlay.modal.padding} {overlay.modal.padding} {overlay.modal.padding}" }, Zw = { padding: "0 {overlay.modal.padding} {overlay.modal.padding} {overlay.modal.padding}", gap: "0.5rem" }, Xw = { root: Uw, header: Gw, title: qw, content: Yw, footer: Zw }, Jw = { borderColor: "{content.border.color}" }, Qw = { background: "{content.background}", color: "{text.color}" }, e5 = { margin: "1rem 0", padding: "0 1rem", content: { padding: "0 0.5rem" } }, t5 = { margin: "0 1rem", padding: "0.5rem 0", content: { padding: "0.5rem 0" } }, o5 = { root: Jw, content: Qw, horizontal: e5, vertical: t5 }, n5 = { background: "rgba(255, 255, 255, 0.1)", borderColor: "rgba(255, 255, 255, 0.2)", padding: "0.5rem", borderRadius: "{border.radius.xl}" }, r5 = { borderRadius: "{content.border.radius}", padding: "0.5rem", size: "3rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, i5 = { root: n5, item: r5 }, a5 = { background: "{overlay.modal.background}", borderColor: "{overlay.modal.border.color}", color: "{overlay.modal.color}", shadow: "{overlay.modal.shadow}" }, l5 = { padding: "{overlay.modal.padding}" }, s5 = { fontSize: "1.5rem", fontWeight: "600" }, d5 = { padding: "0 {overlay.modal.padding} {overlay.modal.padding} {overlay.modal.padding}" }, u5 = { padding: "{overlay.modal.padding}" }, c5 = { root: a5, header: l5, title: s5, content: d5, footer: u5 }, f5 = { background: "{content.background}", borderColor: "{content.border.color}", borderRadius: "{content.border.radius}" }, p5 = { color: "{text.muted.color}", hoverColor: "{text.color}", activeColor: "{primary.color}" }, h5 = { background: "{overlay.select.background}", borderColor: "{overlay.select.border.color}", borderRadius: "{overlay.select.border.radius}", color: "{overlay.select.color}", shadow: "{overlay.select.shadow}", padding: "{list.padding}" }, g5 = { focusBackground: "{list.option.focus.background}", color: "{list.option.color}", focusColor: "{list.option.focus.color}", padding: "{list.option.padding}", borderRadius: "{list.option.border.radius}" }, m5 = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", borderRadius: "{content.border.radius}" }, b5 = { toolbar: f5, toolbarItem: p5, overlay: h5, overlayOption: g5, content: m5 }, v5 = { background: "{content.background}", borderColor: "{content.border.color}", borderRadius: "{content.border.radius}", color: "{content.color}", padding: "0 1.125rem 1.125rem 1.125rem", transitionDuration: "{transition.duration}" }, y5 = { background: "{content.background}", hoverBackground: "{content.hover.background}", color: "{content.color}", hoverColor: "{content.hover.color}", borderRadius: "{content.border.radius}", borderWidth: "1px", borderColor: "transparent", padding: "0.5rem 0.75rem", gap: "0.5rem", fontWeight: "600", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, k5 = { color: "{text.muted.color}", hoverColor: "{text.hover.muted.color}" }, w5 = { padding: "0" }, C5 = { root: v5, legend: y5, toggleIcon: k5, content: w5 }, $5 = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", borderRadius: "{content.border.radius}", transitionDuration: "{transition.duration}" }, x5 = { background: "transparent", color: "{text.color}", padding: "1.125rem", borderColor: "unset", borderWidth: "0", borderRadius: "0", gap: "0.5rem" }, S5 = { highlightBorderColor: "{primary.color}", padding: "0 1.125rem 1.125rem 1.125rem", gap: "1rem" }, O5 = { padding: "1rem", gap: "1rem", borderColor: "{content.border.color}", info: { gap: "0.5rem" } }, _5 = { gap: "0.5rem" }, B5 = { height: "0.25rem" }, T5 = { gap: "0.5rem" }, I5 = { root: $5, header: x5, content: S5, file: O5, fileList: _5, progressbar: B5, basic: T5 }, L5 = { color: "{form.field.float.label.color}", focusColor: "{form.field.float.label.focus.color}", activeColor: "{form.field.float.label.active.color}", invalidColor: "{form.field.float.label.invalid.color}", transitionDuration: "0.2s", positionX: "{form.field.padding.x}", positionY: "{form.field.padding.y}", fontWeight: "500", active: { fontSize: "0.75rem", fontWeight: "400" } }, P5 = { active: { top: "-1.25rem" } }, A5 = { input: { paddingTop: "1.5rem", paddingBottom: "{form.field.padding.y}" }, active: { top: "{form.field.padding.y}" } }, E5 = { borderRadius: "{border.radius.xs}", active: { background: "{form.field.background}", padding: "0 0.125rem" } }, z5 = { root: L5, over: P5, in: A5, on: E5 }, R5 = { borderWidth: "1px", borderColor: "{content.border.color}", borderRadius: "{content.border.radius}", transitionDuration: "{transition.duration}" }, M5 = { background: "rgba(255, 255, 255, 0.1)", hoverBackground: "rgba(255, 255, 255, 0.2)", color: "{surface.100}", hoverColor: "{surface.0}", size: "3rem", gutter: "0.5rem", prev: { borderRadius: "50%" }, next: { borderRadius: "50%" }, focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, D5 = { size: "1.5rem" }, F5 = { background: "{content.background}", padding: "1rem 0.25rem" }, j5 = { size: "2rem", borderRadius: "{content.border.radius}", gutter: "0.5rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, V5 = { size: "1rem" }, N5 = { background: "rgba(0, 0, 0, 0.5)", color: "{surface.100}", padding: "1rem" }, H5 = { gap: "0.5rem", padding: "1rem" }, W5 = { width: "1rem", height: "1rem", activeBackground: "{primary.color}", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, K5 = { background: "rgba(0, 0, 0, 0.5)" }, U5 = { background: "rgba(255, 255, 255, 0.4)", hoverBackground: "rgba(255, 255, 255, 0.6)", activeBackground: "rgba(255, 255, 255, 0.9)" }, G5 = { size: "3rem", gutter: "0.5rem", background: "rgba(255, 255, 255, 0.1)", hoverBackground: "rgba(255, 255, 255, 0.2)", color: "{surface.50}", hoverColor: "{surface.0}", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, q5 = { size: "1.5rem" }, Y5 = { light: { thumbnailNavButton: { hoverBackground: "{surface.100}", color: "{surface.600}", hoverColor: "{surface.700}" }, indicatorButton: { background: "{surface.200}", hoverBackground: "{surface.300}" } }, dark: { thumbnailNavButton: { hoverBackground: "{surface.700}", color: "{surface.400}", hoverColor: "{surface.0}" }, indicatorButton: { background: "{surface.700}", hoverBackground: "{surface.600}" } } }, Z5 = { root: R5, navButton: M5, navIcon: D5, thumbnailsContent: F5, thumbnailNavButton: j5, thumbnailNavButtonIcon: V5, caption: N5, indicatorList: H5, indicatorButton: W5, insetIndicatorList: K5, insetIndicatorButton: U5, closeButton: G5, closeButtonIcon: q5, colorScheme: Y5 }, X5 = { color: "{form.field.icon.color}" }, J5 = { icon: X5 }, Q5 = { color: "{form.field.float.label.color}", focusColor: "{form.field.float.label.focus.color}", invalidColor: "{form.field.float.label.invalid.color}", transitionDuration: "0.2s", positionX: "{form.field.padding.x}", top: "{form.field.padding.y}", fontSize: "0.75rem", fontWeight: "400" }, e2 = { paddingTop: "1.5rem", paddingBottom: "{form.field.padding.y}" }, t2 = { root: Q5, input: e2 }, o2 = { transitionDuration: "{transition.duration}" }, n2 = { icon: { size: "1.5rem" }, mask: { background: "{mask.background}", color: "{mask.color}" } }, r2 = { position: { left: "auto", right: "1rem", top: "1rem", bottom: "auto" }, blur: "8px", background: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.2)", borderWidth: "1px", borderRadius: "30px", padding: ".5rem", gap: "0.5rem" }, i2 = { hoverBackground: "rgba(255,255,255,0.1)", color: "{surface.50}", hoverColor: "{surface.0}", size: "3rem", iconSize: "1.5rem", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, a2 = { root: o2, preview: n2, toolbar: r2, action: i2 }, l2 = { size: "15px", hoverSize: "30px", background: "rgba(255,255,255,0.3)", hoverBackground: "rgba(255,255,255,0.3)", borderColor: "unset", hoverBorderColor: "unset", borderWidth: "0", borderRadius: "50%", transitionDuration: "{transition.duration}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "rgba(255,255,255,0.3)", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, s2 = { handle: l2 }, d2 = { padding: "{form.field.padding.y} {form.field.padding.x}", borderRadius: "{content.border.radius}", gap: "0.5rem" }, u2 = { fontWeight: "500" }, c2 = { size: "1rem" }, f2 = { light: { info: { background: "color-mix(in srgb, {blue.50}, transparent 5%)", borderColor: "{blue.200}", color: "{blue.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {blue.500}, transparent 96%)" }, success: { background: "color-mix(in srgb, {green.50}, transparent 5%)", borderColor: "{green.200}", color: "{green.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {green.500}, transparent 96%)" }, warn: { background: "color-mix(in srgb,{yellow.50}, transparent 5%)", borderColor: "{yellow.200}", color: "{yellow.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {yellow.500}, transparent 96%)" }, error: { background: "color-mix(in srgb, {red.50}, transparent 5%)", borderColor: "{red.200}", color: "{red.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {red.500}, transparent 96%)" }, secondary: { background: "{surface.100}", borderColor: "{surface.200}", color: "{surface.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.500}, transparent 96%)" }, contrast: { background: "{surface.900}", borderColor: "{surface.950}", color: "{surface.50}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.950}, transparent 96%)" } }, dark: { info: { background: "color-mix(in srgb, {blue.500}, transparent 84%)", borderColor: "color-mix(in srgb, {blue.700}, transparent 64%)", color: "{blue.500}", shadow: "0px 4px 8px 0px color-mix(in srgb, {blue.500}, transparent 96%)" }, success: { background: "color-mix(in srgb, {green.500}, transparent 84%)", borderColor: "color-mix(in srgb, {green.700}, transparent 64%)", color: "{green.500}", shadow: "0px 4px 8px 0px color-mix(in srgb, {green.500}, transparent 96%)" }, warn: { background: "color-mix(in srgb, {yellow.500}, transparent 84%)", borderColor: "color-mix(in srgb, {yellow.700}, transparent 64%)", color: "{yellow.500}", shadow: "0px 4px 8px 0px color-mix(in srgb, {yellow.500}, transparent 96%)" }, error: { background: "color-mix(in srgb, {red.500}, transparent 84%)", borderColor: "color-mix(in srgb, {red.700}, transparent 64%)", color: "{red.500}", shadow: "0px 4px 8px 0px color-mix(in srgb, {red.500}, transparent 96%)" }, secondary: { background: "{surface.800}", borderColor: "{surface.700}", color: "{surface.300}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.500}, transparent 96%)" }, contrast: { background: "{surface.0}", borderColor: "{surface.100}", color: "{surface.950}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.950}, transparent 96%)" } } }, p2 = { root: d2, text: u2, icon: c2, colorScheme: f2 }, h2 = { padding: "{form.field.padding.y} {form.field.padding.x}", borderRadius: "{content.border.radius}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" }, transitionDuration: "{transition.duration}" }, g2 = { hoverBackground: "{content.hover.background}", hoverColor: "{content.hover.color}" }, m2 = { root: h2, display: g2 }, b2 = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", filledFocusBackground: "{form.field.filled.focus.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.focus.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", placeholderColor: "{form.field.placeholder.color}", shadow: "{form.field.shadow}", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{form.field.focus.ring.width}", style: "{form.field.focus.ring.style}", color: "{form.field.focus.ring.color}", offset: "{form.field.focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}" }, v2 = { borderRadius: "{border.radius.sm}" }, y2 = { light: { chip: { focusBackground: "{surface.200}", color: "{surface.800}" } }, dark: { chip: { focusBackground: "{surface.700}", color: "{surface.0}" } } }, k2 = { root: b2, chip: v2, colorScheme: y2 }, w2 = { background: "{form.field.background}", borderColor: "{form.field.border.color}", color: "{form.field.icon.color}", borderRadius: "{form.field.border.radius}", padding: "0.5rem", minWidth: "2.5rem" }, C2 = { addon: w2 }, $2 = { transitionDuration: "{transition.duration}" }, x2 = { width: "2.5rem", borderRadius: "{form.field.border.radius}", verticalPadding: "{form.field.padding.y}" }, S2 = { light: { button: { background: "transparent", hoverBackground: "{surface.100}", activeBackground: "{surface.200}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.border.color}", activeBorderColor: "{form.field.border.color}", color: "{surface.400}", hoverColor: "{surface.500}", activeColor: "{surface.600}" } }, dark: { button: { background: "transparent", hoverBackground: "{surface.800}", activeBackground: "{surface.700}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.border.color}", activeBorderColor: "{form.field.border.color}", color: "{surface.400}", hoverColor: "{surface.300}", activeColor: "{surface.200}" } } }, O2 = { root: $2, button: x2, colorScheme: S2 }, _2 = { gap: "0.5rem" }, B2 = { width: "2.5rem", sm: { width: "2rem" }, lg: { width: "3rem" } }, T2 = { root: _2, input: B2 }, I2 = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", filledHoverBackground: "{form.field.filled.hover.background}", filledFocusBackground: "{form.field.filled.focus.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.focus.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", placeholderColor: "{form.field.placeholder.color}", invalidPlaceholderColor: "{form.field.invalid.placeholder.color}", shadow: "{form.field.shadow}", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{form.field.focus.ring.width}", style: "{form.field.focus.ring.style}", color: "{form.field.focus.ring.color}", offset: "{form.field.focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { fontSize: "{form.field.sm.font.size}", paddingX: "{form.field.sm.padding.x}", paddingY: "{form.field.sm.padding.y}" }, lg: { fontSize: "{form.field.lg.font.size}", paddingX: "{form.field.lg.padding.x}", paddingY: "{form.field.lg.padding.y}" } }, L2 = { root: I2 }, P2 = { transitionDuration: "{transition.duration}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, A2 = { background: "{primary.color}" }, E2 = { background: "{content.border.color}" }, z2 = { color: "{text.muted.color}" }, R2 = { root: P2, value: A2, range: E2, text: z2 }, M2 = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", borderColor: "{form.field.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", shadow: "{form.field.shadow}", borderRadius: "{form.field.border.radius}", transitionDuration: "{form.field.transition.duration}" }, D2 = { padding: "{list.padding}", gap: "{list.gap}", header: { padding: "{list.header.padding}" } }, F2 = { focusBackground: "{list.option.focus.background}", selectedBackground: "{list.option.selected.background}", selectedFocusBackground: "{list.option.selected.focus.background}", color: "{list.option.color}", focusColor: "{list.option.focus.color}", selectedColor: "{list.option.selected.color}", selectedFocusColor: "{list.option.selected.focus.color}", padding: "{list.option.padding}", borderRadius: "{list.option.border.radius}" }, j2 = { background: "{list.option.group.background}", color: "{list.option.group.color}", fontWeight: "{list.option.group.font.weight}", padding: "{list.option.group.padding}" }, V2 = { color: "{list.option.color}", gutterStart: "-0.375rem", gutterEnd: "0.375rem" }, N2 = { padding: "{list.option.padding}" }, H2 = { light: { option: { stripedBackground: "{surface.50}" } }, dark: { option: { stripedBackground: "{surface.900}" } } }, W2 = { root: M2, list: D2, option: F2, optionGroup: j2, checkmark: V2, emptyMessage: N2, colorScheme: H2 }, K2 = { background: "{content.background}", borderColor: "{content.border.color}", borderRadius: "{content.border.radius}", color: "{content.color}", gap: "0.5rem", verticalOrientation: { padding: "{navigation.list.padding}", gap: "{navigation.list.gap}" }, horizontalOrientation: { padding: "0.5rem 0.75rem", gap: "0.5rem" }, transitionDuration: "{transition.duration}" }, U2 = { borderRadius: "{content.border.radius}", padding: "{navigation.item.padding}" }, G2 = { focusBackground: "{navigation.item.focus.background}", activeBackground: "{navigation.item.active.background}", color: "{navigation.item.color}", focusColor: "{navigation.item.focus.color}", activeColor: "{navigation.item.active.color}", padding: "{navigation.item.padding}", borderRadius: "{navigation.item.border.radius}", gap: "{navigation.item.gap}", icon: { color: "{navigation.item.icon.color}", focusColor: "{navigation.item.icon.focus.color}", activeColor: "{navigation.item.icon.active.color}" } }, q2 = { padding: "0", background: "{content.background}", borderColor: "{content.border.color}", borderRadius: "{content.border.radius}", color: "{content.color}", shadow: "{overlay.navigation.shadow}", gap: "0.5rem" }, Y2 = { padding: "{navigation.list.padding}", gap: "{navigation.list.gap}" }, Z2 = { padding: "{navigation.submenu.label.padding}", fontWeight: "{navigation.submenu.label.font.weight}", background: "{navigation.submenu.label.background}", color: "{navigation.submenu.label.color}" }, X2 = { size: "{navigation.submenu.icon.size}", color: "{navigation.submenu.icon.color}", focusColor: "{navigation.submenu.icon.focus.color}", activeColor: "{navigation.submenu.icon.active.color}" }, J2 = { borderColor: "{content.border.color}" }, Q2 = { borderRadius: "50%", size: "1.75rem", color: "{text.muted.color}", hoverColor: "{text.hover.muted.color}", hoverBackground: "{content.hover.background}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, eC = { root: K2, baseItem: U2, item: G2, overlay: q2, submenu: Y2, submenuLabel: Z2, submenuIcon: X2, separator: J2, mobileButton: Q2 }, tC = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", borderRadius: "{content.border.radius}", shadow: "{overlay.navigation.shadow}", transitionDuration: "{transition.duration}" }, oC = { padding: "{navigation.list.padding}", gap: "{navigation.list.gap}" }, nC = { focusBackground: "{navigation.item.focus.background}", color: "{navigation.item.color}", focusColor: "{navigation.item.focus.color}", padding: "{navigation.item.padding}", borderRadius: "{navigation.item.border.radius}", gap: "{navigation.item.gap}", icon: { color: "{navigation.item.icon.color}", focusColor: "{navigation.item.icon.focus.color}" } }, rC = { padding: "{navigation.submenu.label.padding}", fontWeight: "{navigation.submenu.label.font.weight}", background: "{navigation.submenu.label.background}", color: "{navigation.submenu.label.color}" }, iC = { borderColor: "{content.border.color}" }, aC = { root: tC, list: oC, item: nC, submenuLabel: rC, separator: iC }, lC = { background: "{content.background}", borderColor: "{content.border.color}", borderRadius: "{content.border.radius}", color: "{content.color}", gap: "0.5rem", padding: "0.5rem 0.75rem", transitionDuration: "{transition.duration}" }, sC = { borderRadius: "{content.border.radius}", padding: "{navigation.item.padding}" }, dC = { focusBackground: "{navigation.item.focus.background}", activeBackground: "{navigation.item.active.background}", color: "{navigation.item.color}", focusColor: "{navigation.item.focus.color}", activeColor: "{navigation.item.active.color}", padding: "{navigation.item.padding}", borderRadius: "{navigation.item.border.radius}", gap: "{navigation.item.gap}", icon: { color: "{navigation.item.icon.color}", focusColor: "{navigation.item.icon.focus.color}", activeColor: "{navigation.item.icon.active.color}" } }, uC = { padding: "{navigation.list.padding}", gap: "{navigation.list.gap}", background: "{content.background}", borderColor: "{content.border.color}", borderRadius: "{content.border.radius}", shadow: "{overlay.navigation.shadow}", mobileIndent: "1rem", icon: { size: "{navigation.submenu.icon.size}", color: "{navigation.submenu.icon.color}", focusColor: "{navigation.submenu.icon.focus.color}", activeColor: "{navigation.submenu.icon.active.color}" } }, cC = { borderColor: "{content.border.color}" }, fC = { borderRadius: "50%", size: "1.75rem", color: "{text.muted.color}", hoverColor: "{text.hover.muted.color}", hoverBackground: "{content.hover.background}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, pC = { root: lC, baseItem: sC, item: dC, submenu: uC, separator: cC, mobileButton: fC }, hC = { borderRadius: "{content.border.radius}", borderWidth: "1px", transitionDuration: "{transition.duration}" }, gC = { padding: "0.5rem 0.75rem", gap: "0.5rem", sm: { padding: "0.375rem 0.625rem" }, lg: { padding: "0.625rem 0.875rem" } }, mC = { fontSize: "1rem", fontWeight: "500", sm: { fontSize: "0.875rem" }, lg: { fontSize: "1.125rem" } }, bC = { size: "1.125rem", sm: { size: "1rem" }, lg: { size: "1.25rem" } }, vC = { width: "1.75rem", height: "1.75rem", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", offset: "{focus.ring.offset}" } }, yC = { size: "1rem", sm: { size: "0.875rem" }, lg: { size: "1.125rem" } }, kC = { root: { borderWidth: "1px" } }, wC = { content: { padding: "0" } }, CC = { light: { info: { background: "color-mix(in srgb, {blue.50}, transparent 5%)", borderColor: "{blue.200}", color: "{blue.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {blue.500}, transparent 96%)", closeButton: { hoverBackground: "{blue.100}", focusRing: { color: "{blue.600}", shadow: "none" } }, outlined: { color: "{blue.600}", borderColor: "{blue.600}" }, simple: { color: "{blue.600}" } }, success: { background: "color-mix(in srgb, {green.50}, transparent 5%)", borderColor: "{green.200}", color: "{green.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {green.500}, transparent 96%)", closeButton: { hoverBackground: "{green.100}", focusRing: { color: "{green.600}", shadow: "none" } }, outlined: { color: "{green.600}", borderColor: "{green.600}" }, simple: { color: "{green.600}" } }, warn: { background: "color-mix(in srgb,{yellow.50}, transparent 5%)", borderColor: "{yellow.200}", color: "{yellow.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {yellow.500}, transparent 96%)", closeButton: { hoverBackground: "{yellow.100}", focusRing: { color: "{yellow.600}", shadow: "none" } }, outlined: { color: "{yellow.600}", borderColor: "{yellow.600}" }, simple: { color: "{yellow.600}" } }, error: { background: "color-mix(in srgb, {red.50}, transparent 5%)", borderColor: "{red.200}", color: "{red.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {red.500}, transparent 96%)", closeButton: { hoverBackground: "{red.100}", focusRing: { color: "{red.600}", shadow: "none" } }, outlined: { color: "{red.600}", borderColor: "{red.600}" }, simple: { color: "{red.600}" } }, secondary: { background: "{surface.100}", borderColor: "{surface.200}", color: "{surface.600}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.500}, transparent 96%)", closeButton: { hoverBackground: "{surface.200}", focusRing: { color: "{surface.600}", shadow: "none" } }, outlined: { color: "{surface.500}", borderColor: "{surface.500}" }, simple: { color: "{surface.500}" } }, contrast: { background: "{surface.900}", borderColor: "{surface.950}", color: "{surface.50}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.950}, transparent 96%)", closeButton: { hoverBackground: "{surface.800}", focusRing: { color: "{surface.50}", shadow: "none" } }, outlined: { color: "{surface.950}", borderColor: "{surface.950}" }, simple: { color: "{surface.950}" } } }, dark: { info: { background: "color-mix(in srgb, {blue.500}, transparent 84%)", borderColor: "color-mix(in srgb, {blue.700}, transparent 64%)", color: "{blue.500}", shadow: "0px 4px 8px 0px color-mix(in srgb, {blue.500}, transparent 96%)", closeButton: { hoverBackground: "rgba(255, 255, 255, 0.05)", focusRing: { color: "{blue.500}", shadow: "none" } }, outlined: { color: "{blue.500}", borderColor: "{blue.500}" }, simple: { color: "{blue.500}" } }, success: { background: "color-mix(in srgb, {green.500}, transparent 84%)", borderColor: "color-mix(in srgb, {green.700}, transparent 64%)", color: "{green.500}", shadow: "0px 4px 8px 0px color-mix(in srgb, {green.500}, transparent 96%)", closeButton: { hoverBackground: "rgba(255, 255, 255, 0.05)", focusRing: { color: "{green.500}", shadow: "none" } }, outlined: { color: "{green.500}", borderColor: "{green.500}" }, simple: { color: "{green.500}" } }, warn: { background: "color-mix(in srgb, {yellow.500}, transparent 84%)", borderColor: "color-mix(in srgb, {yellow.700}, transparent 64%)", color: "{yellow.500}", shadow: "0px 4px 8px 0px color-mix(in srgb, {yellow.500}, transparent 96%)", closeButton: { hoverBackground: "rgba(255, 255, 255, 0.05)", focusRing: { color: "{yellow.500}", shadow: "none" } }, outlined: { color: "{yellow.500}", borderColor: "{yellow.500}" }, simple: { color: "{yellow.500}" } }, error: { background: "color-mix(in srgb, {red.500}, transparent 84%)", borderColor: "color-mix(in srgb, {red.700}, transparent 64%)", color: "{red.500}", shadow: "0px 4px 8px 0px color-mix(in srgb, {red.500}, transparent 96%)", closeButton: { hoverBackground: "rgba(255, 255, 255, 0.05)", focusRing: { color: "{red.500}", shadow: "none" } }, outlined: { color: "{red.500}", borderColor: "{red.500}" }, simple: { color: "{red.500}" } }, secondary: { background: "{surface.800}", borderColor: "{surface.700}", color: "{surface.300}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.500}, transparent 96%)", closeButton: { hoverBackground: "{surface.700}", focusRing: { color: "{surface.300}", shadow: "none" } }, outlined: { color: "{surface.400}", borderColor: "{surface.400}" }, simple: { color: "{surface.400}" } }, contrast: { background: "{surface.0}", borderColor: "{surface.100}", color: "{surface.950}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.950}, transparent 96%)", closeButton: { hoverBackground: "{surface.100}", focusRing: { color: "{surface.950}", shadow: "none" } }, outlined: { color: "{surface.0}", borderColor: "{surface.0}" }, simple: { color: "{surface.0}" } } } }, $C = { root: hC, content: gC, text: mC, icon: bC, closeButton: vC, closeIcon: yC, outlined: kC, simple: wC, colorScheme: CC }, xC = { borderRadius: "{content.border.radius}", gap: "1rem" }, SC = { background: "{content.border.color}", size: "0.5rem" }, OC = { gap: "0.5rem" }, _C = { size: "0.5rem" }, BC = { size: "1rem" }, TC = { verticalGap: "0.5rem", horizontalGap: "1rem" }, IC = { root: xC, meters: SC, label: OC, labelMarker: _C, labelIcon: BC, labelList: TC }, LC = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", filledHoverBackground: "{form.field.filled.hover.background}", filledFocusBackground: "{form.field.filled.focus.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.focus.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", placeholderColor: "{form.field.placeholder.color}", invalidPlaceholderColor: "{form.field.invalid.placeholder.color}", shadow: "{form.field.shadow}", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{form.field.focus.ring.width}", style: "{form.field.focus.ring.style}", color: "{form.field.focus.ring.color}", offset: "{form.field.focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { fontSize: "{form.field.sm.font.size}", paddingX: "{form.field.sm.padding.x}", paddingY: "{form.field.sm.padding.y}" }, lg: { fontSize: "{form.field.lg.font.size}", paddingX: "{form.field.lg.padding.x}", paddingY: "{form.field.lg.padding.y}" } }, PC = { width: "2.5rem", color: "{form.field.icon.color}" }, AC = { background: "{overlay.select.background}", borderColor: "{overlay.select.border.color}", borderRadius: "{overlay.select.border.radius}", color: "{overlay.select.color}", shadow: "{overlay.select.shadow}" }, EC = { padding: "{list.padding}", gap: "{list.gap}", header: { padding: "{list.header.padding}" } }, zC = { focusBackground: "{list.option.focus.background}", selectedBackground: "{list.option.selected.background}", selectedFocusBackground: "{list.option.selected.focus.background}", color: "{list.option.color}", focusColor: "{list.option.focus.color}", selectedColor: "{list.option.selected.color}", selectedFocusColor: "{list.option.selected.focus.color}", padding: "{list.option.padding}", borderRadius: "{list.option.border.radius}", gap: "0.5rem" }, RC = { background: "{list.option.group.background}", color: "{list.option.group.color}", fontWeight: "{list.option.group.font.weight}", padding: "{list.option.group.padding}" }, MC = { color: "{form.field.icon.color}" }, DC = { borderRadius: "{border.radius.sm}" }, FC = { padding: "{list.option.padding}" }, jC = { root: LC, dropdown: PC, overlay: AC, list: EC, option: zC, optionGroup: RC, chip: DC, clearIcon: MC, emptyMessage: FC }, VC = { gap: "1.125rem" }, NC = { gap: "0.5rem" }, HC = { root: VC, controls: NC }, WC = { gutter: "0.75rem", transitionDuration: "{transition.duration}" }, KC = { background: "{content.background}", hoverBackground: "{content.hover.background}", selectedBackground: "{highlight.background}", borderColor: "{content.border.color}", color: "{content.color}", selectedColor: "{highlight.color}", hoverColor: "{content.hover.color}", padding: "0.75rem 1rem", toggleablePadding: "0.75rem 1rem 1.25rem 1rem", borderRadius: "{content.border.radius}" }, UC = { background: "{content.background}", hoverBackground: "{content.hover.background}", borderColor: "{content.border.color}", color: "{text.muted.color}", hoverColor: "{text.color}", size: "1.5rem", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, GC = { color: "{content.border.color}", borderRadius: "{content.border.radius}", height: "24px" }, qC = { root: WC, node: KC, nodeToggleButton: UC, connector: GC }, YC = { outline: { width: "2px", color: "{content.background}" } }, ZC = { root: YC }, XC = { padding: "0.5rem 1rem", gap: "0.25rem", borderRadius: "{content.border.radius}", background: "{content.background}", color: "{content.color}", transitionDuration: "{transition.duration}" }, JC = { background: "transparent", hoverBackground: "{content.hover.background}", selectedBackground: "{highlight.background}", color: "{text.muted.color}", hoverColor: "{text.hover.muted.color}", selectedColor: "{highlight.color}", width: "2.5rem", height: "2.5rem", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, QC = { color: "{text.muted.color}" }, e$ = { maxWidth: "2.5rem" }, t$ = { root: XC, navButton: JC, currentPageReport: QC, jumpToPageInput: e$ }, o$ = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", borderRadius: "{content.border.radius}" }, n$ = { background: "transparent", color: "{text.color}", padding: "1.125rem", borderColor: "{content.border.color}", borderWidth: "0", borderRadius: "0" }, r$ = { padding: "0.375rem 1.125rem" }, i$ = { fontWeight: "600" }, a$ = { padding: "0 1.125rem 1.125rem 1.125rem" }, l$ = { padding: "0 1.125rem 1.125rem 1.125rem" }, s$ = { root: o$, header: n$, toggleableHeader: r$, title: i$, content: a$, footer: l$ }, d$ = { gap: "0.5rem", transitionDuration: "{transition.duration}" }, u$ = { background: "{content.background}", borderColor: "{content.border.color}", borderWidth: "1px", color: "{content.color}", padding: "0.25rem 0.25rem", borderRadius: "{content.border.radius}", first: { borderWidth: "1px", topBorderRadius: "{content.border.radius}" }, last: { borderWidth: "1px", bottomBorderRadius: "{content.border.radius}" } }, c$ = { focusBackground: "{navigation.item.focus.background}", color: "{navigation.item.color}", focusColor: "{navigation.item.focus.color}", gap: "0.5rem", padding: "{navigation.item.padding}", borderRadius: "{content.border.radius}", icon: { color: "{navigation.item.icon.color}", focusColor: "{navigation.item.icon.focus.color}" } }, f$ = { indent: "1rem" }, p$ = { color: "{navigation.submenu.icon.color}", focusColor: "{navigation.submenu.icon.focus.color}" }, h$ = { root: d$, panel: u$, item: c$, submenu: f$, submenuIcon: p$ }, g$ = { background: "{content.border.color}", borderRadius: "{content.border.radius}", height: ".75rem" }, m$ = { color: "{form.field.icon.color}" }, b$ = { background: "{overlay.popover.background}", borderColor: "{overlay.popover.border.color}", borderRadius: "{overlay.popover.border.radius}", color: "{overlay.popover.color}", padding: "{overlay.popover.padding}", shadow: "{overlay.popover.shadow}" }, v$ = { gap: "0.5rem" }, y$ = { light: { strength: { weakBackground: "{red.500}", mediumBackground: "{amber.500}", strongBackground: "{green.500}" } }, dark: { strength: { weakBackground: "{red.400}", mediumBackground: "{amber.400}", strongBackground: "{green.400}" } } }, k$ = { meter: g$, icon: m$, overlay: b$, content: v$, colorScheme: y$ }, w$ = { gap: "1.125rem" }, C$ = { gap: "0.5rem" }, $$ = { root: w$, controls: C$ }, x$ = { background: "{overlay.popover.background}", borderColor: "{overlay.popover.border.color}", color: "{overlay.popover.color}", borderRadius: "{overlay.popover.border.radius}", shadow: "{overlay.popover.shadow}", gutter: "10px", arrowOffset: "1.25rem" }, S$ = { padding: "{overlay.popover.padding}" }, O$ = { root: x$, content: S$ }, _$ = { background: "{content.border.color}", borderRadius: "{content.border.radius}", height: "1.25rem" }, B$ = { background: "{primary.color}" }, T$ = { color: "{primary.contrast.color}", fontSize: "0.75rem", fontWeight: "600" }, I$ = { root: _$, value: B$, label: T$ }, L$ = { light: { root: { colorOne: "{red.500}", colorTwo: "{blue.500}", colorThree: "{green.500}", colorFour: "{yellow.500}" } }, dark: { root: { colorOne: "{red.400}", colorTwo: "{blue.400}", colorThree: "{green.400}", colorFour: "{yellow.400}" } } }, P$ = { colorScheme: L$ }, A$ = { width: "1.25rem", height: "1.25rem", background: "{form.field.background}", checkedBackground: "{primary.color}", checkedHoverBackground: "{primary.hover.color}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.border.color}", checkedBorderColor: "{primary.color}", checkedHoverBorderColor: "{primary.hover.color}", checkedFocusBorderColor: "{primary.color}", checkedDisabledBorderColor: "{form.field.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", shadow: "{form.field.shadow}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { width: "1rem", height: "1rem" }, lg: { width: "1.5rem", height: "1.5rem" } }, E$ = { size: "0.75rem", checkedColor: "{primary.contrast.color}", checkedHoverColor: "{primary.contrast.color}", disabledColor: "{form.field.disabled.color}", sm: { size: "0.5rem" }, lg: { size: "1rem" } }, z$ = { root: A$, icon: E$ }, R$ = { gap: "0.25rem", transitionDuration: "{transition.duration}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, M$ = { size: "1rem", color: "{text.muted.color}", hoverColor: "{primary.color}", activeColor: "{primary.color}" }, D$ = { root: R$, icon: M$ }, F$ = { light: { root: { background: "rgba(0,0,0,0.1)" } }, dark: { root: { background: "rgba(255,255,255,0.3)" } } }, j$ = { colorScheme: F$ }, V$ = { transitionDuration: "{transition.duration}" }, N$ = { size: "9px", borderRadius: "{border.radius.sm}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, H$ = { light: { bar: { background: "{surface.100}" } }, dark: { bar: { background: "{surface.800}" } } }, W$ = { root: V$, bar: N$, colorScheme: H$ }, K$ = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", filledHoverBackground: "{form.field.filled.hover.background}", filledFocusBackground: "{form.field.filled.focus.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.focus.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", placeholderColor: "{form.field.placeholder.color}", invalidPlaceholderColor: "{form.field.invalid.placeholder.color}", shadow: "{form.field.shadow}", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{form.field.focus.ring.width}", style: "{form.field.focus.ring.style}", color: "{form.field.focus.ring.color}", offset: "{form.field.focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { fontSize: "{form.field.sm.font.size}", paddingX: "{form.field.sm.padding.x}", paddingY: "{form.field.sm.padding.y}" }, lg: { fontSize: "{form.field.lg.font.size}", paddingX: "{form.field.lg.padding.x}", paddingY: "{form.field.lg.padding.y}" } }, U$ = { width: "2.5rem", color: "{form.field.icon.color}" }, G$ = { background: "{overlay.select.background}", borderColor: "{overlay.select.border.color}", borderRadius: "{overlay.select.border.radius}", color: "{overlay.select.color}", shadow: "{overlay.select.shadow}" }, q$ = { padding: "{list.padding}", gap: "{list.gap}", header: { padding: "{list.header.padding}" } }, Y$ = { focusBackground: "{list.option.focus.background}", selectedBackground: "{list.option.selected.background}", selectedFocusBackground: "{list.option.selected.focus.background}", color: "{list.option.color}", focusColor: "{list.option.focus.color}", selectedColor: "{list.option.selected.color}", selectedFocusColor: "{list.option.selected.focus.color}", padding: "{list.option.padding}", borderRadius: "{list.option.border.radius}" }, Z$ = { background: "{list.option.group.background}", color: "{list.option.group.color}", fontWeight: "{list.option.group.font.weight}", padding: "{list.option.group.padding}" }, X$ = { color: "{form.field.icon.color}" }, J$ = { color: "{list.option.color}", gutterStart: "-0.375rem", gutterEnd: "0.375rem" }, Q$ = { padding: "{list.option.padding}" }, ex = { root: K$, dropdown: U$, overlay: G$, list: q$, option: Y$, optionGroup: Z$, clearIcon: X$, checkmark: J$, emptyMessage: Q$ }, tx = { borderRadius: "{form.field.border.radius}" }, ox = { light: { root: { invalidBorderColor: "{form.field.invalid.border.color}" } }, dark: { root: { invalidBorderColor: "{form.field.invalid.border.color}" } } }, nx = { root: tx, colorScheme: ox }, rx = { borderRadius: "{content.border.radius}" }, ix = { light: { root: { background: "{surface.200}", animationBackground: "rgba(255,255,255,0.4)" } }, dark: { root: { background: "rgba(255, 255, 255, 0.06)", animationBackground: "rgba(255, 255, 255, 0.04)" } } }, ax = { root: rx, colorScheme: ix }, lx = { transitionDuration: "{transition.duration}" }, sx = { background: "{content.border.color}", borderRadius: "{content.border.radius}", size: "3px" }, dx = { background: "{primary.color}" }, ux = { width: "20px", height: "20px", borderRadius: "50%", background: "{content.border.color}", hoverBackground: "{content.border.color}", content: { borderRadius: "50%", hoverBackground: "{content.background}", width: "16px", height: "16px", shadow: "0px 0.5px 0px 0px rgba(0, 0, 0, 0.08), 0px 1px 1px 0px rgba(0, 0, 0, 0.14)" }, focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, cx = { light: { handle: { content: { background: "{surface.0}" } } }, dark: { handle: { content: { background: "{surface.950}" } } } }, fx = { root: lx, track: sx, range: dx, handle: ux, colorScheme: cx }, px = { gap: "0.5rem", transitionDuration: "{transition.duration}" }, hx = { root: px }, gx = { borderRadius: "{form.field.border.radius}", roundedBorderRadius: "2rem", raisedShadow: "0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)" }, mx = { root: gx }, bx = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", transitionDuration: "{transition.duration}" }, vx = { background: "{content.border.color}" }, yx = { size: "24px", background: "transparent", borderRadius: "{content.border.radius}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, kx = { root: bx, gutter: vx, handle: yx }, wx = { transitionDuration: "{transition.duration}" }, Cx = { background: "{content.border.color}", activeBackground: "{primary.color}", margin: "0 0 0 1.625rem", size: "2px" }, $x = { padding: "0.5rem", gap: "1rem" }, xx = { padding: "0", borderRadius: "{content.border.radius}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" }, gap: "0.5rem" }, Sx = { color: "{text.muted.color}", activeColor: "{primary.color}", fontWeight: "500" }, Ox = { background: "{content.background}", activeBackground: "{content.background}", borderColor: "{content.border.color}", activeBorderColor: "{content.border.color}", color: "{text.muted.color}", activeColor: "{primary.color}", size: "2rem", fontSize: "1.143rem", fontWeight: "500", borderRadius: "50%", shadow: "0px 0.5px 0px 0px rgba(0, 0, 0, 0.06), 0px 1px 1px 0px rgba(0, 0, 0, 0.12)" }, _x = { padding: "0.875rem 0.5rem 1.125rem 0.5rem" }, Bx = { background: "{content.background}", color: "{content.color}", padding: "0", indent: "1rem" }, Tx = { root: wx, separator: Cx, step: $x, stepHeader: xx, stepTitle: Sx, stepNumber: Ox, steppanels: _x, steppanel: Bx }, Ix = { transitionDuration: "{transition.duration}" }, Lx = { background: "{content.border.color}" }, Px = { borderRadius: "{content.border.radius}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" }, gap: "0.5rem" }, Ax = { color: "{text.muted.color}", activeColor: "{primary.color}", fontWeight: "500" }, Ex = { background: "{content.background}", activeBackground: "{content.background}", borderColor: "{content.border.color}", activeBorderColor: "{content.border.color}", color: "{text.muted.color}", activeColor: "{primary.color}", size: "2rem", fontSize: "1.143rem", fontWeight: "500", borderRadius: "50%", shadow: "0px 0.5px 0px 0px rgba(0, 0, 0, 0.06), 0px 1px 1px 0px rgba(0, 0, 0, 0.12)" }, zx = { root: Ix, separator: Lx, itemLink: Px, itemLabel: Ax, itemNumber: Ex }, Rx = { transitionDuration: "{transition.duration}" }, Mx = { borderWidth: "0 0 1px 0", background: "{content.background}", borderColor: "{content.border.color}" }, Dx = { background: "transparent", hoverBackground: "transparent", activeBackground: "transparent", borderWidth: "0 0 1px 0", borderColor: "{content.border.color}", hoverBorderColor: "{content.border.color}", activeBorderColor: "{primary.color}", color: "{text.muted.color}", hoverColor: "{text.color}", activeColor: "{primary.color}", padding: "1rem 1.125rem", fontWeight: "600", margin: "0 0 -1px 0", gap: "0.5rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, Fx = { color: "{text.muted.color}", hoverColor: "{text.color}", activeColor: "{primary.color}" }, jx = { height: "1px", bottom: "-1px", background: "{primary.color}" }, Vx = { root: Rx, tablist: Mx, item: Dx, itemIcon: Fx, activeBar: jx }, Nx = { transitionDuration: "{transition.duration}" }, Hx = { borderWidth: "0 0 1px 0", background: "{content.background}", borderColor: "{content.border.color}" }, Wx = { background: "transparent", hoverBackground: "transparent", activeBackground: "transparent", borderWidth: "0 0 1px 0", borderColor: "{content.border.color}", hoverBorderColor: "{content.border.color}", activeBorderColor: "{primary.color}", color: "{text.muted.color}", hoverColor: "{text.color}", activeColor: "{primary.color}", padding: "1rem 1.125rem", fontWeight: "600", margin: "0 0 -1px 0", gap: "0.5rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "-1px", shadow: "{focus.ring.shadow}" } }, Kx = { background: "{content.background}", color: "{content.color}", padding: "0.875rem 1.125rem 1.125rem 1.125rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "inset {focus.ring.shadow}" } }, Ux = { background: "{content.background}", color: "{text.muted.color}", hoverColor: "{text.color}", width: "2.5rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "-1px", shadow: "{focus.ring.shadow}" } }, Gx = { height: "1px", bottom: "-1px", background: "{primary.color}" }, qx = { light: { navButton: { shadow: "0px 0px 10px 50px rgba(255, 255, 255, 0.6)" } }, dark: { navButton: { shadow: "0px 0px 10px 50px color-mix(in srgb, {content.background}, transparent 50%)" } } }, Yx = { root: Nx, tablist: Hx, tab: Wx, tabpanel: Kx, navButton: Ux, activeBar: Gx, colorScheme: qx }, Zx = { transitionDuration: "{transition.duration}" }, Xx = { background: "{content.background}", borderColor: "{content.border.color}" }, Jx = { borderColor: "{content.border.color}", activeBorderColor: "{primary.color}", color: "{text.muted.color}", hoverColor: "{text.color}", activeColor: "{primary.color}" }, Qx = { background: "{content.background}", color: "{content.color}" }, e4 = { background: "{content.background}", color: "{text.muted.color}", hoverColor: "{text.color}" }, t4 = { light: { navButton: { shadow: "0px 0px 10px 50px rgba(255, 255, 255, 0.6)" } }, dark: { navButton: { shadow: "0px 0px 10px 50px color-mix(in srgb, {content.background}, transparent 50%)" } } }, o4 = { root: Zx, tabList: Xx, tab: Jx, tabPanel: Qx, navButton: e4, colorScheme: t4 }, n4 = { fontSize: "0.875rem", fontWeight: "700", padding: "0.25rem 0.5rem", gap: "0.25rem", borderRadius: "{content.border.radius}", roundedBorderRadius: "{border.radius.xl}" }, r4 = { size: "0.75rem" }, i4 = { light: { primary: { background: "{primary.100}", color: "{primary.700}" }, secondary: { background: "{surface.100}", color: "{surface.600}" }, success: { background: "{green.100}", color: "{green.700}" }, info: { background: "{sky.100}", color: "{sky.700}" }, warn: { background: "{orange.100}", color: "{orange.700}" }, danger: { background: "{red.100}", color: "{red.700}" }, contrast: { background: "{surface.950}", color: "{surface.0}" } }, dark: { primary: { background: "color-mix(in srgb, {primary.500}, transparent 84%)", color: "{primary.300}" }, secondary: { background: "{surface.800}", color: "{surface.300}" }, success: { background: "color-mix(in srgb, {green.500}, transparent 84%)", color: "{green.300}" }, info: { background: "color-mix(in srgb, {sky.500}, transparent 84%)", color: "{sky.300}" }, warn: { background: "color-mix(in srgb, {orange.500}, transparent 84%)", color: "{orange.300}" }, danger: { background: "color-mix(in srgb, {red.500}, transparent 84%)", color: "{red.300}" }, contrast: { background: "{surface.0}", color: "{surface.950}" } } }, a4 = { root: n4, icon: r4, colorScheme: i4 }, l4 = { background: "{form.field.background}", borderColor: "{form.field.border.color}", color: "{form.field.color}", height: "18rem", padding: "{form.field.padding.y} {form.field.padding.x}", borderRadius: "{form.field.border.radius}" }, s4 = { gap: "0.25rem" }, d4 = { margin: "2px 0" }, u4 = { root: l4, prompt: s4, commandResponse: d4 }, c4 = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", filledHoverBackground: "{form.field.filled.hover.background}", filledFocusBackground: "{form.field.filled.focus.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.focus.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", placeholderColor: "{form.field.placeholder.color}", invalidPlaceholderColor: "{form.field.invalid.placeholder.color}", shadow: "{form.field.shadow}", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{form.field.focus.ring.width}", style: "{form.field.focus.ring.style}", color: "{form.field.focus.ring.color}", offset: "{form.field.focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { fontSize: "{form.field.sm.font.size}", paddingX: "{form.field.sm.padding.x}", paddingY: "{form.field.sm.padding.y}" }, lg: { fontSize: "{form.field.lg.font.size}", paddingX: "{form.field.lg.padding.x}", paddingY: "{form.field.lg.padding.y}" } }, f4 = { root: c4 }, p4 = { background: "{content.background}", borderColor: "{content.border.color}", color: "{content.color}", borderRadius: "{content.border.radius}", shadow: "{overlay.navigation.shadow}", transitionDuration: "{transition.duration}" }, h4 = { padding: "{navigation.list.padding}", gap: "{navigation.list.gap}" }, g4 = { focusBackground: "{navigation.item.focus.background}", activeBackground: "{navigation.item.active.background}", color: "{navigation.item.color}", focusColor: "{navigation.item.focus.color}", activeColor: "{navigation.item.active.color}", padding: "{navigation.item.padding}", borderRadius: "{navigation.item.border.radius}", gap: "{navigation.item.gap}", icon: { color: "{navigation.item.icon.color}", focusColor: "{navigation.item.icon.focus.color}", activeColor: "{navigation.item.icon.active.color}" } }, m4 = { mobileIndent: "1rem" }, b4 = { size: "{navigation.submenu.icon.size}", color: "{navigation.submenu.icon.color}", focusColor: "{navigation.submenu.icon.focus.color}", activeColor: "{navigation.submenu.icon.active.color}" }, v4 = { borderColor: "{content.border.color}" }, y4 = { root: p4, list: h4, item: g4, submenu: m4, submenuIcon: b4, separator: v4 }, k4 = { minHeight: "5rem" }, w4 = { eventContent: { padding: "1rem 0" } }, C4 = { eventContent: { padding: "0 1rem" } }, $4 = { size: "1.125rem", borderRadius: "50%", borderWidth: "2px", background: "{content.background}", borderColor: "{content.border.color}", content: { borderRadius: "50%", size: "0.375rem", background: "{primary.color}", insetShadow: "0px 0.5px 0px 0px rgba(0, 0, 0, 0.06), 0px 1px 1px 0px rgba(0, 0, 0, 0.12)" } }, x4 = { color: "{content.border.color}", size: "2px" }, S4 = { event: k4, horizontal: w4, vertical: C4, eventMarker: $4, eventConnector: x4 }, O4 = { width: "25rem", borderRadius: "{content.border.radius}", borderWidth: "1px", transitionDuration: "{transition.duration}" }, _4 = { size: "1.125rem" }, B4 = { padding: "{overlay.popover.padding}", gap: "0.5rem" }, T4 = { gap: "0.5rem" }, I4 = { fontWeight: "500", fontSize: "1rem" }, L4 = { fontWeight: "500", fontSize: "0.875rem" }, P4 = { width: "1.75rem", height: "1.75rem", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", offset: "{focus.ring.offset}" } }, A4 = { size: "1rem" }, E4 = { light: { root: { blur: "1.5px" }, info: { background: "color-mix(in srgb, {blue.50}, transparent 5%)", borderColor: "{blue.200}", color: "{blue.600}", detailColor: "{surface.700}", shadow: "0px 4px 8px 0px color-mix(in srgb, {blue.500}, transparent 96%)", closeButton: { hoverBackground: "{blue.100}", focusRing: { color: "{blue.600}", shadow: "none" } } }, success: { background: "color-mix(in srgb, {green.50}, transparent 5%)", borderColor: "{green.200}", color: "{green.600}", detailColor: "{surface.700}", shadow: "0px 4px 8px 0px color-mix(in srgb, {green.500}, transparent 96%)", closeButton: { hoverBackground: "{green.100}", focusRing: { color: "{green.600}", shadow: "none" } } }, warn: { background: "color-mix(in srgb,{yellow.50}, transparent 5%)", borderColor: "{yellow.200}", color: "{yellow.600}", detailColor: "{surface.700}", shadow: "0px 4px 8px 0px color-mix(in srgb, {yellow.500}, transparent 96%)", closeButton: { hoverBackground: "{yellow.100}", focusRing: { color: "{yellow.600}", shadow: "none" } } }, error: { background: "color-mix(in srgb, {red.50}, transparent 5%)", borderColor: "{red.200}", color: "{red.600}", detailColor: "{surface.700}", shadow: "0px 4px 8px 0px color-mix(in srgb, {red.500}, transparent 96%)", closeButton: { hoverBackground: "{red.100}", focusRing: { color: "{red.600}", shadow: "none" } } }, secondary: { background: "{surface.100}", borderColor: "{surface.200}", color: "{surface.600}", detailColor: "{surface.700}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.500}, transparent 96%)", closeButton: { hoverBackground: "{surface.200}", focusRing: { color: "{surface.600}", shadow: "none" } } }, contrast: { background: "{surface.900}", borderColor: "{surface.950}", color: "{surface.50}", detailColor: "{surface.0}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.950}, transparent 96%)", closeButton: { hoverBackground: "{surface.800}", focusRing: { color: "{surface.50}", shadow: "none" } } } }, dark: { root: { blur: "10px" }, info: { background: "color-mix(in srgb, {blue.500}, transparent 84%)", borderColor: "color-mix(in srgb, {blue.700}, transparent 64%)", color: "{blue.500}", detailColor: "{surface.0}", shadow: "0px 4px 8px 0px color-mix(in srgb, {blue.500}, transparent 96%)", closeButton: { hoverBackground: "rgba(255, 255, 255, 0.05)", focusRing: { color: "{blue.500}", shadow: "none" } } }, success: { background: "color-mix(in srgb, {green.500}, transparent 84%)", borderColor: "color-mix(in srgb, {green.700}, transparent 64%)", color: "{green.500}", detailColor: "{surface.0}", shadow: "0px 4px 8px 0px color-mix(in srgb, {green.500}, transparent 96%)", closeButton: { hoverBackground: "rgba(255, 255, 255, 0.05)", focusRing: { color: "{green.500}", shadow: "none" } } }, warn: { background: "color-mix(in srgb, {yellow.500}, transparent 84%)", borderColor: "color-mix(in srgb, {yellow.700}, transparent 64%)", color: "{yellow.500}", detailColor: "{surface.0}", shadow: "0px 4px 8px 0px color-mix(in srgb, {yellow.500}, transparent 96%)", closeButton: { hoverBackground: "rgba(255, 255, 255, 0.05)", focusRing: { color: "{yellow.500}", shadow: "none" } } }, error: { background: "color-mix(in srgb, {red.500}, transparent 84%)", borderColor: "color-mix(in srgb, {red.700}, transparent 64%)", color: "{red.500}", detailColor: "{surface.0}", shadow: "0px 4px 8px 0px color-mix(in srgb, {red.500}, transparent 96%)", closeButton: { hoverBackground: "rgba(255, 255, 255, 0.05)", focusRing: { color: "{red.500}", shadow: "none" } } }, secondary: { background: "{surface.800}", borderColor: "{surface.700}", color: "{surface.300}", detailColor: "{surface.0}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.500}, transparent 96%)", closeButton: { hoverBackground: "{surface.700}", focusRing: { color: "{surface.300}", shadow: "none" } } }, contrast: { background: "{surface.0}", borderColor: "{surface.100}", color: "{surface.950}", detailColor: "{surface.950}", shadow: "0px 4px 8px 0px color-mix(in srgb, {surface.950}, transparent 96%)", closeButton: { hoverBackground: "{surface.100}", focusRing: { color: "{surface.950}", shadow: "none" } } } } }, z4 = { root: O4, icon: _4, content: B4, text: T4, summary: I4, detail: L4, closeButton: P4, closeIcon: A4, colorScheme: E4 }, R4 = { padding: "0.25rem", borderRadius: "{content.border.radius}", gap: "0.5rem", fontWeight: "500", disabledBackground: "{form.field.disabled.background}", disabledBorderColor: "{form.field.disabled.background}", disabledColor: "{form.field.disabled.color}", invalidBorderColor: "{form.field.invalid.border.color}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { fontSize: "{form.field.sm.font.size}", padding: "0.25rem" }, lg: { fontSize: "{form.field.lg.font.size}", padding: "0.25rem" } }, M4 = { disabledColor: "{form.field.disabled.color}" }, D4 = { padding: "0.25rem 0.75rem", borderRadius: "{content.border.radius}", checkedShadow: "0px 1px 2px 0px rgba(0, 0, 0, 0.02), 0px 1px 2px 0px rgba(0, 0, 0, 0.04)", sm: { padding: "0.25rem 0.75rem" }, lg: { padding: "0.25rem 0.75rem" } }, F4 = { light: { root: { background: "{surface.100}", checkedBackground: "{surface.100}", hoverBackground: "{surface.100}", borderColor: "{surface.100}", color: "{surface.500}", hoverColor: "{surface.700}", checkedColor: "{surface.900}", checkedBorderColor: "{surface.100}" }, content: { checkedBackground: "{surface.0}" }, icon: { color: "{surface.500}", hoverColor: "{surface.700}", checkedColor: "{surface.900}" } }, dark: { root: { background: "{surface.950}", checkedBackground: "{surface.950}", hoverBackground: "{surface.950}", borderColor: "{surface.950}", color: "{surface.400}", hoverColor: "{surface.300}", checkedColor: "{surface.0}", checkedBorderColor: "{surface.950}" }, content: { checkedBackground: "{surface.800}" }, icon: { color: "{surface.400}", hoverColor: "{surface.300}", checkedColor: "{surface.0}" } } }, j4 = { root: R4, icon: M4, content: D4, colorScheme: F4 }, V4 = { width: "2.5rem", height: "1.5rem", borderRadius: "30px", gap: "0.25rem", shadow: "{form.field.shadow}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" }, borderWidth: "1px", borderColor: "transparent", hoverBorderColor: "transparent", checkedBorderColor: "transparent", checkedHoverBorderColor: "transparent", invalidBorderColor: "{form.field.invalid.border.color}", transitionDuration: "{form.field.transition.duration}", slideDuration: "0.2s" }, N4 = { borderRadius: "50%", size: "1rem" }, H4 = { light: { root: { background: "{surface.300}", disabledBackground: "{form.field.disabled.background}", hoverBackground: "{surface.400}", checkedBackground: "{primary.color}", checkedHoverBackground: "{primary.hover.color}" }, handle: { background: "{surface.0}", disabledBackground: "{form.field.disabled.color}", hoverBackground: "{surface.0}", checkedBackground: "{surface.0}", checkedHoverBackground: "{surface.0}", color: "{text.muted.color}", hoverColor: "{text.color}", checkedColor: "{primary.color}", checkedHoverColor: "{primary.hover.color}" } }, dark: { root: { background: "{surface.700}", disabledBackground: "{surface.600}", hoverBackground: "{surface.600}", checkedBackground: "{primary.color}", checkedHoverBackground: "{primary.hover.color}" }, handle: { background: "{surface.400}", disabledBackground: "{surface.900}", hoverBackground: "{surface.300}", checkedBackground: "{surface.900}", checkedHoverBackground: "{surface.900}", color: "{surface.900}", hoverColor: "{surface.800}", checkedColor: "{primary.color}", checkedHoverColor: "{primary.hover.color}" } } }, W4 = { root: V4, handle: N4, colorScheme: H4 }, K4 = { background: "{content.background}", borderColor: "{content.border.color}", borderRadius: "{content.border.radius}", color: "{content.color}", gap: "0.5rem", padding: "0.75rem" }, U4 = { root: K4 }, G4 = { maxWidth: "12.5rem", gutter: "0.25rem", shadow: "{overlay.popover.shadow}", padding: "0.5rem 0.75rem", borderRadius: "{overlay.popover.border.radius}" }, q4 = { light: { root: { background: "{surface.700}", color: "{surface.0}" } }, dark: { root: { background: "{surface.700}", color: "{surface.0}" } } }, Y4 = { root: G4, colorScheme: q4 }, Z4 = { background: "{content.background}", color: "{content.color}", padding: "1rem", gap: "2px", indent: "1rem", transitionDuration: "{transition.duration}" }, X4 = { padding: "0.25rem 0.5rem", borderRadius: "{content.border.radius}", hoverBackground: "{content.hover.background}", selectedBackground: "{highlight.background}", color: "{text.color}", hoverColor: "{text.hover.color}", selectedColor: "{highlight.color}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "-1px", shadow: "{focus.ring.shadow}" }, gap: "0.25rem" }, J4 = { color: "{text.muted.color}", hoverColor: "{text.hover.muted.color}", selectedColor: "{highlight.color}" }, Q4 = { borderRadius: "50%", size: "1.75rem", hoverBackground: "{content.hover.background}", selectedHoverBackground: "{content.background}", color: "{text.muted.color}", hoverColor: "{text.hover.muted.color}", selectedHoverColor: "{primary.color}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, e6 = { size: "2rem" }, t6 = { margin: "0 0 0.5rem 0" }, o6 = { root: Z4, node: X4, nodeIcon: J4, nodeToggleButton: Q4, loadingIcon: e6, filter: t6 }, n6 = { background: "{form.field.background}", disabledBackground: "{form.field.disabled.background}", filledBackground: "{form.field.filled.background}", filledHoverBackground: "{form.field.filled.hover.background}", filledFocusBackground: "{form.field.filled.focus.background}", borderColor: "{form.field.border.color}", hoverBorderColor: "{form.field.hover.border.color}", focusBorderColor: "{form.field.focus.border.color}", invalidBorderColor: "{form.field.invalid.border.color}", color: "{form.field.color}", disabledColor: "{form.field.disabled.color}", placeholderColor: "{form.field.placeholder.color}", invalidPlaceholderColor: "{form.field.invalid.placeholder.color}", shadow: "{form.field.shadow}", paddingX: "{form.field.padding.x}", paddingY: "{form.field.padding.y}", borderRadius: "{form.field.border.radius}", focusRing: { width: "{form.field.focus.ring.width}", style: "{form.field.focus.ring.style}", color: "{form.field.focus.ring.color}", offset: "{form.field.focus.ring.offset}", shadow: "{form.field.focus.ring.shadow}" }, transitionDuration: "{form.field.transition.duration}", sm: { fontSize: "{form.field.sm.font.size}", paddingX: "{form.field.sm.padding.x}", paddingY: "{form.field.sm.padding.y}" }, lg: { fontSize: "{form.field.lg.font.size}", paddingX: "{form.field.lg.padding.x}", paddingY: "{form.field.lg.padding.y}" } }, r6 = { width: "2.5rem", color: "{form.field.icon.color}" }, i6 = { background: "{overlay.select.background}", borderColor: "{overlay.select.border.color}", borderRadius: "{overlay.select.border.radius}", color: "{overlay.select.color}", shadow: "{overlay.select.shadow}" }, a6 = { padding: "{list.padding}" }, l6 = { padding: "{list.option.padding}" }, s6 = { borderRadius: "{border.radius.sm}" }, d6 = { color: "{form.field.icon.color}" }, u6 = { root: n6, dropdown: r6, overlay: i6, tree: a6, emptyMessage: l6, chip: s6, clearIcon: d6 }, c6 = { transitionDuration: "{transition.duration}" }, f6 = { background: "{content.background}", borderColor: "{treetable.border.color}", color: "{content.color}", borderWidth: "0 0 1px 0", padding: "0.75rem 1rem" }, p6 = { background: "{content.background}", hoverBackground: "{content.hover.background}", selectedBackground: "{highlight.background}", borderColor: "{treetable.border.color}", color: "{content.color}", hoverColor: "{content.hover.color}", selectedColor: "{highlight.color}", gap: "0.5rem", padding: "0.75rem 1rem", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "-1px", shadow: "{focus.ring.shadow}" } }, h6 = { fontWeight: "600" }, g6 = { background: "{content.background}", hoverBackground: "{content.hover.background}", selectedBackground: "{highlight.background}", color: "{content.color}", hoverColor: "{content.hover.color}", selectedColor: "{highlight.color}", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "-1px", shadow: "{focus.ring.shadow}" } }, m6 = { borderColor: "{treetable.border.color}", padding: "0.75rem 1rem", gap: "0.5rem" }, b6 = { background: "{content.background}", borderColor: "{treetable.border.color}", color: "{content.color}", padding: "0.75rem 1rem" }, v6 = { fontWeight: "600" }, y6 = { background: "{content.background}", borderColor: "{treetable.border.color}", color: "{content.color}", borderWidth: "0 0 1px 0", padding: "0.75rem 1rem" }, k6 = { width: "0.5rem" }, w6 = { width: "1px", color: "{primary.color}" }, C6 = { color: "{text.muted.color}", hoverColor: "{text.hover.muted.color}", size: "0.875rem" }, $6 = { size: "2rem" }, x6 = { hoverBackground: "{content.hover.background}", selectedHoverBackground: "{content.background}", color: "{text.muted.color}", hoverColor: "{text.color}", selectedHoverColor: "{primary.color}", size: "1.75rem", borderRadius: "50%", focusRing: { width: "{focus.ring.width}", style: "{focus.ring.style}", color: "{focus.ring.color}", offset: "{focus.ring.offset}", shadow: "{focus.ring.shadow}" } }, S6 = { borderColor: "{content.border.color}", borderWidth: "0 0 1px 0" }, O6 = { borderColor: "{content.border.color}", borderWidth: "0 0 1px 0" }, _6 = { light: { root: { borderColor: "{content.border.color}" }, bodyCell: { selectedBorderColor: "{primary.100}" } }, dark: { root: { borderColor: "{surface.800}" }, bodyCell: { selectedBorderColor: "{primary.900}" } } }, B6 = { root: c6, header: f6, headerCell: p6, columnTitle: h6, row: g6, bodyCell: m6, footerCell: b6, columnFooter: v6, footer: y6, columnResizer: k6, resizeIndicator: w6, sortIcon: C6, loadingIcon: $6, nodeToggleButton: x6, paginatorTop: S6, paginatorBottom: O6, colorScheme: _6 }, T6 = { mask: { background: "{content.background}", color: "{text.muted.color}" }, icon: { size: "2rem" } }, I6 = { loader: T6 }, L6 = Object.defineProperty, P6 = Object.defineProperties, A6 = Object.getOwnPropertyDescriptors, rd = Object.getOwnPropertySymbols, E6 = Object.prototype.hasOwnProperty, z6 = Object.prototype.propertyIsEnumerable, id = (e, t, o) => t in e ? L6(e, t, { enumerable: !0, configurable: !0, writable: !0, value: o }) : e[t] = o, ad, R6 = (ad = ((e, t) => {
  for (var o in t || (t = {})) E6.call(t, o) && id(e, o, t[o]);
  if (rd) for (var o of rd(t)) z6.call(t, o) && id(e, o, t[o]);
  return e;
})({}, Yy), P6(ad, A6({ components: { accordion: $y, autocomplete: Ay, avatar: Fy, badge: Uy, blockui: Xy, breadcrumb: tk, button: rk, card: uk, carousel: mk, cascadeselect: $k, checkbox: Ok, chip: Pk, colorpicker: Mk, confirmdialog: jk, confirmpopup: Kk, contextmenu: Jk, datatable: vw, dataview: Sw, datepicker: Kw, dialog: Xw, divider: o5, dock: i5, drawer: c5, editor: b5, fieldset: C5, fileupload: I5, floatlabel: z5, galleria: Z5, iconfield: J5, iftalabel: t2, image: a2, imagecompare: s2, inlinemessage: p2, inplace: m2, inputchips: k2, inputgroup: C2, inputnumber: O2, inputotp: T2, inputtext: L2, knob: R2, listbox: W2, megamenu: eC, menu: aC, menubar: pC, message: $C, metergroup: IC, multiselect: jC, orderlist: HC, organizationchart: qC, overlaybadge: ZC, paginator: t$, panel: s$, panelmenu: h$, password: k$, picklist: $$, popover: O$, progressbar: I$, progressspinner: P$, radiobutton: z$, rating: D$, ripple: j$, scrollpanel: W$, select: ex, selectbutton: nx, skeleton: ax, slider: fx, speeddial: hx, splitbutton: mx, splitter: kx, stepper: Tx, steps: zx, tabmenu: Vx, tabs: Yx, tabview: o4, tag: a4, terminal: u4, textarea: f4, tieredmenu: y4, timeline: S4, toast: z4, togglebutton: j4, toggleswitch: W4, toolbar: U4, tooltip: Y4, tree: o6, treeselect: u6, treetable: B6, virtualscroller: I6 } }))), M6 = (...e) => zh(...e), D6 = (...e) => Nh(...e);
const sc = be(() => [
  { label: f("雾白"), value: "frost" },
  { label: f("海夜"), value: "dusk" },
  { label: f("白瓷青"), value: "porcelain" },
  { label: f("柔和浅蓝"), value: "blue" },
  { label: f("中性浅色"), value: "neutral" },
  { label: f("深色石墨"), value: "graphite" }
]), dc = be(() => [
  { label: f("纸面"), value: "snow" },
  { label: f("碳墨"), value: "night" },
  { label: f("墨夜"), value: "ink" },
  { label: f("柔和灰蓝"), value: "slate" },
  { label: f("Ubuntu 茄紫"), value: "ubuntu" },
  { label: f("石墨深色"), value: "graphite" },
  { label: f("低对比浅色"), value: "light" },
  { label: f("自定义"), value: "custom" }
]), uc = document.documentElement.hasAttribute("data-offline-sample") ? "ssh-workbench.meridian-preview.appearance.v1" : "ssh-workbench.appearance.v1", ld = /^#[\da-f]{6}$/i, Dn = { green: "#89c8ae", brightGreen: "#93cfb8", blue: "#96b9df", brightBlue: "#b1cfee" }, _a = { green: "#37624f", brightGreen: "#285f47", blue: "#2f5183", brightBlue: "#315b8e" }, Ba = {
  night: { ...Dn, background: "#17181c", foreground: "#e3e6ee", green: "#6bd5af", brightGreen: "#8be5bc", blue: "#8fc1ff", brightBlue: "#a0cdff", yellow: "#efbd6f", cyan: "#77d0de", magenta: "#d9a4d5", red: "#ff8b83" },
  snow: { ..._a, background: "#ffffff", foreground: "#262a35", green: "#096f55", brightGreen: "#04654b", blue: "#165f91", brightBlue: "#144b73", yellow: "#965007", cyan: "#016883", magenta: "#94416d", red: "#b53437" },
  ink: { ...Dn, background: "#141920", foreground: "#dde5ed", green: "#6bdfb4", blue: "#87b9fa", yellow: "#efbd74", cyan: "#69d6d2", magenta: "#caaff7" },
  slate: { ...Dn, background: "#28384a", foreground: "#e5edf6" },
  ubuntu: {
    background: "#300a24",
    foreground: "#eeeeec",
    green: "#8ae234",
    brightGreen: "#a7e45f",
    blue: "#729fcf",
    brightBlue: "#a4c6ef",
    red: "#cc0000",
    brightRed: "#ef2929",
    yellow: "#c4a000",
    brightYellow: "#fce94f",
    magenta: "#75507b",
    brightMagenta: "#ad7fa8"
  },
  graphite: { ...Dn, background: "#282e34", foreground: "#e4eaf0" },
  light: { ..._a, background: "#eef3f7", foreground: "#344254" }
}, cn = { workspace: "frost", terminal: "snow", customBackground: Ba.snow.background, customForeground: Ba.snow.foreground };
function F6() {
  try {
    const e = JSON.parse(localStorage.getItem(uc)) || {};
    return {
      workspace: sc.value.some((t) => t.value === e.workspace) ? e.workspace : cn.workspace,
      terminal: dc.value.some((t) => t.value === e.terminal) ? e.terminal : cn.terminal,
      customBackground: ld.test(e.customBackground) ? e.customBackground : cn.customBackground,
      customForeground: ld.test(e.customForeground) ? e.customForeground : cn.customForeground
    };
  } catch {
    return { ...cn };
  }
}
const xe = /* @__PURE__ */ tn(F6()), j6 = {
  50: "#edf6ff",
  100: "#deedfc",
  200: "#c4def8",
  300: "#a2c8ef",
  400: "#77a9de",
  500: "#508ac6",
  600: "#3a74b3",
  700: "#295f9b",
  800: "#234f81",
  900: "#1c416c",
  950: "#172f4d"
}, V6 = {
  50: "#f0f3f5",
  100: "#e4e9ed",
  200: "#ccd6df",
  300: "#aebdcb",
  400: "#889aa9",
  500: "#6a7f92",
  600: "#53697d",
  700: "#40576b",
  800: "#324458",
  900: "#26354a",
  950: "#182534"
};
function xi(e) {
  return M6(R6, {
    primitive: { borderRadius: { none: "0", xs: "4px", sm: "6px", md: "9px", lg: "12px", xl: "16px" } },
    semantic: { primary: e, colorScheme: {
      light: {
        primary: { color: "{primary.700}", hoverColor: "{primary.800}", activeColor: "{primary.900}" },
        highlight: { background: "{primary.50}", focusBackground: "{primary.100}", color: "{primary.900}", focusColor: "{primary.950}" }
      },
      dark: {
        primary: { color: "{primary.300}", hoverColor: "{primary.200}", activeColor: "{primary.100}", contrastColor: "{primary.950}" },
        highlight: { background: "{primary.800}", focusBackground: "{primary.700}", color: "{primary.100}", focusColor: "{primary.50}" }
      }
    } }
  });
}
const N6 = xi({
  50: "#edf9f6",
  100: "#d5f2ec",
  200: "#b1e4dc",
  300: "#80d1c6",
  400: "#4bb8aa",
  500: "#279f93",
  600: "#148276",
  700: "#086c64",
  800: "#0b554f",
  900: "#0d4642",
  950: "#072927"
}), H6 = xi({
  50: "#eff6ff",
  100: "#dfedff",
  200: "#bfdcff",
  300: "#91c4ff",
  400: "#69a4fa",
  500: "#3884f6",
  600: "#1769e0",
  700: "#1456bd",
  800: "#174995",
  900: "#1b4074",
  950: "#112848"
}), W6 = xi(j6), K6 = xi(V6);
function cc() {
  return ["dusk", "frost"].includes(xe.workspace) ? H6 : xe.workspace === "porcelain" ? N6 : xe.workspace === "neutral" ? K6 : W6;
}
function fc() {
  document.documentElement.dataset.workspaceTheme = xe.workspace, document.documentElement.classList.toggle("theme-dark", ["graphite", "dusk"].includes(xe.workspace));
}
Me(() => xe.workspace, () => {
  fc(), D6(cc());
});
Me(xe, (e) => {
  try {
    localStorage.setItem(uc, JSON.stringify(e));
  } catch {
  }
});
function U6() {
  Object.assign(xe, cn);
}
function Ta(e) {
  return e.slice(1).match(/../g).map((t) => parseInt(t, 16));
}
function Fn(e, t, o) {
  const n = Ta(t);
  return "#" + Ta(e).map((r, i) => Math.round(r + (n[i] - r) * o).toString(16).padStart(2, "0")).join("");
}
function Ia(e) {
  const t = Ta(e).map((o) => o / 255).map((o) => o <= 0.04045 ? o / 12.92 : ((o + 0.055) / 1.055) ** 2.4);
  return t[0] * 0.2126 + t[1] * 0.7152 + t[2] * 0.0722;
}
const pc = be(() => {
  let e = Ba[xe.terminal];
  if (xe.terminal === "custom") {
    const t = xe.customBackground, o = xe.customForeground;
    e = { ...Ia(t) > 0.42 ? _a : Dn, background: t, foreground: o };
  }
  return { ...e, cursor: e.foreground, cursorAccent: e.background, selectionBackground: Fn(e.background, e.foreground, 0.24) };
}), G6 = be(() => {
  const { background: e, foreground: t } = pc.value;
  return {
    "--terminal": e,
    "--terminal-chrome": Fn(e, t, 0.105),
    "--terminal-ink": t,
    "--terminal-muted": Fn(t, e, 0.19),
    "--terminal-line": Fn(e, t, 0.3),
    "--terminal-scrollbar": Fn(e, t, 0.48)
  };
}), q6 = be(() => {
  const e = [Ia(xe.customBackground), Ia(xe.customForeground)].sort((t, o) => o - t);
  return (e[0] + 0.05) / (e[1] + 0.05) >= 4.5;
}), Y6 = { class: "aura-tools" }, Z6 = { key: 0 }, X6 = { key: 1 }, J6 = ["aria-label"], Q6 = ["aria-label", "data-pair", "aria-pressed", "onClick"], eS = {
  key: 0,
  "aria-hidden": "true",
  width: "14",
  height: "14",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2.25",
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
}, tS = { class: "aura-settings-field" }, oS = { id: "workspace-theme-label" }, nS = { class: "aura-settings-field" }, rS = { id: "terminal-theme-label" }, iS = {
  key: 0,
  class: "aura-custom-colors"
}, aS = {
  key: 0,
  class: "error",
  role: "status"
}, lS = { class: "aura-settings-actions" }, sS = { class: "aura-settings-actions" }, dS = { for: "terminal-name" }, uS = {
  key: 0,
  class: "error",
  role: "alert"
}, cS = {
  key: 0,
  role: "status"
}, fS = {
  key: 1,
  class: "error",
  role: "alert"
}, pS = {
  key: 2,
  class: "workbench-about"
}, hS = { key: 0 }, gS = { class: "orbit-find" }, mS = ["aria-label", "placeholder", "aria-activedescendant"], bS = ["aria-label"], vS = ["aria-label"], yS = ["id", "aria-selected", "onPointermove", "onClick"], kS = { class: "orbit-find-icon" }, wS = {
  viewBox: "0 0 24 24",
  class: "wb-symbol",
  "aria-hidden": "true",
  width: "19",
  height: "19",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "1.8",
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
}, CS = ["d"], $S = { key: 0 }, xS = {
  key: 0,
  class: "aura-empty"
}, SS = { class: "orbit-find-help" }, OS = { key: 0 }, _S = ["aria-label"], BS = {
  id: "aura-connections",
  class: "aura-panel aura-connections"
}, TS = { class: "orbit-sidebar-title" }, IS = ["title", "aria-label"], LS = { class: "aura-pane-title" }, PS = { class: "wb-caption" }, AS = {
  key: 0,
  class: "aura-connection-search"
}, ES = ["aria-label"], zS = { class: "wb-caption" }, RS = ["data-tone"], MS = { class: "connection-label" }, DS = ["title"], FS = ["title"], jS = {
  key: 0,
  class: "aura-empty"
}, VS = ["aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow"], NS = { class: "aura-panel aura-terminals" }, HS = {
  key: 0,
  class: "orbit-modes"
}, WS = ["aria-label", "title", "aria-pressed"], KS = ["aria-label", "title", "aria-pressed"], US = { key: 0 }, GS = { key: 1 }, qS = { id: "split-peer-label" }, YS = { class: "split-peer-actions" }, ZS = ["aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow"], XS = { class: "aura-panel aura-operations" }, JS = { key: 0 }, QS = {
  "aria-hidden": "true",
  class: "wb-symbol",
  viewBox: "0 0 24 24",
  width: "17",
  height: "17",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "1.8",
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
}, e3 = ["d"], t3 = ["aria-label"], o3 = ["title"], n3 = ["title"], r3 = {
  key: 2,
  class: "wb-who"
}, i3 = ["title"], a3 = {
  key: 4,
  class: "aura-terminal-status"
}, l3 = { id: "tide-tools" }, s3 = 354, Ui = 8, ln = 680, d3 = {
  __name: "Workspace",
  props: {
    controls: { type: Object, required: !0 },
    terminals: { type: HTMLElement, required: !0 },
    tabs: { type: HTMLElement, required: !0 },
    operations: { type: HTMLElement, required: !0 }
  },
  setup(e) {
    const t = e, o = /* @__PURE__ */ Gr(null), n = /* @__PURE__ */ ne(null), r = /* @__PURE__ */ ne(null), i = /* @__PURE__ */ ne(null), a = /* @__PURE__ */ ne(null), l = be(() => [
      { value: "tabs", label: f("标签视图") },
      { value: "auto", label: f("自动平铺") },
      { value: "columns", label: f("全部左右平铺") },
      { value: "rows", label: f("全部上下平铺") },
      { value: "floating", label: f("自由摆放") }
    ]);
    function s(S) {
      var se, de;
      const k = ((se = o.value) == null ? void 0 : se.otherTerminals) || [];
      k.some((ge) => ge.id === a.value) || (a.value = (de = k[0]) == null ? void 0 : de.id), r.value.toggle(S);
    }
    function d(S) {
      a.value && (r.value.hide(), t.controls.splitWith(a.value, S));
    }
    function u(S) {
      i.value.hide(), t.controls.setSplitLayout(S);
    }
    const c = document.documentElement.hasAttribute("data-offline-sample") ? "ssh-workbench.meridian-preview.layout.v1" : "ssh-workbench.layout.v1";
    let g = {};
    try {
      const S = JSON.parse(localStorage.getItem(c));
      S && typeof S == "object" && !Array.isArray(S) && (g = S);
    } catch {
    }
    const y = /* @__PURE__ */ ne(["servers", "files", "monitor"].includes(g.leftView) ? g.leftView : "servers"), O = { left: 200, right: 220 }, L = { left: 258, right: 282 }, _ = ["left", "right"];
    function j(S, k) {
      var ge, Pe;
      const se = (ge = g.widths) == null ? void 0 : ge[S];
      if (Number.isFinite(se)) return Math.max(O[S], Math.min(ln, se));
      const de = (Pe = g.sizes) == null ? void 0 : Pe[k];
      return Number.isFinite(de) && de >= 17 && de <= 51 ? Math.max(O[S], Math.min(ln, Math.round(de * 14))) : L[S];
    }
    const F = /* @__PURE__ */ ne({ left: j("left", 0), right: j("right", 2) }), q = /* @__PURE__ */ ne(null), B = /* @__PURE__ */ ne(0), M = /* @__PURE__ */ Gr(null);
    let H, $, z = 0;
    const Z = ["commands", "flows", "history"].includes(g.side) ? g.side : "flows", W = /* @__PURE__ */ ne(null), A = /* @__PURE__ */ ne(""), P = /* @__PURE__ */ ne(""), I = /* @__PURE__ */ ne(null), te = /* @__PURE__ */ ne(!1), ce = /* @__PURE__ */ ne(null), ie = /* @__PURE__ */ ne(""), re = /* @__PURE__ */ ne(!1), me = be(() => {
      var S;
      return Number.isFinite((S = ce.value) == null ? void 0 : S.startedAt) ? new Date(ce.value.startedAt).toLocaleString(Ke.value) : f("未知");
    }), Ue = location.origin, Re = (S) => S.toLocaleString(Ke.value), De = be(() => {
      var k;
      const S = ((k = o.value) == null ? void 0 : k.openCount) ?? 0;
      return Ke.value === "en-US" && S === 1 ? f("{0} 个终端（单数）", Re(S)) : f("{0} 个终端", Re(S));
    });
    function Fe(S) {
      var k;
      return S && (((k = window.workbenchServiceText) == null ? void 0 : k.call(window, S, "error", Ke.value)) || S.message);
    }
    const Ge = matchMedia("(max-width:820px)"), Ce = /* @__PURE__ */ ne(Ge.matches), Ne = /* @__PURE__ */ ne(!Ce.value && g.connectionsOpen !== !1), tt = /* @__PURE__ */ ne(!1), je = be(() => {
      var S;
      return Ce.value ? !!((S = o.value) != null && S.sidebarOpen) : tt.value;
    }), ro = /* @__PURE__ */ ne(null), Tt = /* @__PURE__ */ ne(null), Ro = /* @__PURE__ */ ne(null), m = /* @__PURE__ */ ne(""), C = be(() => {
      var se, de;
      const S = ((se = o.value) == null ? void 0 : se.pinnedItems) || [], k = m.value.trim().toLocaleLowerCase();
      return (((de = o.value) == null ? void 0 : de.connections) || []).filter((ge) => [ge.name, ge.host, ge.user, ge.via].join(" ").toLocaleLowerCase().includes(k)).sort((ge, Pe) => Number(S.includes("servers/" + Pe.server)) - Number(S.includes("servers/" + ge.server)));
    });
    function D(S) {
      var k, se;
      return !!((se = (k = o.value) == null ? void 0 : k.pinnedItems) != null && se.includes("servers/" + S.server));
    }
    const K = { root: { "aria-controls": "sidebar-content" } };
    let b;
    const v = /* @__PURE__ */ ne(!1), E = /* @__PURE__ */ ne(""), R = /* @__PURE__ */ ne(0), U = /* @__PURE__ */ ne(null), V = /* @__PURE__ */ ne(null), ee = be(() => !Ce.value && Ye.value), J = /* @__PURE__ */ ne(!1), oe = /* @__PURE__ */ ne(window.innerWidth), ae = /* @__PURE__ */ ne(!1), he = /* @__PURE__ */ ne(!1);
    function Be() {
      oe.value = window.innerWidth;
    }
    const Y = be(() => {
      var S, k;
      return ((S = o.value) == null ? void 0 : S.canMaximizeTerminal) && !((k = o.value) != null && k.terminalMaximized);
    }), $e = be(() => {
      var S, k;
      return !!((k = (S = o.value) == null ? void 0 : S.otherTerminals) != null && k.length);
    }), qe = be(() => !je.value ? "closed" : (Ce.value ? "below" : "wide")), Ye = be(() => Ne.value && qe.value !== "side"), yt = be(() => ["wide", "side"].includes(qe.value)), xt = be(() => qe.value === "below");
    Me(je, (S) => {
      S || (ae.value = !1, he.value = !1);
    }), Me(xt, (S) => {
      S || (he.value = !1);
    });
    const Ir = {
      session: "M6 7l5 5-5 5m8-1h5",
      servers: "M4 4h16v6H4zM4 14h16v6H4zM7 7h1m-1 10h1",
      files: "M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM4 11h16",
      monitor: "M2 12h5l3-9 4 18 3-9h5",
      operations: "M13 2 4 14h7l-1 8 10-12h-8z",
      terminal: "M3 5h18v14H3zM7 9l3 3-3 3m6 0h3",
      library: "M5 4v16M9 4v16M3 7h8M3 17h8M14 4l6 16",
      "run-log": "M3 5v5h5M3 10a9 9 0 1 1 2 8m7-11v5l3 2"
    }, ft = be(() => [
      { section: "terminal", label: f("终端工作区"), hint: f("终端") },
      { section: "library", label: f("指令与流程"), hint: f("指令库") },
      { section: "run-log", label: f("执行日志"), hint: f("日志") },
      { section: "servers", label: f("服务器管理"), hint: f("服务器") }
    ]), Qe = be(() => {
      var de;
      const S = (((de = o.value) == null ? void 0 : de.sessionIndex) || []).map((ge) => ({
        session: ge.id,
        label: ge.name,
        hint: f("终端 ") + ge.ordinal,
        detail: [ge.connection, ge.user, ge.directory, ge.status].filter(Boolean).join(" · ")
      })), k = [
        { tool: "servers", label: f("查找连接"), hint: f("工作区") },
        { tool: "files", label: f("当前会话的文件"), hint: f("工作区") },
        { tool: "monitor", label: f("服务器监控"), hint: f("工作区") },
        { tool: "operations", label: f("快捷操作"), hint: f("工作区") }
      ], se = E.value.trim().toLocaleLowerCase();
      return [...S, ...k, ...ft.value].filter((ge) => [ge.label, ge.detail, ge.hint].join(" ").toLocaleLowerCase().includes(se));
    });
    Me(E, () => {
      R.value = 0;
    }), Me(Qe, (S) => {
      R.value = Math.min(R.value, Math.max(0, S.length - 1));
    });
    function Mo() {
      E.value = "", R.value = 0, v.value = !0;
    }
    function xn(S) {
      Qe.value.length && (R.value = (R.value + S + Qe.value.length) % Qe.value.length, wt(() => {
        var k;
        return (k = document.getElementById("orbit-item-" + R.value)) == null ? void 0 : k.scrollIntoView({ block: "nearest" });
      }));
    }
    async function Si(S) {
      var se, de, ge, Pe;
      if (!S) return;
      v.value = !1;
      const k = S.section || "terminal";
      (!((se = o.value) != null && se.workspace) || k !== "terminal") && ((de = document.querySelector('[data-view="' + k + '"]')) == null || de.click()), S.session ? (Ce.value && (Ne.value = !1), je.value && !J.value && await Co(), await wt(), t.controls.focusTerminal(S.session)) : S.tool === "operations" ? (je.value || await Co(), await wt(), (ge = document.querySelector("#terminal-sidebar input[type=search]")) == null || ge.focus()) : S.tool && (je.value && !J.value && await Co(), Ye.value || await Sn(), y.value = S.tool, await wt(), S.tool === "servers" && ((Pe = document.querySelector(".aura-connection-search input")) == null || Pe.focus()));
    }
    function ul(S) {
      var k, se, de, ge;
      if (!(!((k = o.value) != null && k.loggedIn) || S.defaultPrevented || S.isComposing)) {
        if (S.key === "Escape" && ((se = o.value) != null && se.workspace) && je.value && !J.value && !Ce.value && !document.querySelector("dialog[open],.p-dialog,.p-popover,.p-select-overlay")) {
          Co();
          return;
        }
        String(S.key).toLowerCase() !== "k" || !(S.ctrlKey || S.metaKey) || S.shiftKey || S.altKey || (ge = (de = S.target) == null ? void 0 : de.closest) != null && ge.call(de, "input,textarea,[contenteditable=true],.xterm-host,dialog,.p-dialog,.p-popover") || (S.preventDefault(), Mo());
      }
    }
    function cl(S) {
      var k;
      !!Y.value !== S && ((k = o.value) != null && k.canMaximizeTerminal ? t.controls.toggleMaximizeTerminal() : S && $e.value && t.controls.setSplitLayout("auto"));
    }
    function fl() {
      const S = ee.value ? V.value : Tt.value;
      S && t.tabs.parentNode !== S && S.append(t.tabs);
    }
    Me([ee, y], async () => {
      var de;
      await wt(), fl();
      const S = (de = t.tabs.querySelector(".terminal-tab-label[aria-pressed=true]")) == null ? void 0 : de.closest(".terminal-tab");
      if (!S) return;
      const k = t.tabs.getBoundingClientRect(), se = S.getBoundingClientRect();
      se.top < k.top ? t.tabs.scrollTop += se.top - k.top : se.bottom > k.bottom && (t.tabs.scrollTop += se.bottom - k.bottom);
    }), Me(J, (S) => {
      try {
        const k = JSON.parse(localStorage.getItem(c) || "{}");
        localStorage.setItem(c, JSON.stringify({ ...k, drawerPinned: S, operationsOpen: S && tt.value }));
      } catch {
      }
    });
    function hc() {
      var k;
      const S = (((k = o.value) == null ? void 0 : k.sessionIndex) || []).filter((se) => se.task);
      S.length === 1 ? Si({ session: S[0].id }) : Mo();
    }
    function gc(S) {
      let k = 0;
      for (const se of S.host || S.name || "") k = k * 31 + se.charCodeAt(0) >>> 0;
      return ["lilac", "sage", "sky", "rose", "peach", "honey"][k % 6];
    }
    const mc = be(() => [
      { name: f("雾白"), shell: "frost", surface: "snow" },
      { name: f("海夜"), shell: "dusk", surface: "night" }
    ]);
    function bc(S) {
      xe.workspace = S.shell, xe.terminal = S.surface;
    }
    function vc() {
      const S = ["dusk", "graphite"].includes(xe.workspace);
      xe.workspace = S ? "frost" : "dusk", ["night", "snow"].includes(xe.terminal) && (xe.terminal = S ? "snow" : "night");
    }
    const Oi = be(() => Ye.value ? ["left"] : []), _i = be(() => Math.max(0, B.value - s3 - Oi.value.length * Ui)), wo = be(() => {
      if (M.value) return M.value;
      const S = Oi.value, k = F.value, se = S.reduce((Pe, It) => Pe + k[It], 0), de = S.reduce((Pe, It) => Pe + O[It], 0), ge = se <= _i.value || se === de ? 1 : Math.max(0, (_i.value - de) / (se - de));
      return Object.fromEntries(_.map((Pe) => [Pe, S.includes(Pe) ? Math.round(O[Pe] + (k[Pe] - O[Pe]) * ge) : 0]));
    }), yc = be(() => ({
      "--left-panel-width": wo.value.left + "px",
      "--right-panel-width": wo.value.right + "px"
    }));
    function Lr(S, k, se) {
      const de = Math.min(ln, _i.value - se);
      return Math.max(O[S], Math.min(Math.round(k), de));
    }
    function pl(S, k) {
      if (!k.isPrimary || k.button !== 0 || Ce.value) return;
      const se = { ...wo.value }, de = k.currentTarget;
      k.preventDefault(), de.focus({ preventScroll: !0 }), de.setPointerCapture(k.pointerId), $ = { side: S, widths: se, handle: de, pointer: k.pointerId, start: k.clientX, current: k.clientX }, M.value = se, t.controls.setPanelResizing(!0);
    }
    function hl() {
      if (z = 0, !$) return;
      const { side: S, widths: k, start: se, current: de } = $, ge = S === "left" ? "right" : "left", Pe = (de - se) * (S === "left" ? 1 : -1);
      M.value = { ...k, [S]: Lr(S, k[S] + Pe, k[ge]) };
    }
    function gl(S) {
      ($ == null ? void 0 : $.pointer) === S.pointerId && ($.current = S.clientX, z || (z = requestAnimationFrame(hl)));
    }
    function io(S) {
      if (!$ || S && S.pointerId !== $.pointer) return;
      const { side: k, widths: se, handle: de, pointer: ge } = $;
      if (cancelAnimationFrame(z), (S == null ? void 0 : S.type) === "pointerup" && ($.current = S.clientX), hl(), M.value[k] !== se[k]) {
        const Pe = { ...F.value };
        for (const It of Oi.value) Pe[It] = M.value[It];
        F.value = Pe;
      }
      $ = null, M.value = null, de.hasPointerCapture(ge) && de.releasePointerCapture(ge), t.controls.setPanelResizing(!1);
    }
    function ml(S, k) {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(k.key)) return;
      k.preventDefault();
      const se = S === "left" ? "right" : "left", de = wo.value, ge = (k.key === "ArrowRight" ? 1 : -1) * (S === "left" ? 1 : -1) * 16, Pe = k.key === "Home" ? O[S] : k.key === "End" ? ln : de[S] + ge, It = Lr(S, Pe, de[se]);
      It !== de[S] && (F.value = { ...F.value, [se]: de[se] || F.value[se], [S]: It });
    }
    Me([Ce, Ne, je], () => io(), { flush: "sync" });
    function kc() {
      F.value = { ...L }, y.value = "servers", Ne.value = !Ce.value, tt.value = !1, J.value = !1, t.controls.showSide("flows");
    }
    Me([y, Ne, tt, F, () => {
      var S;
      return (S = o.value) == null ? void 0 : S.side;
    }], () => {
      var S;
      try {
        localStorage.setItem(c, JSON.stringify({
          leftView: y.value,
          connectionsOpen: Ce.value ? Bi : Ne.value,
          operationsOpen: J.value && tt.value,
          drawerPinned: J.value,
          widths: F.value,
          side: ((S = o.value) == null ? void 0 : S.side) || Z
        }));
      } catch {
      }
    });
    async function wc(S) {
      var k, se, de, ge;
      P.value = "", A.value = S.name, W.value = S, await wt(), (se = (k = I.value) == null ? void 0 : k.$el) == null || se.focus(), (ge = (de = I.value) == null ? void 0 : de.$el) == null || ge.select();
    }
    function Cc() {
      try {
        t.controls.renameTerminal(W.value.id, A.value), W.value = null;
      } catch (S) {
        P.value = S;
      }
    }
    async function $c() {
      te.value = !0, ie.value = "", re.value = !0;
      try {
        ce.value = await t.controls.request("about");
      } catch (S) {
        ce.value = null, ie.value = S;
      } finally {
        re.value = !1;
      }
    }
    Me(() => {
      var S;
      return (S = o.value) == null ? void 0 : S.loggedIn;
    }, (S) => {
      S || (n.value?.hide(), ae.value = !1, he.value = !1, W.value = null, te.value = !1, ce.value = null, v.value = !1, E.value = "");
    });
    let Bi = g.connectionsOpen !== !1;
    function bl(S) {
      var k;
      S.matches && (Bi = Ne.value), Ce.value = S.matches, Ne.value = Ce.value ? !1 : Bi, (k = o.value) != null && k.sidebarOpen && t.controls.setSidebarOpen(!1);
    }
    function vl(S) {
      var k;
      !Ce.value || !((k = o.value) != null && k.workspace) || S.defaultPrevented || S.key === "Escape" && Ne.value && !document.querySelector("dialog[open],.p-dialog,.p-popover,.p-select-overlay") && Sn();
    }
    Me(() => {
      var S;
      return (S = o.value) == null ? void 0 : S.workspace;
    }, (S) => {
      !S && Ce.value && (Ne.value = !1);
    });
    async function Sn(event) {
      Ce.value && je.value && t.controls.setSidebarOpen(!1);
      qe.value === "side" ? ae.value = !0 : (Ne.value = !Ne.value, ae.value = je.value && Ne.value);
      if (event?.workbenchPassiveFocus) return;
      await wt();
      document.getElementById(Ne.value ? "collapse-connections" : "expand-connections")?.focus();
    }
    async function Co() {
      var k;
      const S = !je.value, target = o.value?.terminalId;
      Ce.value ? t.controls.setSidebarOpen(S) : tt.value = S;
      await wt();
      if (!S && target && o.value?.workspace) t.controls.focusTerminal(target);
      else (k = document.getElementById(S ? "collapse-operations" : "expand-operations")) == null || k.focus();
    }
    function Ti(S) {
      return S.kind === "local" ? f("工作台所在主机") : (S.host.includes(":") ? "[" + S.host + "]" : S.host) + ":" + S.port + (S.via ? f(" · 经 ") + S.via : "");
    }
    return jd(() => t.controls.setTerminalAppearance(pc.value, G6.value)), kn(() => {
      fl(), window.addEventListener("resize", Be), document.addEventListener("keydown", ul), ro.value.append(t.terminals), Ro.value.append(t.operations), H = new ResizeObserver(([S]) => {
        B.value !== S.contentRect.width && (io(), B.value = S.contentRect.width);
      }), H.observe(q.value), Ge.addEventListener("change", bl), document.addEventListener("keydown", vl), b = t.controls.subscribe((S) => {
        o.value = S;
      }), t.controls.showSide(Z), t.controls.onRenameTerminal(wc);
    }), wn(() => {
      io(), H == null || H.disconnect(), Ge.removeEventListener("change", bl), document.removeEventListener("keydown", vl), window.removeEventListener("resize", Be), document.removeEventListener("keydown", ul), b == null || b(), t.controls.onRenameTerminal(null);
    }), (S, k) => {
      var se, de, ge, Pe, It, yl, kl, wl, Cl, $l, xl, Sl, Ol, _l, Bl, Tl, Il, Ll, Pl;
      return w(), T(fe, null, [
        (w(), ve(fn, { to: "#aura-tools" }, [
          h("div", Y6, [
            (se = o.value) != null && se.loggedIn ? (w(), ve(vy, {
              key: 0,
              state: o.value,
              controls: e.controls
            }, null, 8, ["state", "controls"])) : G("", !0),
            (de = o.value) != null && de.loggedIn ? (w(), ve(p(pe), {
              key: 1,
              class: "wb-icon orbit-open",
              "aria-label": p(f)("快速切换"),
              title: p(f)("快速切换（非输入区 Ctrl / ⌘ K）"),
              size: "small",
              severity: "secondary",
              text: "",
              onClick: Mo
            }, {
              default: ue(() => [...k[38] || (k[38] = [
                h("svg", {
                  viewBox: "0 0 24 24",
                  class: "wb-symbol",
                  "aria-hidden": "true",
                  width: "17",
                  height: "17",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  h("path", { d: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6" })
                ], -1)
              ])]),
              _: 1
            }, 8, ["aria-label", "title"])) : G("", !0),
            Q(p(pe), {
              class: "wb-icon orbit-scheme",
              "aria-label": ["dusk", "graphite"].includes(p(xe).workspace) ? p(f)("切到浅色") : p(f)("切到深色"),
              title: ["dusk", "graphite"].includes(p(xe).workspace) ? p(f)("切到浅色") : p(f)("切到深色"),
              size: "small",
              severity: "secondary",
              text: "",
              onClick: vc
            }, {
              default: ue(() => [
                ["dusk", "graphite"].includes(p(xe).workspace) ? (w(), T("span", Z6, [...k[39] || (k[39] = [
                  h("svg", {
                    viewBox: "0 0 24 24",
                    class: "wb-symbol",
                    "aria-hidden": "true",
                    width: "17",
                    height: "17",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  }, [
                    h("path", { d: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" })
                  ], -1)
                ])])) : (w(), T("span", X6, [...k[40] || (k[40] = [
                  h("svg", {
                    viewBox: "0 0 24 24",
                    class: "wb-symbol",
                    "aria-hidden": "true",
                    width: "17",
                    height: "17",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  }, [
                    h("path", { d: "M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z" })
                  ], -1)
                ])]))
              ]),
              _: 1
            }, 8, ["aria-label", "title"]),
            Q(p(pe), {
              class: "wb-icon",
              "aria-label": p(f)("外观"),
              title: p(f)("外观"),
              size: "small",
              severity: "secondary",
              outlined: "",
              "aria-haspopup": "dialog",
              onClick: k[0] || (k[0] = (N) => n.value.toggle(N))
            }, {
              default: ue(() => [...k[41] || (k[41] = [
                h("svg", {
                  viewBox: "0 0 24 24",
                  class: "wb-symbol",
                  "aria-hidden": "true",
                  width: "17",
                  height: "17",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  h("path", { d: "M12 2a10 10 0 0 1 3 19.5c-3 .7-5.2-1.6-3.6-4.1 1.4-2.2-.3-4.6-3.4-4.1-3.5.6-6-1.3-5.3-4.1A10 10 0 0 1 12 2ZM7 9h.4M11 6h.4M16 7h.4M18 12h.4" })
                ], -1)
              ])]),
              _: 1
            }, 8, ["aria-label", "title"]),
            (ge = o.value) != null && ge.loggedIn ? (w(), ve(p(pe), {
              key: 2,
              class: "wb-icon",
              "aria-label": p(f)("关于"),
              title: p(f)("关于"),
              size: "small",
              severity: "secondary",
              text: "",
              "aria-haspopup": "dialog",
              onClick: $c
            }, {
              default: ue(() => [...k[42] || (k[42] = [
                h("svg", {
                  viewBox: "0 0 24 24",
                  class: "wb-symbol",
                  "aria-hidden": "true",
                  width: "17",
                  height: "17",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  h("path", { d: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9h.1" })
                ], -1)
              ])]),
              _: 1
            }, 8, ["aria-label", "title"])) : G("", !0),
            (Pe = o.value) != null && Pe.loggedIn ? (w(), ve(p(pe), {
              key: 3,
              class: "wb-icon",
              "aria-label": p(f)("退出演示"),
              title: p(f)("退出演示"),
              size: "small",
              severity: "secondary",
              text: "",
              onClick: k[1] || (k[1] = (N) => {
                var Ze, St;
                return (St = (Ze = e.controls).logout) == null ? void 0 : St.call(Ze);
              })
            }, {
              default: ue(() => [...k[43] || (k[43] = [
                h("svg", {
                  viewBox: "0 0 24 24",
                  class: "wb-symbol",
                  "aria-hidden": "true",
                  width: "17",
                  height: "17",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  h("path", { d: "M11 4H4v16h7m-2-8h12m-5-5 5 5-5 5" })
                ], -1)
              ])]),
              _: 1
            }, 8, ["aria-label", "title"])) : G("", !0)
          ])
        ])),
        Q(p(Kr), {
          ref_key: "settings",
          ref: n,
          class: "aura-appearance",
          "aria-label": p(f)("外观设置")
        }, {
          default: ue(() => [
            h("h2", null, x(p(f)("外观设置")), 1),
            h("div", {
              class: "tide-themes",
              role: "group",
              "aria-label": p(f)("成套外观")
            }, [
              (w(!0), T(fe, null, mt(mc.value, (N) => (w(), T("button", {
                key: N.shell,
                type: "button",
                "aria-label": p(f)("应用 {0} 配色", N.name),
                "data-pair": N.shell,
                "aria-pressed": p(xe).workspace === N.shell && p(xe).terminal === N.surface,
                onClick: (Ze) => bc(N)
              }, [
                k[45] || (k[45] = h("span", {
                  class: "tide-swatch",
                  "aria-hidden": "true"
                }, [
                  h("i"),
                  h("i"),
                  h("i")
                ], -1)),
                h("span", null, x(N.name), 1),
                p(xe).workspace === N.shell && p(xe).terminal === N.surface ? (w(), T("svg", eS, [...k[44] || (k[44] = [
                  h("path", { d: "m5 13 4 4L19 7" }, null, -1)
                ])])) : G("", !0)
              ], 8, Q6))), 128))
            ], 8, J6),
            h("div", tS, [
              h("label", oS, x(p(f)("工作台主题")), 1),
              Q(p(Zn), {
                modelValue: p(xe).workspace,
                "onUpdate:modelValue": k[2] || (k[2] = (N) => p(xe).workspace = N),
                options: p(sc),
                optionLabel: "label",
                optionValue: "value",
                "aria-labelledby": "workspace-theme-label",
                appendTo: "self"
              }, null, 8, ["modelValue", "options"])
            ]),
            h("div", nS, [
              h("label", rS, x(p(f)("终端配色")), 1),
              Q(p(Zn), {
                modelValue: p(xe).terminal,
                "onUpdate:modelValue": k[3] || (k[3] = (N) => p(xe).terminal = N),
                options: p(dc),
                optionLabel: "label",
                optionValue: "value",
                "aria-labelledby": "terminal-theme-label",
                appendTo: "self"
              }, null, 8, ["modelValue", "options"])
            ]),
            p(xe).terminal === "custom" ? (w(), T("div", iS, [
              h("label", null, [
                h("span", null, x(p(f)("背景色")), 1),
                Xe(h("input", {
                  "onUpdate:modelValue": k[4] || (k[4] = (N) => p(xe).customBackground = N),
                  type: "color"
                }, null, 512), [
                  [Un, p(xe).customBackground]
                ]),
                h("code", null, x(p(xe).customBackground), 1)
              ]),
              h("label", null, [
                h("span", null, x(p(f)("文字色")), 1),
                Xe(h("input", {
                  "onUpdate:modelValue": k[5] || (k[5] = (N) => p(xe).customForeground = N),
                  type: "color"
                }, null, 512), [
                  [Un, p(xe).customForeground]
                ]),
                h("code", null, x(p(xe).customForeground), 1)
              ]),
              p(q6) ? G("", !0) : (w(), T("p", aS, x(p(f)("文字和背景的对比较低。")), 1))
            ])) : G("", !0),
            h("div", lS, [
              Q(p(pe), {
                label: p(f)("恢复默认"),
                severity: "secondary",
                size: "small",
                text: "",
                onClick: p(U6)
              }, null, 8, ["label", "onClick"]),
              Q(p(pe), {
                label: p(f)("完成"),
                size: "small",
                onClick: k[6] || (k[6] = (N) => n.value.hide())
              }, null, 8, ["label"])
            ]),
            h("div", sS, [
              Q(p(pe), {
                label: p(f)("重置面板布局"),
                severity: "secondary",
                size: "small",
                text: "",
                onClick: kc
              }, null, 8, ["label"])
            ])
          ]),
          _: 1
        }, 8, ["aria-label"]),
        Q(p(mn), {
          visible: !!W.value,
          modal: "",
          header: p(f)("重命名终端"),
          style: { width: "min(360px,92vw)" },
          "onUpdate:visible": k[9] || (k[9] = (N) => {
            N || (W.value = null);
          })
        }, {
          footer: ue(() => [
            Q(p(pe), {
              label: p(f)("取消"),
              severity: "secondary",
              text: "",
              onClick: k[8] || (k[8] = (N) => W.value = null)
            }, null, 8, ["label"]),
            Q(p(pe), {
              label: p(f)("保存"),
              type: "submit",
              form: "terminal-name-form"
            }, null, 8, ["label"])
          ]),
          default: ue(() => {
            var N;
            return [
              h("form", {
                id: "terminal-name-form",
                class: "terminal-name-form",
                onSubmit: Xt(Cc, ["prevent"])
              }, [
                h("label", dS, x(p(f)("终端名称")), 1),
                Q(p(en), {
                  ref_key: "renameInput",
                  ref: I,
                  id: "terminal-name",
                  modelValue: A.value,
                  "onUpdate:modelValue": k[7] || (k[7] = (Ze) => A.value = Ze),
                  placeholder: (N = W.value) == null ? void 0 : N.label,
                  maxlength: "60",
                  autocomplete: "off"
                }, null, 8, ["modelValue", "placeholder"]),
                h("small", null, x(p(f)("留空可恢复服务器名称。")), 1),
                P.value ? (w(), T("p", uS, x(Fe(P.value)), 1)) : G("", !0)
              ], 32)
            ];
          }),
          _: 1
        }, 8, ["visible", "header"]),
        Q(p(mn), {
          visible: te.value,
          "onUpdate:visible": k[11] || (k[11] = (N) => te.value = N),
          modal: "",
          header: p(f)("关于运维工作台"),
          style: { width: "min(480px,92vw)" }
        }, {
          footer: ue(() => [
            Q(p(pe), {
              label: p(f)("关闭"),
              severity: "secondary",
              onClick: k[10] || (k[10] = (N) => te.value = !1)
            }, null, 8, ["label"])
          ]),
          default: ue(() => [
            re.value ? (w(), T("p", cS, x(p(f)("正在读取运行信息…")), 1)) : ie.value ? (w(), T("p", fS, x(Fe(ie.value)), 1)) : ce.value ? (w(), T("dl", pS, [
              h("dt", null, x(p(f)("启动版本")), 1),
              h("dd", null, [
                h("code", null, x(ce.value.revision || p(f)("未提供版本信息")), 1),
                ce.value.modified ? (w(), T("small", hS, x(p(f)("启动时含本地修改")), 1)) : G("", !0)
              ]),
              h("dt", null, x(p(f)("启动时间")), 1),
              h("dd", null, x(me.value), 1),
              h("dt", null, x(p(f)("运行用户")), 1),
              h("dd", null, x(ce.value.user || p(f)("未知")), 1),
              h("dt", null, x(p(f)("访问地址")), 1),
              h("dd", null, x(p(Ue)), 1)
            ])) : G("", !0)
          ]),
          _: 1
        }, 8, ["visible", "header"]),
        Q(p(mn), {
          visible: v.value,
          "onUpdate:visible": k[17] || (k[17] = (N) => v.value = N),
          modal: "",
          showHeader: !1,
          class: "orbit-palette",
          "aria-label": p(f)("快速切换"),
          dismissableMask: "",
          onShow: k[18] || (k[18] = (N) => {
            var Ze;
            return (Ze = U.value) == null ? void 0 : Ze.focus();
          })
        }, {
          default: ue(() => [
            h("div", gS, [
              k[47] || (k[47] = h("svg", {
                viewBox: "0 0 24 24",
                class: "wb-symbol",
                "aria-hidden": "true",
                width: "17",
                height: "17",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "1.8",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              }, [
                h("path", { d: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6" })
              ], -1)),
              Xe(h("input", {
                ref_key: "finder",
                ref: U,
                "onUpdate:modelValue": k[12] || (k[12] = (N) => E.value = N),
                type: "search",
                "aria-label": p(f)("搜索会话或功能"),
                placeholder: p(f)("搜索会话、目录或功能"),
                role: "combobox",
                "aria-autocomplete": "list",
                "aria-controls": "orbit-results",
                "aria-expanded": "true",
                "aria-activedescendant": Qe.value.length ? "orbit-item-" + R.value : void 0,
                onKeydown: [
                  k[13] || (k[13] = Gn(Xt((N) => xn(1), ["prevent"]), ["down"])),
                  k[14] || (k[14] = Gn(Xt((N) => xn(-1), ["prevent"]), ["up"])),
                  k[15] || (k[15] = Gn(Xt((N) => !N.isComposing && Si(Qe.value[R.value]), ["prevent"]), ["enter"]))
                ]
              }, null, 40, mS), [
                [Un, E.value]
              ]),
              h("button", {
                "aria-label": p(f)("关闭切换器"),
                onClick: k[16] || (k[16] = (N) => v.value = !1)
              }, [...k[46] || (k[46] = [
                h("svg", {
                  viewBox: "0 0 24 24",
                  class: "wb-symbol",
                  "aria-hidden": "true",
                  width: "16",
                  height: "16",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  h("path", { d: "m6 6 12 12M6 18 18 6" })
                ], -1)
              ])], 8, bS)
            ]),
            h("div", {
              class: "orbit-results",
              id: "orbit-results",
              role: "listbox",
              "aria-label": p(f)("切换结果")
            }, [
              (w(!0), T(fe, null, mt(Qe.value, (N, Ze) => (w(), T("button", {
                key: N.session || N.tool || N.section,
                id: "orbit-item-" + Ze,
                type: "button",
                role: "option",
                tabindex: "-1",
                "aria-selected": R.value === Ze,
                onPointermove: (St) => R.value = Ze,
                onClick: (St) => Si(N)
              }, [
                h("span", kS, [
                  (w(), T("svg", wS, [
                    h("path", {
                      d: Ir[N.tool || N.section || "session"]
                    }, null, 8, CS)
                  ]))
                ]),
                h("span", null, [
                  h("strong", null, x(N.label), 1),
                  N.detail ? (w(), T("small", $S, x(N.detail), 1)) : G("", !0)
                ]),
                h("small", null, x(N.hint), 1)
              ], 40, yS))), 128)),
              Qe.value.length ? G("", !0) : (w(), T("p", xS, x(p(f)("没有匹配的会话或功能")), 1))
            ], 8, vS),
            h("div", SS, [
              h("span", null, x(p(f)("↑ ↓ 选择")), 1),
              h("span", null, x(p(f)("Enter 打开")), 1),
              h("span", null, x(p(f)("Esc 关闭")), 1)
            ])
          ]),
          _: 1
        }, 8, ["visible", "aria-label"]),
        h("div", {
          class: et(["aura-dock", { "orbit-index": ee.value, "orbit-fixed": yt.value, "tide-below": xt.value, "tide-with-left": Ye.value && !Ce.value, "tide-tall": he.value }])
        }, [
          Xe(Q(p(pe), {
            id: "expand-connections",
            class: "aura-edge-toggle aura-edge-left",
            size: "small",
            severity: "secondary",
            outlined: "",
            "aria-label": p(f)("展开左侧面板"),
            title: p(f)("展开左侧面板"),
            "aria-controls": "aura-connections",
            "aria-expanded": "false",
            onClick: Sn
          }, {
            default: ue(() => [
              k[48] || (k[48] = h("svg", {
                viewBox: "0 0 24 24",
                class: "wb-symbol",
                "aria-hidden": "true",
                width: "16",
                height: "16",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "1.8",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              }, [
                h("path", { d: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM9 4v16" })
              ], -1)),
              Ce.value ? (w(), T("span", OS, x(p(f)("连接与文件")), 1)) : G("", !0)
            ]),
            _: 1
          }, 8, ["aria-label", "title"]), [
            [Ho, !Ye.value]
          ]),
          Ce.value && Ne.value ? (w(), T("button", {
            key: 0,
            class: "wb-scrim",
            "aria-label": p(f)("关闭侧栏"),
            type: "button",
            onClick: k[19] || (k[19] = (N) => Ne.value ? Sn() : Co())
          }, null, 8, _S)) : G("", !0),
          h("div", {
            ref_key: "dock",
            ref: q,
            class: et(["aura-splitter", { "is-resizing": M.value }]),
            style: Gt(yc.value)
          }, [
            Xe(h("div", BS, [
              h("div", TS, [
                h("strong", null, x(p(f)("工作区")), 1),
                h("button", {
                  type: "button",
                  title: p(f)("快速切换"),
                  "aria-label": p(f)("打开会话索引"),
                  onClick: Mo
                }, [...k[49] || (k[49] = [
                  h("svg", {
                    viewBox: "0 0 24 24",
                    class: "wb-symbol",
                    "aria-hidden": "true",
                    width: "17",
                    height: "17",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  }, [
                    h("path", { d: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6" })
                  ], -1),
                  h("kbd", null, "Ctrl K", -1)
                ])], 8, IS)
              ]),
              h("div", LS, [
                Q(p(pe), {
                  id: "collapse-connections",
                  class: "aura-collapse-toggle",
                  size: "small",
                  severity: "secondary",
                  text: "",
                  "aria-label": p(f)("收起左侧面板"),
                  title: p(f)("收起左侧面板"),
                  "aria-controls": "aura-connections",
                  "aria-expanded": "true",
                  onClick: Sn
                }, {
                  default: ue(() => [...k[50] || (k[50] = [
                    h("svg", {
                      viewBox: "0 0 24 24",
                      class: "wb-symbol",
                      "aria-hidden": "true",
                      width: "16",
                      height: "16",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.8",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round"
                    }, [
                      h("path", { d: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM9 4v16" })
                    ], -1)
                  ])]),
                  _: 1
                }, 8, ["aria-label", "title"]),
                Q(p(ga), {
                  value: y.value,
                  "onUpdate:value": k[20] || (k[20] = (N) => y.value = N),
                  class: "aura-file-tabs",
                  "aria-label": p(f)("连接区")
                }, {
                  default: ue(() => [
                    Q(p(va), null, {
                      default: ue(() => [
                        Q(p(Wo), { value: "servers" }, {
                          default: ue(() => [
                            Ae(x(p(Ke) === "en-US" ? p(f)("主机列表") : p(f)("连接")), 1)
                          ]),
                          _: 1
                        }),
                        Q(p(Wo), { value: "files" }, {
                          default: ue(() => [
                            Ae(x(p(f)("文件")), 1)
                          ]),
                          _: 1
                        }),
                        Q(p(Wo), { value: "monitor" }, {
                          default: ue(() => [
                            Ae(x(p(f)("监控")), 1)
                          ]),
                          _: 1
                        })
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }, 8, ["value", "aria-label"])
              ]),
              Xe(h("div", {
                class: et(["orbit-sessions", { "rail-compact": y.value !== "servers" }])
              }, [
                h("div", PS, [
                  Ae(x(p(f)("当前会话")) + " ", 1),
                  h("span", null, x(Re(((It = o.value) == null ? void 0 : It.primaryTerminalCount) ?? 0)), 1)
                ]),
                h("div", {
                  ref_key: "indexTabs",
                  ref: V,
                  class: "orbit-tab-index"
                }, null, 512)
              ], 2), [
                [Ho, ee.value && ((yl = o.value) == null ? void 0 : yl.primaryTerminalCount)]
              ]),
              y.value === "servers" ? (w(), T("div", AS, [
                k[52] || (k[52] = h("svg", {
                  viewBox: "0 0 24 24",
                  class: "wb-symbol",
                  "aria-hidden": "true",
                  width: "16",
                  height: "16",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, [
                  h("path", { d: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6" })
                ], -1)),
                Q(p(en), {
                  modelValue: m.value,
                  "onUpdate:modelValue": k[21] || (k[21] = (N) => m.value = N),
                  type: "search",
                  size: "small",
                  "aria-label": p(f)("搜索服务器连接"),
                  placeholder: p(f)("搜索连接")
                }, null, 8, ["modelValue", "aria-label", "placeholder"]),
                Q(p(pe), {
                  class: "wb-icon connection-create",
                  "aria-label": p(f)("添加连接"),
                  title: p(f)("添加连接"),
                  size: "small",
                  severity: "secondary",
                  text: "",
                  onClick: k[22] || (k[22] = (N) => e.controls.addConnection())
                }, {
                  default: ue(() => [...k[51] || (k[51] = [
                    h("svg", {
                      viewBox: "0 0 24 24",
                      class: "wb-symbol",
                      "aria-hidden": "true",
                      width: "17",
                      height: "17",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.8",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round"
                    }, [
                      h("path", { d: "M5 12h14M12 5v14" })
                    ], -1)
                  ])]),
                  _: 1
                }, 8, ["aria-label", "title"])
              ])) : G("", !0),
              y.value === "servers" ? (w(), T("div", {
                key: 1,
                class: "aura-connection-list",
                "aria-label": p(f)("已保存的服务器连接")
              }, [
                h("div", zS, [
                  Ae(x(p(f)("服务器")) + " ", 1),
                  h("span", null, x(Re(C.value.length)), 1)
                ]),
                (w(!0), T(fe, null, mt(C.value, (N) => {
                  var Ze, St;
                  return w(), T("div", {
                    key: N.id,
                    class: et(["aura-connection", { selected: ((Ze = o.value) == null ? void 0 : Ze.connection) === N.id }]),
                    "data-tone": gc(N)
                  }, [
                    k[54] || (k[54] = h("svg", {
                      viewBox: "0 0 24 24",
                      class: "wb-symbol",
                      "aria-hidden": "true",
                      width: "16",
                      height: "16",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.8",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round"
                    }, [
                      h("path", { d: "M4 4h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM4 14h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1ZM7 7h.5M7 17h.5" })
                    ], -1)),
                    h("div", MS, [
                      h("strong", {
                        title: N.name
                      }, x(N.name), 9, DS),
                      h("p", {
                        title: N.user + "@" + Ti(N)
                      }, x(N.user) + "@" + x(Ti(N)), 9, FS)
                    ]),
                    Q(p(pe), {
                      class: "pin-item",
                      size: "small",
                      severity: "secondary",
                      text: "",
                      label: D(N) ? "★" : "☆",
                      "aria-pressed": !!D(N),
                      "aria-label": (D(N) ? p(f)("取消置顶 ") : p(f)("置顶 ")) + N.name,
                      title: D(N) ? p(f)("取消置顶") : p(f)("置顶"),
                      onClick: (rn) => e.controls.togglePinned("servers", N.server)
                    }, null, 8, ["label", "aria-pressed", "aria-label", "title", "onClick"]),
                    Q(p(pe), {
                      class: "connect-target",
                      size: "small",
                      text: "",
                      title: (N.kind === "local" ? p(f)("打开本机终端") : p(f)("连接 ") + N.name) + " · " + N.user + "@" + Ti(N),
                      severity: ((St = o.value) == null ? void 0 : St.connection) === N.id ? "primary" : "secondary",
                      "aria-label": N.kind === "local" ? p(f)("本机终端") : p(f)("连接 ") + N.name,
                      onClick: (rn) => e.controls.connect(N.id)
                    }, {
                      default: ue(() => [...k[53] || (k[53] = [
                        h("svg", {
                          viewBox: "0 0 24 24",
                          class: "wb-symbol",
                          "aria-hidden": "true",
                          width: "15",
                          height: "15",
                          fill: "none",
                          stroke: "currentColor",
                          "stroke-width": "1.8",
                          "stroke-linecap": "round",
                          "stroke-linejoin": "round"
                        }, [
                          h("path", { d: "M5 19 19 5M7 5h12v12" })
                        ], -1)
                      ])]),
                      _: 1
                    }, 8, ["title", "severity", "aria-label", "onClick"])
                  ], 10, RS);
                }), 128)),
                C.value.length ? G("", !0) : (w(), T("p", jS, x(m.value ? p(f)("没有匹配的连接。") : p(f)("添加 SSH 连接后，可以在这里打开终端。")), 1))
              ], 8, ES)) : G("", !0),
              Q(Qv, {
                state: o.value,
                controls: e.controls,
                visible: y.value === "files" && Ye.value
              }, null, 8, ["state", "controls", "visible"]),
              y.value === "monitor" && Ye.value ? (w(), ve(F1, {
                key: 2,
                controls: e.controls,
                visible: !!((kl = o.value) != null && kl.workspace)
              }, null, 8, ["controls", "visible"])) : G("", !0)
            ], 512), [
              [Ho, Ye.value]
            ]),
            !Ce.value && Ye.value ? (w(), T("div", {
              key: 0,
              class: "aura-panel-divider",
              role: "separator",
              tabindex: "0",
              "aria-orientation": "vertical",
              "aria-label": p(f)("调整左侧面板宽度"),
              "aria-controls": "aura-connections",
              "aria-valuemin": O.left,
              "aria-valuemax": Lr("left", ln, wo.value.right),
              "aria-valuenow": wo.value.left,
              onPointerdown: k[23] || (k[23] = (N) => pl("left", N)),
              onPointermove: gl,
              onPointerup: io,
              onPointercancel: io,
              onLostpointercapture: io,
              onKeydown: k[24] || (k[24] = (N) => ml("left", N))
            }, null, 40, VS)) : G("", !0),
            h("div", NS, [
              (w(), ve(fn, {
                defer: "",
                to: "#tide-tools",
                disabled: !ee.value
              }, [
                h("div", {
                  class: et(["aura-terminal-toolbar", { "tide-toolbar": ee.value }])
                }, [
                  Xe(h("div", {
                    ref_key: "tabsDock",
                    ref: Tt,
                    class: "aura-terminal-tabs"
                  }, null, 512), [
                    [Ho, !ee.value]
                  ]),
                  !Ce.value && $e.value ? (w(), T("div", HS, [
                    Y.value ? (w(), T("button", {
                      key: 0,
                      type: "button",
                      "aria-label": p(f)("专注"),
                      title: p(f)("专注于当前终端"),
                      "aria-pressed": !Y.value,
                      onClick: k[25] || (k[25] = (N) => cl(!1))
                    }, [
                      k[55] || (k[55] = h("svg", {
                        viewBox: "0 0 24 24",
                        class: "wb-symbol",
                        "aria-hidden": "true",
                        width: "15",
                        height: "15",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.8",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      }, [
                        h("path", { d: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" })
                      ], -1)),
                      h("span", null, x(p(f)("专注")), 1)
                    ], 8, WS)) : (w(), T("button", {
                      key: 1,
                      type: "button",
                      "aria-label": p(f)("并排"),
                      title: p(f)("显示分屏"),
                      "aria-pressed": !!Y.value,
                      onClick: k[26] || (k[26] = (N) => cl(!0))
                    }, [
                      k[56] || (k[56] = h("svg", {
                        viewBox: "0 0 24 24",
                        class: "wb-symbol",
                        "aria-hidden": "true",
                        width: "15",
                        height: "15",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.8",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      }, [
                        h("path", { d: "M3 5h18v14H3zM12 5v14" })
                      ], -1)),
                      h("span", null, x(p(f)("并排")), 1)
                    ], 8, KS))
                  ])) : G("", !0),
                  Q(p(pe), {
                    "aria-label": p(f)("分屏"),
                    title: p(f)("分屏"),
                    class: "wb-icon",
                    size: "small",
                    severity: "secondary",
                    text: "",
                    "aria-haspopup": "dialog",
                    disabled: !((Cl = (wl = o.value) == null ? void 0 : wl.otherTerminals) != null && Cl.length),
                    onClick: s
                  }, {
                    default: ue(() => [...k[57] || (k[57] = [
                      h("svg", {
                        viewBox: "0 0 24 24",
                        class: "wb-symbol",
                        "aria-hidden": "true",
                        width: "17",
                        height: "17",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.8",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      }, [
                        h("path", { d: "M3 5h18v14H3zM12 5v14" })
                      ], -1)
                    ])]),
                    _: 1
                  }, 8, ["aria-label", "title", "disabled"]),
                  Ce.value ? (w(), ve(p(pe), {
                    key: 1,
                    title: ($l = o.value) != null && $l.terminalMaximized ? p(f)("恢复布局") : p(f)("最大化"),
                    "aria-label": (xl = o.value) != null && xl.terminalMaximized ? p(f)("恢复布局") : p(f)("最大化"),
                    class: "wb-icon",
                    size: "small",
                    severity: "secondary",
                    text: "",
                    disabled: !((Sl = o.value) != null && Sl.canMaximizeTerminal),
                    onClick: k[27] || (k[27] = (N) => e.controls.toggleMaximizeTerminal())
                  }, {
                    default: ue(() => {
                      var N;
                      return [
                        (N = o.value) != null && N.terminalMaximized ? (w(), T("span", US, [...k[58] || (k[58] = [
                          h("svg", {
                            viewBox: "0 0 24 24",
                            class: "wb-symbol",
                            "aria-hidden": "true",
                            width: "16",
                            height: "16",
                            fill: "none",
                            stroke: "currentColor",
                            "stroke-width": "1.8",
                            "stroke-linecap": "round",
                            "stroke-linejoin": "round"
                          }, [
                            h("path", { d: "M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5" })
                          ], -1)
                        ])])) : (w(), T("span", GS, [...k[59] || (k[59] = [
                          h("svg", {
                            viewBox: "0 0 24 24",
                            class: "wb-symbol",
                            "aria-hidden": "true",
                            width: "16",
                            height: "16",
                            fill: "none",
                            stroke: "currentColor",
                            "stroke-width": "1.8",
                            "stroke-linecap": "round",
                            "stroke-linejoin": "round"
                          }, [
                            h("path", { d: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" })
                          ], -1)
                        ])]))
                      ];
                    }),
                    _: 1
                  }, 8, ["title", "aria-label", "disabled"])) : G("", !0),
                  Q(p(pe), {
                    title: p(f)("更多终端操作"),
                    class: "wb-icon wb-more",
                    size: "small",
                    severity: "secondary",
                    text: "",
                    "aria-label": p(f)("更多终端操作"),
                    "aria-haspopup": "dialog",
                    disabled: !((Ol = o.value) != null && Ol.terminalId),
                    onClick: k[28] || (k[28] = (N) => i.value.toggle(N))
                  }, {
                    default: ue(() => [...k[60] || (k[60] = [
                      h("svg", {
                        viewBox: "0 0 24 24",
                        class: "wb-symbol",
                        "aria-hidden": "true",
                        width: "18",
                        height: "18",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.8",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      }, [
                        h("path", { d: "M5 12h.1M12 12h.1M19 12h.1" })
                      ], -1)
                    ])]),
                    _: 1
                  }, 8, ["title", "aria-label", "disabled"]),
                  !Ce.value ? (w(), ve(p(pe), {
                    key: 2,
                    id: "expand-operations",
                    class: "orbit-action",
                    severity: "secondary",
                    size: "small",
                    text: "",
                    "aria-label": je.value ? p(f)("关闭快捷面板") : p(f)("展开快捷操作"),
                    "aria-controls": "terminal-sidebar",
                    "aria-expanded": je.value,
                    onClick: Co
                  }, {
                    default: ue(() => [
                      k[61] || (k[61] = h("svg", {
                        viewBox: "0 0 24 24",
                        class: "wb-symbol",
                        "aria-hidden": "true",
                        width: "16",
                        height: "16",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.8",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      }, [
                        h("path", { d: "M13 2 4 14h7l-1 8 10-12h-8z" })
                      ], -1)),
                      h("span", null, x(p(f)("快捷操作")), 1)
                    ]),
                    _: 1
                  }, 8, ["aria-label", "aria-expanded"])) : G("", !0),
                  Q(p(Kr), {
                    ref_key: "splitMenu",
                    ref: r,
                    class: "split-peer-menu",
                    "aria-label": p(f)("选择分屏终端")
                  }, {
                    default: ue(() => {
                      var N, Ze, St;
                      return [
                        h("label", qS, x(p(f)("与当前终端分屏")), 1),
                        Q(p(Zn), {
                          modelValue: a.value,
                          "onUpdate:modelValue": k[29] || (k[29] = (rn) => a.value = rn),
                          options: ((N = o.value) == null ? void 0 : N.otherTerminals) || [],
                          optionLabel: "label",
                          optionValue: "id",
                          "aria-labelledby": "split-peer-label",
                          appendTo: "self",
                          size: "small",
                          disabled: !((St = (Ze = o.value) == null ? void 0 : Ze.otherTerminals) != null && St.length)
                        }, null, 8, ["modelValue", "options", "disabled"]),
                        h("div", YS, [
                          Q(p(pe), {
                            label: p(f)("向右分屏"),
                            size: "small",
                            severity: "secondary",
                            outlined: "",
                            disabled: !a.value,
                            onClick: k[30] || (k[30] = (rn) => d("right"))
                          }, null, 8, ["label", "disabled"]),
                          Q(p(pe), {
                            label: p(f)("向下分屏"),
                            size: "small",
                            severity: "secondary",
                            outlined: "",
                            disabled: !a.value,
                            onClick: k[31] || (k[31] = (rn) => d("bottom"))
                          }, null, 8, ["label", "disabled"])
                        ]),
                        h("small", null, x(p(f)("也可以把终端标签拖到窗格边缘。")), 1)
                      ];
                    }),
                    _: 1
                  }, 8, ["aria-label"]),
                  Q(p(Kr), {
                    ref_key: "layoutMenu",
                    ref: i,
                    class: "split-layout-menu",
                    "aria-label": p(f)("更多终端操作")
                  }, {
                    default: ue(() => [
                      (w(!0), T(fe, null, mt(l.value, (N) => {
                        var Ze, St;
                        return w(), ve(p(pe), {
                          key: N.value,
                          label: N.label,
                          size: "small",
                          severity: ((Ze = o.value) == null ? void 0 : Ze.splitLayout) === N.value ? "primary" : "secondary",
                          text: "",
                          "aria-pressed": ((St = o.value) == null ? void 0 : St.splitLayout) === N.value,
                          onClick: (rn) => u(N.value)
                        }, null, 8, ["label", "severity", "aria-pressed", "onClick"]);
                      }), 128)),
                      Q(p(pe), {
                        label: p(f)("重命名终端"),
                        size: "small",
                        severity: "secondary",
                        text: "",
                        onClick: k[32] || (k[32] = (N) => {
                          i.value.hide(), e.controls.requestRenameTerminal();
                        })
                      }, null, 8, ["label"])
                    ]),
                    _: 1
                  }, 8, ["aria-label"])
                ], 2)
              ], 8, ["disabled"])),
              Q(ey, {
                controls: e.controls,
                state: o.value
              }, null, 8, ["controls", "state"]),
              h("div", {
                class: "aura-terminal-body",
                ref_key: "terminalDock",
                ref: ro
              }, null, 512)
            ]),
            yt.value ? (w(), T("div", {
              key: 1,
              class: "aura-panel-divider",
              role: "separator",
              tabindex: "0",
              "aria-orientation": "vertical",
              "aria-label": p(f)("调整右侧面板宽度"),
              "aria-controls": "terminal-sidebar",
              "aria-valuemin": O.right,
              "aria-valuemax": Lr("right", ln, wo.value.left),
              "aria-valuenow": wo.value.right,
              onPointerdown: k[33] || (k[33] = (N) => pl("right", N)),
              onPointermove: gl,
              onPointerup: io,
              onPointercancel: io,
              onLostpointercapture: io,
              onKeydown: k[34] || (k[34] = (N) => ml("right", N))
            }, null, 40, ZS)) : G("", !0),
            Xe(h("div", XS, [
              h("div", {
                ref_key: "operationsDock",
                ref: Ro,
                class: "aura-operation-body"
              }, null, 512)
            ], 512), [
              [Ho, je.value]
            ])
          ], 6),
          Ce.value ? (w(), ve(p(pe), {
            key: 1,
            id: "expand-operations",
            class: "aura-edge-toggle aura-edge-right",
            size: "small",
            severity: "secondary",
            outlined: "",
            "aria-label": je.value ? p(f)("收起快捷操作") : p(f)("展开快捷操作"),
            title: p(f)("快捷操作"),
            "aria-controls": "terminal-sidebar",
            "aria-expanded": je.value,
            onClick: Co
          }, {
            default: ue(() => [
              k[62] || (k[62] = h("svg", {
                viewBox: "0 0 24 24",
                class: "wb-symbol",
                "aria-hidden": "true",
                width: "16",
                height: "16",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "1.8",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              }, [
                h("path", { d: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM9 4v16" })
              ], -1)),
              Ce.value ? (w(), T("span", JS, x(p(f)("快捷操作")), 1)) : G("", !0)
            ]),
            _: 1
          }, 8, ["aria-label", "title", "aria-expanded"])) : G("", !0)
        ], 2),
        (w(), ve(fn, { to: "#aura-operations-toggle" }, [
          xt.value ? (w(), ve(p(pe), {
            key: 0,
            class: "wb-icon tide-raise",
            severity: "secondary",
            size: "small",
            text: "",
            "aria-pressed": he.value,
            "aria-label": he.value ? p(f)("缩小操作区") : p(f)("展开操作区"),
            title: he.value ? p(f)("缩小操作区") : p(f)("展开操作区"),
            onClick: k[35] || (k[35] = (N) => he.value = !he.value)
          }, {
            default: ue(() => [
              (w(), T("svg", QS, [
                h("path", {
                  d: he.value ? "M5 9l7 7 7-7" : "M5 15l7-7 7 7"
                }, null, 8, e3)
              ]))
            ]),
            _: 1
          }, 8, ["aria-pressed", "aria-label", "title"])) : G("", !0),
          Ce.value ? G("", !0) : (w(), ve(p(pe), {
            key: 1,
            class: "wb-icon orbit-pin",
            severity: "secondary",
            size: "small",
            text: "",
            "aria-pressed": J.value,
            "aria-label": J.value ? p(f)("取消固定") : p(f)("固定快捷面板"),
            title: J.value ? p(f)("取消固定") : p(f)("固定快捷面板"),
            onClick: k[36] || (k[36] = (N) => J.value = !J.value)
          }, {
            default: ue(() => [...k[63] || (k[63] = [
              h("svg", {
                viewBox: "0 0 24 24",
                class: "wb-symbol",
                "aria-hidden": "true",
                width: "17",
                height: "17",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "1.8",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              }, [
                h("path", { d: "m8 4 12 0m-10 1-1 5-4 3v2h14v-2l-3-3-1-5m-3 10v6" })
              ], -1)
            ])]),
            _: 1
          }, 8, ["aria-pressed", "aria-label", "title"])),
          Q(p(pe), {
            id: "collapse-operations",
            class: "aura-collapse-toggle",
            size: "small",
            severity: "secondary",
            text: "",
            "aria-label": p(f)("收起快捷操作"),
            title: p(f)("收起快捷操作"),
            "aria-controls": "terminal-sidebar",
            "aria-expanded": "true",
            onClick: Co
          }, {
            default: ue(() => [...k[64] || (k[64] = [
              h("svg", {
                viewBox: "0 0 24 24",
                class: "wb-symbol",
                "aria-hidden": "true",
                width: "16",
                height: "16",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "1.8",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              }, [
                h("path", { d: "M6 6l12 12M18 6 6 18" })
              ], -1)
            ])]),
            _: 1
          }, 8, ["aria-label", "title"])
        ])),
        (w(), ve(fn, { to: "#aura-operation-tabs" }, [
          Q(p(ga), {
            value: ((_l = o.value) == null ? void 0 : _l.side) || "flows",
            class: "aura-operation-tabs",
            "onUpdate:value": k[37] || (k[37] = (N) => e.controls.showSide(N))
          }, {
            default: ue(() => [
              Q(p(va), null, {
                default: ue(() => [
                  Q(p(Wo), {
                    value: "commands",
                    pt: K
                  }, {
                    default: ue(() => [
                      Ae(x(p(f)("指令")), 1)
                    ]),
                    _: 1
                  }),
                  Q(p(Wo), {
                    value: "flows",
                    pt: K
                  }, {
                    default: ue(() => [
                      Ae(x(p(f)("流程")), 1)
                    ]),
                    _: 1
                  }),
                  Q(p(Wo), {
                    value: "history",
                    pt: K
                  }, {
                    default: ue(() => [
                      Ae(x(p(f)("终端历史")), 1)
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              })
            ]),
            _: 1
          }, 8, ["value"])
        ])),
        k[66] || (k[66] = h("div", { id: "aura-transfers" }, null, -1)),
        h("footer", {
          class: "aura-status",
          "aria-label": p(f)("当前终端状态")
        }, [
          Q(p(ll), {
            severity: "secondary",
            value: De.value
          }, null, 8, ["value"]),
          (Bl = o.value) != null && Bl.terminalLabel ? (w(), T("span", {
            key: 0,
            class: "status-choice",
            title: o.value.terminalName
          }, x(p(f)("终端")) + " " + x(o.value.selectedOrdinal), 9, o3)) : G("", !0),
          (Tl = o.value) != null && Tl.taskSummary ? (w(), T("button", {
            key: 1,
            type: "button",
            class: "status-tasks",
            title: o.value.taskSummary + p(f)(" · 定位任务"),
            onClick: hc
          }, [
            k[65] || (k[65] = h("svg", {
              viewBox: "0 0 24 24",
              class: "wb-symbol",
              "aria-hidden": "true",
              width: "16",
              height: "16",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "1.8",
              "stroke-linecap": "round",
              "stroke-linejoin": "round"
            }, [
              h("path", { d: "M13 2 4 14h7l-1 8 10-12h-8z" })
            ], -1)),
            Ae(x(o.value.taskSummary), 1)
          ], 8, n3)) : G("", !0),
          (Il = o.value) != null && Il.user ? (w(), T("span", r3, x(o.value.user) + "@" + x(o.value.terminalName), 1)) : G("", !0),
          (Ll = o.value) != null && Ll.directory ? (w(), T("code", {
            key: 3,
            title: o.value.directory
          }, x(o.value.directory), 9, i3)) : G("", !0),
          (Pl = o.value) != null && Pl.terminalStatus ? (w(), T("span", a3, x(o.value.terminalStatus), 1)) : G("", !0),
          Xe(h("div", l3, null, 512), [
            [Ho, ee.value]
          ])
        ], 8, t3)
      ], 64);
    };
  }
};
function sd() {
  const e = window.workbenchControls;
  if (!e) return;
  const t = document.querySelector(".terminal-stack"), o = document.querySelector("#terminal-tabs"), n = document.querySelector("#terminal-sidebar"), r = document.querySelector(".terminal-desk"), i = document.querySelector(".terminal-toolbar"), a = document.querySelector("#view-terminal .page-heading"), l = document.querySelector("#terminal-empty");
  fc();
  const s = lh(d3, { controls: e, terminals: t, tabs: o, operations: n }).use(mg, {
    ripple: !1,
    theme: { preset: cc(), options: { darkModeSelector: ".theme-dark" } }
  });
  jd(() => {
    const d = s.config.globalProperties.$primevue.config.locale;
    d.aria.close = f("关闭"), d.aria.selectRow = f("已选中"), d.aria.unselectRow = f("未选中"), d.emptyMessage = f("没有可用的选项"), d.emptyFilterMessage = f("没有符合条件的选项"), d.emptySearchMessage = f("没有符合条件的选项"), d.emptySelectionMessage = f("未选择项目"), d.selectionMessage = f("已选择 {0} 项");
  }), s.mount("#aura-workspace");
  for (const d of [r, i, a, l]) d.classList.add("aura-legacy");
  document.documentElement.classList.add("has-aura");
}
window.workbenchControls ? sd() : window.addEventListener("workbench:controls-ready", sd, { once: !0 });
