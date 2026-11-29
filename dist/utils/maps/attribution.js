const s = 5e3;
function n(t) {
  if (t === void 0 || t === "auto") return { compact: !0, foldedAtStart: !1 };
  if (t === "full") return { compact: !1, foldedAtStart: !1 };
  if (t === "compact") return { compact: !0, foldedAtStart: !0 };
  const e = t.collapse ?? "interaction";
  return {
    compact: e !== "never",
    foldedAtStart: !1,
    foldAfter: e === "timeout" ? 5e3 : void 0,
    custom: t.custom
  };
}
const a = "https://www.openstreetmap.org/copyright", l = `<a href="${a}" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>`, c = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }, u = (t) => t.replace(/[&<>"']/g, (e) => c[e]);
function p(t) {
  const e = /openstreetmap/i.test(t.textContent ?? ""), r = [...t.querySelectorAll("a")].some((o) => (o.getAttribute("href") ?? "").includes("openstreetmap.org/copyright"));
  return e && r;
}
export {
  s as FOLD_AFTER_MS,
  n as attributionPlan,
  u as escapeText,
  p as hasOsmCredit,
  a as osmCopyright,
  l as osmCredit
};
