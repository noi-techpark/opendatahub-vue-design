import { defineComponent as y, computed as b, openBlock as a, createElementBlock as o, createElementVNode as d, toDisplayString as l, createCommentVNode as p, Fragment as m, renderList as _, createBlock as g, withCtx as x, createTextVNode as f } from "vue";
import v from "../../actions/SmartLink/SmartLink.vue.js";
const N = { class: "flex flex-col gap-2" }, w = ["id"], D = {
  key: 0,
  class: "w-fit rounded-inner border border-line px-1.5 text-caption text-ink-muted"
}, S = {
  key: 1,
  class: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm"
}, C = { class: "text-ink-muted" }, F = { class: "min-w-0 break-words" }, U = /* @__PURE__ */ y({
  __name: "MapDefaultDetail",
  props: {
    headingId: {},
    title: {},
    kind: {},
    properties: {},
    fields: {}
  },
  setup(n) {
    const i = n, h = (s) => s.replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^\w/, (e) => e.toUpperCase());
    function k(s) {
      try {
        const e = new URL(s);
        return e.protocol === "https:" || e.protocol === "http:" ? e.href : void 0;
      } catch {
        return;
      }
    }
    const u = b(() => (i.fields ?? Object.keys(i.properties).map((e) => ({ key: e }))).flatMap((e) => {
      const t = i.properties[e.key];
      if (t == null || t === "" || typeof t == "object") return [];
      let r = String(t), c;
      if (e.format === "number" && Number.isFinite(Number(t))) r = new Intl.NumberFormat().format(Number(t));
      else if ((e.format === "date" || e.format === "datetime") && !Number.isNaN(Date.parse(r)))
        r = new Intl.DateTimeFormat(void 0, e.format === "date" ? { dateStyle: "medium" } : { dateStyle: "medium", timeStyle: "short" }).format(new Date(r));
      else if ((e.format === "url" || e.format === void 0 && /^https?:\/\//i.test(r)) && (c = k(r), e.format === "url" && !c))
        return [];
      return [{ key: e.key, label: e.label ?? h(e.key), value: r, href: c }];
    }));
    return (s, e) => (a(), o("div", N, [
      d("h3", {
        id: n.headingId,
        class: "pr-8 text-ui font-bold"
      }, l(n.title), 9, w),
      n.kind ? (a(), o("p", D, l(n.kind), 1)) : p("", !0),
      u.value.length ? (a(), o("dl", S, [
        (a(!0), o(m, null, _(u.value, (t) => (a(), o(m, {
          key: t.key
        }, [
          d("dt", C, l(t.label), 1),
          d("dd", F, [
            t.href ? (a(), g(v, {
              key: 0,
              href: t.href,
              target: "_blank",
              rel: "noopener noreferrer",
              class: "underline underline-offset-2"
            }, {
              default: x(() => [
                f(l(t.value), 1)
              ]),
              _: 2
            }, 1032, ["href"])) : (a(), o(m, { key: 1 }, [
              f(l(t.value), 1)
            ], 64))
          ])
        ], 64))), 128))
      ])) : p("", !0)
    ]));
  }
});
export {
  U as default
};
