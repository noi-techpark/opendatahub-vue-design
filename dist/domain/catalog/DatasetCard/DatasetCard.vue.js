import { defineComponent as C, useModel as B, computed as $, openBlock as t, createElementBlock as l, normalizeClass as h, createElementVNode as u, createVNode as d, withCtx as r, createTextVNode as o, toDisplayString as n, createBlock as m, createCommentVNode as a, unref as g, resolveDynamicComponent as x, Fragment as c, renderList as w, renderSlot as I, mergeModels as L } from "vue";
import { Bell as z, Bookmark as T } from "@lucide/vue";
import { stretchedLink as p } from "../../../utils/classes.js";
import F from "../../../components/actions/Button/Button.vue.js";
import M from "../../../components/actions/IconButton/IconButton.vue.js";
import N from "../../../components/actions/SmartLink/SmartLink.vue.js";
import v from "../../../components/data-display/Tag/Tag.vue.js";
const V = { class: "flex items-center justify-between gap-2" }, D = {
  key: 0,
  class: "relative z-10 flex items-center gap-1.5"
}, S = {
  key: 0,
  class: "mt-2.5 flex flex-wrap gap-1.5"
}, E = ["lang"], P = { class: "mt-auto pt-4" }, j = { class: "flex flex-col gap-1 border-t border-line pt-2.5 text-body-sm" }, q = { key: 0 }, A = {
  key: 1,
  class: "flex flex-wrap gap-1.5"
}, G = { key: 2 }, H = {
  key: 3,
  class: "flex items-center gap-1.5"
}, J = {
  key: 4,
  class: "text-ink-muted"
}, Y = /* @__PURE__ */ C({
  __name: "DatasetCard",
  props: /* @__PURE__ */ L({
    title: {},
    href: {},
    category: {},
    titleLang: {},
    descriptionLang: {},
    description: {},
    tags: { default: () => [] },
    distributionCount: {},
    distributionTypes: { default: () => [] },
    typeChips: { type: Boolean, default: !1 },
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
  emits: /* @__PURE__ */ L(["preview"], ["update:bookmarked"]),
  setup(e) {
    const b = e, f = B(e, "bookmarked"), k = $(
      () => b.distributionCount === void 0 ? "" : b.distributionsLabel(b.distributionCount)
    );
    return (y, s) => (t(), l("article", {
      class: h([
        "relative flex h-full flex-col rounded-control border bg-surface transition-colors",
        e.previewing ? "border-2 border-ink p-[19px]" : "border-line p-5 hover:border-line-strong"
      ])
    }, [
      u("div", V, [
        d(v, { tone: "plain" }, {
          default: r(() => [
            o(n(e.category), 1)
          ]),
          _: 1
        }),
        e.previewable || e.following || e.bookmarkable ? (t(), l("div", D, [
          e.previewable ? (t(), m(F, {
            key: 0,
            size: "xs",
            variant: e.previewing ? "primary" : "secondary",
            "aria-pressed": e.previewing ? !0 : void 0,
            onClick: s[0] || (s[0] = (i) => y.$emit("preview"))
          }, {
            default: r(() => [
              o(n(e.previewing ? e.previewingLabel : e.previewLabel), 1)
            ]),
            _: 1
          }, 8, ["variant", "aria-pressed"])) : a("", !0),
          e.following ? (t(), m(g(z), {
            key: 1,
            class: "size-[18px] text-ink",
            role: "img",
            "aria-label": e.followingLabel
          }, null, 8, ["aria-label"])) : a("", !0),
          e.bookmarkable ? (t(), m(M, {
            key: 2,
            label: e.bookmarkLabel,
            pressed: f.value,
            onClick: s[1] || (s[1] = (i) => f.value = !f.value)
          }, {
            default: r(() => [
              d(g(T), {
                class: "size-5",
                fill: f.value ? "currentColor" : "none",
                "aria-hidden": "true"
              }, null, 8, ["fill"])
            ]),
            _: 1
          }, 8, ["label", "pressed"])) : a("", !0)
        ])) : a("", !0)
      ]),
      (t(), m(x(`h${e.headingLevel}`), {
        class: "mt-2.5 text-title-sm",
        lang: e.titleLang
      }, {
        default: r(() => [
          d(N, {
            href: e.href,
            class: h(g(p))
          }, {
            default: r(() => [
              o(n(e.title), 1)
            ]),
            _: 1
          }, 8, ["href", "class"])
        ]),
        _: 1
      }, 8, ["lang"])),
      e.tags.length ? (t(), l("ul", S, [
        (t(!0), l(c, null, w(e.tags, (i) => (t(), l("li", {
          key: i.label,
          class: "min-w-0 max-w-full"
        }, [
          d(v, {
            tone: i.tone
          }, {
            default: r(() => [
              i.icon ? (t(), m(x(i.icon), {
                key: 0,
                "aria-hidden": "true"
              })) : a("", !0),
              o(n(i.label), 1)
            ]),
            _: 2
          }, 1032, ["tone"])
        ]))), 128))
      ])) : a("", !0),
      e.description ? (t(), l("p", {
        key: 1,
        class: "mt-2.5 text-body text-ink-muted",
        lang: e.descriptionLang
      }, n(e.description), 9, E)) : a("", !0),
      u("div", P, [
        u("div", j, [
          k.value ? (t(), l("p", q, [
            u("strong", null, n(k.value), 1),
            e.typeChips ? a("", !0) : (t(!0), l(c, { key: 0 }, w(e.distributionTypes, (i) => (t(), l(c, { key: i }, [
              o(" · " + n(i), 1)
            ], 64))), 128))
          ])) : a("", !0),
          k.value && e.typeChips && e.distributionTypes.length ? (t(), l("ul", A, [
            (t(!0), l(c, null, w(e.distributionTypes, (i) => (t(), l("li", {
              key: i,
              class: "min-w-0 max-w-full"
            }, [
              d(v, { tone: "muted" }, {
                default: r(() => [
                  o(n(i), 1)
                ]),
                _: 2
              }, 1024)
            ]))), 128))
          ])) : a("", !0),
          e.matchIn ? (t(), l("p", G, [
            o(n(e.matchInLabel) + ": ", 1),
            u("strong", null, n(e.matchIn), 1)
          ])) : a("", !0),
          e.knownIssues ? (t(), l("p", H, [
            s[2] || (s[2] = u("span", {
              class: "size-2 shrink-0 rounded-full bg-warning-dot",
              "aria-hidden": "true"
            }, null, -1)),
            o(" " + n(e.knownIssuesLabel(e.knownIssues)), 1)
          ])) : a("", !0),
          e.meta ? (t(), l("p", J, n(e.meta), 1)) : a("", !0),
          I(y.$slots, "default")
        ])
      ])
    ], 2));
  }
});
export {
  Y as default
};
