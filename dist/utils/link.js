import { inject as o, provide as e } from "vue";
const t = /* @__PURE__ */ Symbol("link-component");
function a(n) {
  e(t, n);
}
function c() {
  return o(t, void 0);
}
const i = /^([a-z][a-z0-9+.-]*:|\/\/)/i;
function r(n) {
  return i.test(n);
}
function p(n) {
  return !r(n) && (n.startsWith("/") || n.startsWith("?"));
}
export {
  r as isExternalHref,
  p as isInternalPath,
  a as provideLinkComponent,
  c as useLinkComponent
};
