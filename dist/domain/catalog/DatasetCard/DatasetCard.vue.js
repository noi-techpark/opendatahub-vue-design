import { defineComponent as x, useModel as C, computed as B, openBlock as t, createElementBlock as l, normalizeClass as w, createElementVNode as s, createVNode as m, withCtx as d, createTextVNode as o, toDisplayString as i, createBlock as c, createCommentVNode as a, unref as b, resolveDynamicComponent as $, Fragment as k, renderList as y, renderSlot as I, mergeModels as h } from "vue";
import { Bell as z, Bookmark as F } from "@lucide/vue";
import { stretchedLink as M } from "../../../utils/classes.js";
import N from "../../../components/actions/Button/Button.vue.js";
import V from "../../../components/actions/IconButton/IconButton.vue.js";
import D from "../../../components/actions/SmartLink/SmartLink.vue.js";
import L from "../../../components/data-display/Tag/Tag.vue.js";
const S = { class: "flex items-center justify-between gap-2" }, T = {
  key: 0,
  class: "relative z-10 flex items-center gap-1.5"
}, p = {
  key: 0,
  class: "mt-2.5 flex flex-wrap gap-1.5"
}, E = ["lang"], P = { class: "mt-auto pt-4" }, j = { class: "flex flex-col gap-1 border-t border-line pt-2.5 text-body-sm" }, q = { key: 0 }, A = { key: 1 }, G = {
  key: 2,
  class: "flex items-center gap-1.5"
}, H = {
  key: 3,
  class: "text-ink-muted"
}, X = /* @__PURE__ */ x({
  __name: "DatasetCard",
  props: /* @__PURE__ */ h({
    title: {},
    href: {},
    category: {},
    titleLang: {},
    descriptionLang: {},
    description: {},
    tags: { default: () => [] },
    distributionCount: {},
    distributionTypes: { default: () => [] },
    knownIssues: {},
    meta: {},
    following: { type: Boolean },
    headingLevel: { default: 3 },
    previewable: { type: Boolean, default: !0 },
    bookmarkable: { type: Boolean, default: !0 },
    distributionsLabel: { type: Function, default: (e) => e === 1 ? "1 distribution" : `${e} distributions` },
    knownIssuesLabel: { type: Function, default: (e) => e === 1 ? "1 with a known issue" : `${e} with known issues` },
    previewLabel: { default: "Preview" },
    previewing: { type: Boolean },
    previewingLabel: { default: "Previewing" },
    matchIn: {},
    matchInLabel: { default: "Match in" },
    bookmarkLabel: { default: "Bookmark" },
    followingLabel: { default: "Following" }
  }, {
    bookmarked: { type: Boolean, default: !1 },
    bookmarkedModifiers: {}
  }),
  emits: /* @__PURE__ */ h(["preview"], ["update:bookmarked"]),
  setup(e) {
    const f = e, u = C(e, "bookmarked"), g = B(
      () => f.distributionCount === void 0 ? "" : f.distributionsLabel(f.distributionCount)
    );
    return (v, r) => (t(), l("article", {
      class: w([
        "relative flex h-full flex-col rounded-control border bg-surface transition-colors",
        e.previewing ? "border-2 border-ink p-[19px]" : "border-line p-5 hover:border-line-strong"
      ])
    }, [
      s("div", S, [
        m(L, { tone: "plain" }, {
          default: d(() => [
            o(i(e.category), 1)
          ]),
          _: 1
        }),
        e.previewable || e.following || e.bookmarkable ? (t(), l("div", T, [
          e.previewable ? (t(), c(N, {
            key: 0,
            size: "xs",
            variant: e.previewing ? "primary" : "secondary",
            "aria-pressed": e.previewing ? !0 : void 0,
            onClick: r[0] || (r[0] = (n) => v.$emit("preview"))
          }, {
            default: d(() => [
              o(i(e.previewing ? e.previewingLabel : e.previewLabel), 1)
            ]),
            _: 1
          }, 8, ["variant", "aria-pressed"])) : a("", !0),
          e.following ? (t(), c(b(z), {
            key: 1,
            class: "size-[18px] text-ink",
            role: "img",
            "aria-label": e.followingLabel
          }, null, 8, ["aria-label"])) : a("", !0),
          e.bookmarkable ? (t(), c(V, {
            key: 2,
            label: e.bookmarkLabel,
            pressed: u.value,
            onClick: r[1] || (r[1] = (n) => u.value = !u.value)
          }, {
            default: d(() => [
              m(b(F), {
                class: "size-5",
                fill: u.value ? "currentColor" : "none",
                "aria-hidden": "true"
              }, null, 8, ["fill"])
            ]),
            _: 1
          }, 8, ["label", "pressed"])) : a("", !0)
        ])) : a("", !0)
      ]),
      (t(), c($(`h${e.headingLevel}`), {
        class: "mt-2.5 text-title-sm",
        lang: e.titleLang
      }, {
        default: d(() => [
          m(D, {
            href: e.href,
            class: w(b(M))
          }, {
            default: d(() => [
              o(i(e.title), 1)
            ]),
            _: 1
          }, 8, ["href", "class"])
        ]),
        _: 1
      }, 8, ["lang"])),
      e.tags.length ? (t(), l("ul", p, [
        (t(!0), l(k, null, y(e.tags, (n) => (t(), l("li", {
          key: n.label,
          class: "min-w-0 max-w-full"
        }, [
          m(L, {
            tone: n.tone
          }, {
            default: d(() => [
              o(i(n.label), 1)
            ]),
            _: 2
          }, 1032, ["tone"])
        ]))), 128))
      ])) : a("", !0),
      e.description ? (t(), l("p", {
        key: 1,
        class: "mt-2.5 text-body text-ink-muted",
        lang: e.descriptionLang
      }, i(e.description), 9, E)) : a("", !0),
      s("div", P, [
        s("div", j, [
          g.value ? (t(), l("p", q, [
            s("strong", null, i(g.value), 1),
            (t(!0), l(k, null, y(e.distributionTypes, (n) => (t(), l(k, { key: n }, [
              o(" · " + i(n), 1)
            ], 64))), 128))
          ])) : a("", !0),
          e.matchIn ? (t(), l("p", A, [
            o(i(e.matchInLabel) + ": ", 1),
            s("strong", null, i(e.matchIn), 1)
          ])) : a("", !0),
          e.knownIssues ? (t(), l("p", G, [
            r[2] || (r[2] = s("span", {
              class: "size-2 shrink-0 rounded-full bg-warning-dot",
              "aria-hidden": "true"
            }, null, -1)),
            o(" " + i(e.knownIssuesLabel(e.knownIssues)), 1)
          ])) : a("", !0),
          e.meta ? (t(), l("p", H, i(e.meta), 1)) : a("", !0),
          I(v.$slots, "default")
        ])
      ])
    ], 2));
  }
});
export {
  X as default
};
