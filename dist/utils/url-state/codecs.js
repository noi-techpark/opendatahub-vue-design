const l = (t, e) => JSON.stringify(t.format(e)), v = (t, e) => l(t, e) === l(t, t.default), i = (t) => t[0] ?? "", g = (t, e) => String(Number(t.toFixed(e))), h = /^-?\d+(\.\d+)?$/, N = (t) => h.test(t) ? Number(t) : void 0;
function b(t = {}) {
  const { maxLength: e = 500, pattern: r } = t;
  return {
    default: t.default ?? "",
    history: t.history ?? "replace",
    parse(a) {
      const n = i(a).trim();
      if (!(n.length > e || n && r && !r.test(n)))
        return n;
    },
    format: (a) => [a.trim()]
  };
}
function w(t = {}) {
  const { min: e = Number.MIN_SAFE_INTEGER, max: r = Number.MAX_SAFE_INTEGER } = t;
  return {
    default: t.default,
    history: t.history ?? "push",
    parse(a) {
      const n = i(a);
      if (!/^-?\d{1,15}$/.test(n)) return;
      const u = Number(n);
      return u >= e && u <= r ? u : void 0;
    },
    format: (a) => a === void 0 ? [] : [String(a)]
  };
}
function E(t, e = {}) {
  return {
    default: e.default,
    history: e.history ?? "push",
    parse: (r) => t.find((a) => a === i(r)),
    format: (r) => r === void 0 ? [] : [r]
  };
}
function S(t = {}) {
  return {
    default: t.default ?? !1,
    history: t.history ?? "push",
    parse(e) {
      const r = i(e);
      return r === "1" ? !0 : r === "0" ? !1 : void 0;
    },
    format: (e) => [e ? "1" : "0"]
  };
}
function I(t = {}) {
  return {
    default: void 0,
    history: t.history ?? "push",
    parse(e) {
      const r = i(e);
      return r === "true" ? !0 : r === "false" ? !1 : void 0;
    },
    format: (e) => e === void 0 ? [] : [String(e)]
  };
}
const p = (t) => t.replace(/%/g, "%25").replace(/,/g, "%2C"), y = (t) => t.replace(/%2C/gi, ",").replace(/%25/g, "%");
function x(t, e = {}) {
  const { style: r = "comma", max: a = 100 } = e;
  if (r === "repeat" && (e.optional || e.default?.length)) throw new Error("list: the repeat style cannot be optional or have a default with items, an empty list is not writable");
  const n = (o) => {
    const s = /* @__PURE__ */ new Set(), c = [];
    for (const d of o) {
      const f = d === "" ? void 0 : t.parse([d]);
      if (f === void 0) continue;
      const m = l(t, f);
      s.has(m) || (s.add(m), c.push(f));
    }
    return c.slice(0, a);
  }, u = (o) => o.slice(0, a).flatMap((s) => t.format(s).slice(0, 1));
  return {
    default: e.optional ? void 0 : e.default ?? [],
    history: e.history ?? "push",
    parse(o) {
      if (r === "repeat") return n(o.filter(Boolean));
      const s = i(o);
      return n(s === "" ? [] : s.split(",").map(y));
    },
    format(o) {
      if (o === void 0) return [];
      const s = u(o);
      return r === "repeat" ? s : [s.map(p).join(",")];
    }
  };
}
export {
  g as decimal,
  l as fieldKey,
  S as flag,
  w as int,
  v as isDefault,
  x as list,
  E as oneOf,
  b as text,
  N as toNumber,
  I as triState
};
