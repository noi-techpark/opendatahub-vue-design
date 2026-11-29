import { defineComponent as k, computed as y, openBlock as o, createElementBlock as a, createElementVNode as d, toDisplayString as l, createCommentVNode as p, Fragment as u, renderList as b, createTextVNode as _ } from "vue";
const g = { class: "flex flex-col gap-2" }, x = ["id"], v = {
  key: 0,
  class: "w-fit rounded-inner border border-line px-1.5 text-caption text-ink-muted"
}, N = {
  key: 1,
  class: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm"
}, D = { class: "text-ink-muted" }, w = { class: "min-w-0 break-words" }, S = ["href"], I = /* @__PURE__ */ k({
  __name: "MapDefaultDetail",
  props: {
    headingId: {},
    title: {},
    kind: {},
    properties: {},
    fields: {}
  },
  setup(n) {
    const i = n, f = (s) => s.replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^\w/, (e) => e.toUpperCase());
    function h(s) {
      try {
        const e = new URL(s);
        return e.protocol === "https:" || e.protocol === "http:" ? e.href : void 0;
      } catch {
        return;
      }
    }
    const m = y(() => (i.fields ?? Object.keys(i.properties).map((e) => ({ key: e }))).flatMap((e) => {
      const t = i.properties[e.key];
      if (t == null || t === "" || typeof t == "object") return [];
      let r = String(t), c;
      if (e.format === "number" && Number.isFinite(Number(t))) r = new Intl.NumberFormat().format(Number(t));
      else if ((e.format === "date" || e.format === "datetime") && !Number.isNaN(Date.parse(r)))
        r = new Intl.DateTimeFormat(void 0, e.format === "date" ? { dateStyle: "medium" } : { dateStyle: "medium", timeStyle: "short" }).format(new Date(r));
      else if ((e.format === "url" || e.format === void 0 && /^https?:\/\//i.test(r)) && (c = h(r), e.format === "url" && !c))
        return [];
      return [{ key: e.key, label: e.label ?? f(e.key), value: r, href: c }];
    }));
    return (s, e) => (o(), a("div", g, [
      d("h3", {
        id: n.headingId,
        class: "pr-8 text-ui font-bold"
      }, l(n.title), 9, x),
      n.kind ? (o(), a("p", v, l(n.kind), 1)) : p("", !0),
      m.value.length ? (o(), a("dl", N, [
        (o(!0), a(u, null, b(m.value, (t) => (o(), a(u, {
          key: t.key
        }, [
          d("dt", D, l(t.label), 1),
          d("dd", w, [
            t.href ? (o(), a("a", {
              key: 0,
              href: t.href,
              target: "_blank",
              rel: "noopener noreferrer",
              class: "underline underline-offset-2"
            }, l(t.value), 9, S)) : (o(), a(u, { key: 1 }, [
              _(l(t.value), 1)
            ], 64))
          ])
        ], 64))), 128))
      ])) : p("", !0)
    ]));
  }
});
export {
  I as default
};
