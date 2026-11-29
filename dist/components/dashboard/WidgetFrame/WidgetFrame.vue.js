import { defineComponent as K, useId as V, ref as u, onMounted as W, onUpdated as F, onBeforeUnmount as H, computed as I, openBlock as o, createElementBlock as g, normalizeClass as y, unref as f, createElementVNode as c, createBlock as C, createCommentVNode as h, toDisplayString as D, Fragment as P, withCtx as k, createVNode as a, renderSlot as E } from "vue";
import { Settings2 as U, Trash2 as p } from "@lucide/vue";
import w from "../../actions/IconButton/IconButton.vue.js";
import M from "./WidgetHandle.vue.js";
const j = ["aria-labelledby"], q = { class: "flex min-h-9 shrink-0 items-center gap-1 border-b border-line px-3 py-1.5" }, G = ["id"], J = ["inert"], Q = {
  class: "sr-only",
  role: "status",
  "aria-live": "polite"
}, X = ["role", "aria-label"], Y = {
  key: 0,
  class: "absolute right-1 top-1 z-10 flex items-center gap-1 rounded-control border border-line bg-surface p-0.5 shadow-sm"
}, Z = ["inert", "tabindex", "role", "aria-label"], _ = {
  class: "sr-only",
  role: "status",
  "aria-live": "polite"
}, N = 280, ne = /* @__PURE__ */ K({
  __name: "WidgetFrame",
  props: {
    title: {},
    variant: { default: "card" },
    editing: { type: Boolean },
    configurable: { type: Boolean, default: !0 },
    resizable: { type: Boolean, default: !0 },
    handleLabel: { default: "Move or resize {title}" },
    configureLabel: { default: "Configure {title}" },
    removeLabel: { default: "Remove {title}" },
    pickedUpText: { default: "Picked up. Arrow keys move, Shift and arrow keys resize, Enter or Escape drops." },
    droppedText: { default: "Dropped." },
    announcement: { default: "" }
  },
  emits: ["move", "resize", "configure", "remove"],
  setup(e, { emit: S }) {
    const r = e, d = S, A = V(), z = u(), b = u(), R = u(!1), v = u(!1);
    let x, B;
    function m() {
      R.value = (z.value?.clientWidth ?? N) < N;
      const t = b.value;
      v.value = !!t && t.scrollHeight > t.clientHeight + 1;
    }
    W(() => {
      if (m(), b.value && typeof MutationObserver < "u" && (B = new MutationObserver(m), B.observe(b.value, { childList: !0, subtree: !0, characterData: !0 })), !(typeof ResizeObserver > "u")) {
        x = new ResizeObserver(m);
        for (const t of [z.value, b.value])
          t && x.observe(t);
      }
    }), F(m), H(() => {
      x?.disconnect(), B?.disconnect();
    });
    const n = u(!1), L = u(""), s = (t) => t.replace("{title}", () => r.title), O = I(() => n.value && r.announcement ? r.announcement : L.value);
    function $(t) {
      n.value && (n.value = !1, L.value = t);
    }
    function T(t) {
      if (!n.value) {
        (t.key === "Enter" || t.key === " ") && (t.preventDefault(), n.value = !0, L.value = r.pickedUpText);
        return;
      }
      const i = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
      if (i) {
        t.preventDefault(), t.shiftKey && r.resizable ? d("resize", i[0], i[1]) : t.shiftKey || d("move", i[0], i[1]);
        return;
      }
      (t.key === "Enter" || t.key === " " || t.key === "Escape") && (t.preventDefault(), $(r.droppedText));
    }
    return (t, l) => e.variant === "card" ? (o(), g("section", {
      key: 0,
      "aria-labelledby": f(A),
      class: y([
        "flex h-full min-h-0 flex-col rounded-control border bg-surface",
        e.editing ? "border-dashed border-ink-muted" : "border-line"
      ])
    }, [
      c("header", q, [
        e.editing ? (o(), C(M, {
          key: 0,
          class: "-ml-1",
          label: s(e.handleLabel),
          grabbed: n.value,
          onKeydown: T,
          onBlur: l[0] || (l[0] = (i) => $(""))
        }, null, 8, ["label", "grabbed"])) : h("", !0),
        c("h3", {
          id: f(A),
          class: "min-w-0 flex-1 truncate text-body font-bold"
        }, D(e.title), 9, G),
        e.editing ? (o(), g(P, { key: 1 }, [
          e.configurable ? (o(), C(w, {
            key: 0,
            label: s(e.configureLabel),
            size: "md",
            onClick: l[1] || (l[1] = (i) => d("configure"))
          }, {
            default: k(() => [
              a(f(U), {
                class: "size-4",
                "aria-hidden": "true"
              })
            ]),
            _: 1
          }, 8, ["label"])) : h("", !0),
          a(w, {
            label: s(e.removeLabel),
            size: "md",
            onClick: l[2] || (l[2] = (i) => d("remove"))
          }, {
            default: k(() => [
              a(f(p), {
                class: "size-4",
                "aria-hidden": "true"
              })
            ]),
            _: 1
          }, 8, ["label"])
        ], 64)) : E(t.$slots, "actions", {}, void 0, void 0, 2)
      ]),
      c("div", {
        class: y(["relative min-h-0 flex-1 overflow-auto", e.editing ? "pointer-events-none select-none" : ""]),
        inert: e.editing || void 0
      }, [
        E(t.$slots, "default")
      ], 10, J),
      c("p", Q, D(O.value), 1)
    ], 10, j)) : (o(), g("div", {
      key: 1,
      ref_key: "root",
      ref: z,
      role: e.editing ? "group" : void 0,
      "aria-label": e.editing ? e.title : void 0,
      class: y([
        "relative h-full min-h-0 overflow-hidden rounded-control",
        e.editing ? "border border-dashed border-ink-muted bg-surface" : ""
      ])
    }, [
      e.editing ? (o(), g("div", Y, [
        a(M, {
          label: s(e.handleLabel),
          grabbed: n.value,
          onKeydown: T,
          onBlur: l[3] || (l[3] = (i) => $(""))
        }, null, 8, ["label", "grabbed"]),
        e.configurable ? (o(), C(w, {
          key: 0,
          label: s(e.configureLabel),
          size: "md",
          onClick: l[4] || (l[4] = (i) => d("configure"))
        }, {
          default: k(() => [
            a(f(U), {
              class: "size-4",
              "aria-hidden": "true"
            })
          ]),
          _: 1
        }, 8, ["label"])) : h("", !0),
        a(w, {
          label: s(e.removeLabel),
          size: "md",
          onClick: l[5] || (l[5] = (i) => d("remove"))
        }, {
          default: k(() => [
            a(f(p), {
              class: "size-4",
              "aria-hidden": "true"
            })
          ]),
          _: 1
        }, 8, ["label"])
      ])) : h("", !0),
      c("div", {
        ref_key: "plainBody",
        ref: b,
        class: y(["h-full min-h-0 overflow-auto", e.editing ? "pointer-events-none select-none" : "", e.editing && R.value ? "pt-11" : ""]),
        inert: e.editing || void 0,
        tabindex: v.value && !e.editing ? 0 : void 0,
        role: v.value && !e.editing ? "region" : void 0,
        "aria-label": v.value && !e.editing ? e.title : void 0
      }, [
        E(t.$slots, "default")
      ], 10, Z),
      c("p", _, D(O.value), 1)
    ], 10, X));
  }
});
export {
  ne as default
};
