function s(e) {
  const i = new Set(e.map((n) => n.id)), r = /* @__PURE__ */ new Map();
  for (const n of e) {
    if (!n.parentId) continue;
    const t = r.get(n.parentId) ?? { id: n.parentId, parent: i.has(n.parentId) ? n.parentId : void 0, children: [] };
    t.children.push(n.id), r.set(n.parentId, t);
  }
  return [...r.values()];
}
function a(e, { epsilon: i = 1e-6 } = {}) {
  const r = /* @__PURE__ */ new Map();
  for (const n of e) {
    if (n.geometry.type !== "Point") continue;
    const [t, c] = n.geometry.coordinates, o = `${Math.round(t / i)},${Math.round(c / i)}`;
    r.set(o, [...r.get(o) ?? [], n]);
  }
  return [...r.entries()].filter(([, n]) => n.length > 1).map(([n, t]) => ({ id: `coordinate:${n}`, children: t.map((c) => c.id) }));
}
function u(e, i) {
  const r = new Set(e.map((t) => t.id)), n = /* @__PURE__ */ new Map();
  for (const t of e) {
    const c = t.properties[i];
    if (typeof c != "string" && typeof c != "number") continue;
    const o = String(c);
    if (o === "" || o === t.id) continue;
    const d = n.get(o) ?? { id: o, parent: r.has(o) ? o : void 0, children: [] };
    d.children.push(t.id), n.set(o, d);
  }
  return [...n.values()];
}
const p = (e) => e.parent && !e.children.includes(e.parent) ? [e.parent, ...e.children] : e.children;
function l(e, i) {
  const r = /* @__PURE__ */ new Map();
  for (const n of [...s(e), ...i ? i(e) : []]) {
    const t = r.get(n.id);
    t ? t.children.push(...n.children.filter((c) => !t.children.includes(c))) : r.set(n.id, { ...n, children: [...n.children] });
  }
  return [...r.values()].filter((n) => p(n).length >= 2);
}
export {
  a as groupByCoordinate,
  s as groupByParentId,
  u as groupByProperty,
  p as membersOfGroup,
  l as resolveGroups
};
