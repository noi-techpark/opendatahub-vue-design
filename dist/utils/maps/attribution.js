const a = 5e3;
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
const c = "https://www.openstreetmap.org/copyright", u = `<a href="${c}">© OpenStreetMap contributors</a>`, s = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }, l = (t) => t.replace(/[&<>"']/g, (e) => s[e]);
function i(t) {
  const e = /openstreetmap/i.test(t.textContent ?? ""), r = [...t.querySelectorAll("a")].some((o) => (o.getAttribute("href") ?? "").includes("openstreetmap.org/copyright"));
  return e && r;
}
function f(t) {
  const e = () => {
    for (const o of t.querySelectorAll("a[target]")) o.removeAttribute("target");
  };
  e();
  const r = new MutationObserver(e);
  return r.observe(t, { childList: !0, subtree: !0, attributes: !0, attributeFilter: ["target"] }), () => r.disconnect();
}
export {
  a as FOLD_AFTER_MS,
  n as attributionPlan,
  l as escapeText,
  i as hasOsmCredit,
  f as keepLinksInTab,
  c as osmCopyright,
  u as osmCredit
};
