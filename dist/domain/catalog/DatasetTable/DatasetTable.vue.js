import { defineComponent as j, computed as g, openBlock as l, createBlock as p, withCtx as i, createElementVNode as n, createVNode as r, createTextVNode as a, toDisplayString as t, unref as h, normalizeClass as b, createElementBlock as o, Fragment as m, resolveDynamicComponent as C, createCommentVNode as k, renderList as I, renderSlot as A } from "vue";
import { Bookmark as w } from "@lucide/vue";
import { focusRing as R } from "../../../utils/classes.js";
import $ from "../../../components/actions/Button/Button.vue.js";
import T from "../../../components/data-display/DataTable/DataTable.vue.js";
import z from "../../../components/actions/IconButton/IconButton.vue.js";
import L from "../../../components/actions/SmartLink/SmartLink.vue.js";
import v from "../../../components/data-display/Tag/Tag.vue.js";
const E = {
  key: 1,
  class: "inline-flex items-center gap-2"
}, P = {
  key: 1,
  class: "inline-flex items-center gap-1.5 whitespace-nowrap"
}, S = { class: "whitespace-nowrap" }, F = { class: "inline-flex items-center justify-end gap-1.5" }, K = {
  key: 1,
  class: "overflow-hidden rounded-control border border-line bg-surface"
}, U = {
  class: "hidden grid-cols-[28px_minmax(0,1fr)_110px_110px_150px] items-center gap-x-4 bg-surface-muted px-4 py-2.5 text-body-sm font-bold md:grid",
  "aria-hidden": "true"
}, q = ["aria-label"], G = {
  key: 1,
  "aria-hidden": "true"
}, H = { class: "min-w-0" }, J = { class: "text-body-lg md:truncate" }, M = {
  key: 0,
  class: "ml-2 text-ink-muted"
}, O = { class: "mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-body-sm" }, Q = { class: "text-ink-muted" }, W = { class: "mt-1.5 flex flex-wrap gap-x-4 text-body-sm text-ink-muted md:hidden" }, X = { key: 0 }, Y = { key: 1 }, Z = { class: "hidden text-body md:block" }, ee = {
  key: 0,
  class: "inline-flex items-center gap-1.5"
}, te = { class: "hidden text-body text-ink-muted md:block" }, se = { class: "flex items-center justify-end gap-1.5" }, me = /* @__PURE__ */ j({
  __name: "DatasetTable",
  props: {
    rows: {},
    variant: { default: "table" },
    previewingId: {},
    caption: {},
    labels: {}
  },
  emits: ["preview", "toggle-bookmark"],
  setup(c, { emit: B }) {
    const D = {
      dataset: "Dataset",
      access: "Access",
      distributions: "Distributions",
      category: "Category",
      knownIssues: "Known issues",
      timeCoverage: "Time coverage",
      lifecycle: "Lifecycle",
      updated: "Updated",
      none: "None",
      preview: "Preview",
      previewing: "Previewing",
      bookmark: "Bookmark",
      actions: "Actions",
      distribution: "distribution",
      of: "of"
    }, _ = c, f = B, s = g(() => ({ ...D, ..._.labels })), N = g(() => [
      { key: "title", label: s.value.dataset, class: "w-[15%]", mobile: "title" },
      { key: "access", label: s.value.access, class: "w-[8%]", mobile: "meta" },
      { key: "formats", label: s.value.distributions, class: "w-[14%]", mobile: "field" },
      { key: "category", label: s.value.category, class: "w-[11%]", mobile: "meta" },
      { key: "knownIssues", label: s.value.knownIssues, class: "w-[8%]", mobile: "meta" },
      { key: "timeCoverage", label: s.value.timeCoverage, class: "w-[10%]", mobile: "hidden" },
      { key: "lifecycle", label: s.value.lifecycle, class: "w-[11%]", mobile: "meta" },
      { key: "updated", label: s.value.updated, mobile: "meta" }
    ]), V = g(() => _.rows);
    function le(y) {
      return y;
    }
    const x = ["rounded-inner", R];
    return (y, u) => c.variant === "table" ? (l(), p(T, {
      key: 0,
      columns: N.value,
      rows: V.value,
      "row-key": "id",
      caption: c.caption,
      "actions-label": s.value.actions,
      "actions-class": "w-[118px]",
      dense: "",
      "min-width": "min-w-[960px]"
    }, {
      "cell-title": i(({ row: e }) => [
        r(L, {
          href: e.href,
          class: b(["font-bold hover:underline", x])
        }, {
          default: i(() => [
            a(t(e.title), 1)
          ]),
          _: 2
        }, 1032, ["href", "class"])
      ]),
      "cell-access": i(({ row: e }) => [
        a(t(e.access.label), 1)
      ]),
      "cell-formats": i(({ row: e }) => [
        a(t(e.distributionCount) + " · " + t(e.formats.join(", ")), 1)
      ]),
      "cell-category": i(({ row: e, placement: d }) => [
        d === "meta" ? (l(), o(m, { key: 0 }, [
          a(t(e.category), 1)
        ], 64)) : (l(), o("span", E, [
          e.categoryIcon ? (l(), p(C(e.categoryIcon), {
            key: 0,
            class: "size-4 shrink-0",
            "aria-hidden": "true"
          })) : k("", !0),
          a(" " + t(e.category), 1)
        ]))
      ]),
      "cell-knownIssues": i(({ row: e, placement: d }) => [
        d === "meta" ? (l(), o(m, { key: 0 }, [
          a(t(e.knownIssues) + " " + t(s.value.of) + " " + t(e.distributionCount) + " · " + t(s.value.knownIssues.toLowerCase()), 1)
        ], 64)) : e.knownIssues ? (l(), o("span", P, [
          u[0] || (u[0] = n("span", {
            class: "size-2 shrink-0 rounded-full bg-warning-dot",
            "aria-hidden": "true"
          }, null, -1)),
          a(" " + t(e.knownIssues) + " " + t(s.value.of) + " " + t(e.distributionCount), 1)
        ])) : (l(), o(m, { key: 2 }, [
          a(t(s.value.none), 1)
        ], 64))
      ]),
      "cell-timeCoverage": i(({ row: e }) => [
        n("span", S, t(e.timeCoverage), 1)
      ]),
      "cell-lifecycle": i(({ row: e }) => [
        e.lifecycle?.tone ? (l(), p(v, {
          key: 0,
          tone: e.lifecycle.tone
        }, {
          default: i(() => [
            a(t(e.lifecycle.label), 1)
          ]),
          _: 2
        }, 1032, ["tone"])) : (l(), o(m, { key: 1 }, [
          a(t(e.lifecycle?.label), 1)
        ], 64))
      ]),
      "cell-updated": i(({ row: e, placement: d }) => [
        n("span", {
          class: b(d === "cell" ? "text-ink-muted" : "")
        }, t(e.updated), 3)
      ]),
      actions: i(({ row: e }) => [
        n("span", F, [
          r($, {
            size: "xs",
            "aria-pressed": c.previewingId === e.id,
            onClick: (d) => f("preview", e.id)
          }, {
            default: i(() => [
              a(t(c.previewingId === e.id ? s.value.previewing : s.value.preview), 1)
            ]),
            _: 2
          }, 1032, ["aria-pressed", "onClick"]),
          r(z, {
            label: s.value.bookmark,
            pressed: e.bookmarked ?? !1,
            onClick: (d) => f("toggle-bookmark", e.id)
          }, {
            default: i(() => [
              r(h(w), {
                class: "size-5",
                fill: e.bookmarked ? "currentColor" : "none",
                "aria-hidden": "true"
              }, null, 8, ["fill"])
            ]),
            _: 2
          }, 1032, ["label", "pressed", "onClick"])
        ])
      ]),
      _: 1
    }, 8, ["columns", "rows", "caption", "actions-label"])) : (l(), o("div", K, [
      n("div", U, [
        u[1] || (u[1] = n("span", null, null, -1)),
        n("span", null, t(s.value.dataset), 1),
        n("span", null, t(s.value.knownIssues), 1),
        n("span", null, t(s.value.updated), 1),
        u[2] || (u[2] = n("span", null, null, -1))
      ]),
      n("ul", { "aria-label": c.caption }, [
        (l(!0), o(m, null, I(c.rows, (e) => (l(), o("li", {
          key: e.id,
          class: b([
            "grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 border-t border-line px-4 py-3.5 first:border-t-0 md:grid-cols-[28px_minmax(0,1fr)_110px_110px_150px] md:items-center md:gap-x-4",
            c.previewingId === e.id ? "border-l-2 border-l-ink bg-surface-sunken pl-3.5" : ""
          ])
        }, [
          e.categoryIcon ? (l(), p(C(e.categoryIcon), {
            key: 0,
            class: "mt-1 size-6 shrink-0 md:mt-0",
            "aria-hidden": "true"
          })) : (l(), o("span", G)),
          n("div", H, [
            n("p", J, [
              r(L, {
                href: e.href,
                class: b(["font-bold hover:underline", x])
              }, {
                default: i(() => [
                  a(t(e.title), 1)
                ]),
                _: 2
              }, 1032, ["href", "class"]),
              e.description ? (l(), o("span", M, t(e.description), 1)) : k("", !0)
            ]),
            n("p", O, [
              r(v, {
                tone: e.access.tone
              }, {
                default: i(() => [
                  a(t(e.access.label), 1)
                ]),
                _: 2
              }, 1032, ["tone"]),
              e.lifecycle?.tone ? (l(), p(v, {
                key: 0,
                tone: e.lifecycle.tone
              }, {
                default: i(() => [
                  a(t(e.lifecycle.label), 1)
                ]),
                _: 2
              }, 1032, ["tone"])) : k("", !0),
              n("strong", null, t(e.distributionCount) + " " + t(e.distributionCount === 1 ? s.value.distribution : s.value.distributions.toLowerCase()), 1),
              (l(!0), o(m, null, I(e.formats, (d) => (l(), p(v, {
                key: d,
                tone: "muted"
              }, {
                default: i(() => [
                  a(t(d), 1)
                ]),
                _: 2
              }, 1024))), 128)),
              n("span", Q, [
                a(t(e.category), 1),
                e.timeCoverage ? (l(), o(m, { key: 0 }, [
                  a(" · " + t(e.timeCoverage), 1)
                ], 64)) : k("", !0)
              ]),
              A(y.$slots, "extra", { row: e })
            ]),
            n("p", W, [
              e.knownIssues ? (l(), o("span", X, t(e.knownIssues) + " " + t(s.value.of) + " " + t(e.distributionCount) + " · " + t(s.value.knownIssues.toLowerCase()), 1)) : k("", !0),
              e.updated ? (l(), o("span", Y, t(e.updated), 1)) : k("", !0)
            ])
          ]),
          n("p", Z, [
            e.knownIssues ? (l(), o("span", ee, [
              u[3] || (u[3] = n("span", {
                class: "size-2 shrink-0 rounded-full bg-warning-dot",
                "aria-hidden": "true"
              }, null, -1)),
              a(" " + t(e.knownIssues) + " " + t(s.value.of) + " " + t(e.distributionCount), 1)
            ])) : (l(), o(m, { key: 1 }, [
              a(t(s.value.none), 1)
            ], 64))
          ]),
          n("p", te, t(e.updated), 1),
          n("div", se, [
            r($, {
              size: "xs",
              "aria-pressed": c.previewingId === e.id,
              onClick: (d) => f("preview", e.id)
            }, {
              default: i(() => [
                a(t(c.previewingId === e.id ? s.value.previewing : s.value.preview), 1)
              ]),
              _: 2
            }, 1032, ["aria-pressed", "onClick"]),
            r(z, {
              label: s.value.bookmark,
              pressed: e.bookmarked ?? !1,
              onClick: (d) => f("toggle-bookmark", e.id)
            }, {
              default: i(() => [
                r(h(w), {
                  class: "size-5",
                  fill: e.bookmarked ? "currentColor" : "none",
                  "aria-hidden": "true"
                }, null, 8, ["fill"])
              ]),
              _: 2
            }, 1032, ["label", "pressed", "onClick"])
          ])
        ], 2))), 128))
      ], 8, q)
    ]));
  }
});
export {
  me as default
};
