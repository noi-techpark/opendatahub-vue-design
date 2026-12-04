import { ref as c, onBeforeUnmount as s } from "vue";
function p(r, i) {
  const a = c("body");
  let e = null;
  function l(t) {
    t.preventDefault(), t.stopImmediatePropagation();
  }
  function o() {
    e?.removeEventListener("cancel", l, { capture: !0 }), e = null;
  }
  function u(t) {
    if (t) {
      const n = r()?.closest("dialog") ?? null;
      a.value = i() ?? n ?? "body", o(), n && (e = n, n.addEventListener("cancel", l, { capture: !0 }));
    } else e && setTimeout(o, 0);
  }
  return s(o), { portalTarget: a, onOpenChange: u };
}
export {
  p as useListPortal
};
