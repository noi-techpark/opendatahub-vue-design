import { defineComponent as J, useModel as K, ref as X, shallowRef as _, computed as c, watch as Y, openBlock as d, createElementBlock as v, createBlock as b, createCommentVNode as ee, createVNode as l, unref as e, withCtx as o, normalizeClass as h, createElementVNode as z, toDisplayString as y, Fragment as w, renderList as D, createTextVNode as L, mergeModels as $ } from "vue";
import { CalendarDays as ae, ChevronLeft as te, ChevronRight as le } from "@lucide/vue";
import { parseDate as f, today as ne, getLocalTimeZone as oe } from "@internationalized/date";
import { DateRangePickerRoot as se, DateRangePickerTrigger as re, DateRangePickerContent as ie, DateRangePickerCalendar as de, DateRangePickerHeader as ue, DateRangePickerPrev as ce, DateRangePickerHeading as fe, DateRangePickerNext as me, DateRangePickerGrid as ve, DateRangePickerGridHead as be, DateRangePickerGridRow as G, DateRangePickerHeadCell as ge, DateRangePickerGridBody as pe, DateRangePickerCell as xe, DateRangePickerCellTrigger as ke } from "reka-ui";
import { focusRing as V } from "../../../utils/classes.js";
import { useMediaQuery as he } from "../../../utils/useMediaQuery.js";
import H from "../../actions/Button/Button.vue.js";
import ye from "../SegmentedControl/SegmentedControl.vue.js";
const we = ["aria-label"], De = { class: "truncate" }, Re = { class: "flex flex-col gap-4 sm:flex-row" }, Ce = { class: "flex justify-end gap-2 border-t border-line p-3" }, je = /* @__PURE__ */ J({
  __name: "DateRangePicker",
  props: /* @__PURE__ */ $({
    label: { default: "Date range" },
    presets: { default: () => [
      { id: "day", label: "Day", days: 1 },
      { id: "week", label: "Week", days: 7 },
      { id: "month", label: "Month", months: 1 },
      { id: "six-months", label: "6 months", months: 6 }
    ] },
    min: {},
    max: {},
    locale: {},
    weekStartsOn: { default: 1 },
    customLabel: { default: "Custom" },
    calendarLabel: { default: "Choose dates" },
    cancelLabel: { default: "Cancel" },
    saveLabel: { default: "Save" },
    previousLabel: { default: "Previous month" },
    nextLabel: { default: "Next month" },
    disabled: { type: Boolean }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ $(["save", "cancel"], ["update:modelValue"]),
  setup(s, { emit: E }) {
    const u = s, S = E, r = K(s, "modelValue"), m = X(!1), i = _({ start: void 0, end: void 0 });
    let R = !1;
    const M = c(() => u.locale ?? (typeof navigator < "u" ? navigator.language : "en")), T = he("(min-width: 768px)"), g = c(() => u.min ? f(u.min) : void 0), U = c(() => u.max ? f(u.max) : void 0), p = c(() => U.value ?? ne(oe()));
    function j(n) {
      const a = p.value;
      let t = n.months ? a.subtract({ months: n.months }).add({ days: 1 }) : a.subtract({ days: Math.max(1, n.days ?? 1) - 1 });
      return g.value && t.compare(g.value) < 0 && (t = g.value), { start: t.toString(), end: a.toString() };
    }
    const N = c(() => {
      const n = r.value;
      if (n)
        return u.presets.find((a) => {
          const t = j(a);
          return t.start === n.start && t.end === n.end;
        });
    }), B = c(() => !!r.value && !N.value), F = c(() => !r.value || !B.value ? u.customLabel : new Intl.DateTimeFormat(M.value, { dateStyle: "medium", timeZone: "UTC" }).formatRange(f(r.value.start).toDate("UTC"), f(r.value.end).toDate("UTC")));
    function O(n) {
      const a = u.presets.find((t) => t.id === n);
      a && (r.value = j(a));
    }
    function Z() {
      return r.value ? { start: f(r.value.start), end: f(r.value.end) } : { start: void 0, end: void 0 };
    }
    const C = _();
    Y(m, (n) => {
      if (n) {
        i.value = Z();
        const a = i.value.start ?? p.value, t = a.year === p.value.year && a.month === p.value.month;
        C.value = T.value && t ? a.subtract({ months: 1 }) : a, R = !1;
        return;
      }
      R || S("cancel");
    });
    const I = c(() => !!i.value.start && !!i.value.end);
    function Q() {
      if (!i.value.start || !i.value.end) return;
      const n = { start: i.value.start.toString(), end: i.value.end.toString() };
      R = !0, r.value = n, S("save", n), m.value = !1;
    }
    const W = [
      "relative flex size-9 items-center justify-center rounded-control text-body outline-none transition-colors pointer-coarse:size-11",
      "cursor-pointer select-none hover:bg-surface-muted",
      "data-[selected]:rounded-none data-[selected]:bg-surface-muted",
      "data-[selection-start]:rounded-l-control data-[selection-end]:rounded-r-control",
      "data-[selection-start]:bg-ink data-[selection-end]:bg-ink data-[selection-start]:font-bold data-[selection-end]:font-bold",
      "data-[selection-start]:text-primary-on data-[selection-end]:text-primary-on",
      "data-[today]:ring-2 data-[today]:ring-inset data-[today]:ring-accent",
      "data-[outside-view]:text-ink-subtle data-[disabled]:cursor-default data-[disabled]:text-ink-disabled data-[disabled]:hover:bg-transparent",
      "data-[outside-view]:data-[selected]:rounded-none data-[outside-view]:data-[selected]:bg-transparent data-[outside-view]:data-[selected]:font-normal data-[outside-view]:data-[selected]:text-ink-subtle",
      "data-[unavailable]:text-ink-disabled data-[unavailable]:line-through",
      // Neighbouring cells paint over an outline drawn outside the cell, so the focused one is lifted.
      "focus-visible:z-10 data-[focused]:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    ];
    return (n, a) => (d(), v("div", {
      role: "group",
      "aria-label": s.label,
      class: "flex flex-wrap items-center gap-2"
    }, [
      s.presets.length ? (d(), b(ye, {
        key: 0,
        "model-value": N.value?.id,
        options: s.presets.map((t) => ({ value: t.id, label: t.label, disabled: s.disabled })),
        "onUpdate:modelValue": O
      }, null, 8, ["model-value", "options"])) : ee("", !0),
      l(e(se), {
        modelValue: i.value,
        "onUpdate:modelValue": a[1] || (a[1] = (t) => i.value = t),
        open: m.value,
        "onUpdate:open": a[2] || (a[2] = (t) => m.value = t),
        placeholder: C.value,
        "onUpdate:placeholder": a[3] || (a[3] = (t) => C.value = t),
        locale: M.value,
        "min-value": g.value,
        "max-value": U.value,
        "week-starts-on": s.weekStartsOn,
        "number-of-months": e(T) ? 2 : 1,
        disabled: s.disabled,
        "prevent-deselect": ""
      }, {
        default: o(() => [
          l(e(re), {
            class: h([
              "inline-flex h-[34.5px] min-w-0 max-w-full items-center gap-2 rounded-control border px-3 text-body transition-colors pointer-coarse:min-h-touch",
              B.value ? "border-ink bg-ink font-bold text-primary-on" : "border-line bg-surface text-ink hover:bg-surface-muted",
              "disabled:pointer-events-none disabled:opacity-50",
              e(V)
            ])
          }, {
            default: o(() => [
              l(e(ae), {
                class: "size-4 shrink-0",
                "aria-hidden": "true"
              }),
              z("span", De, y(F.value), 1)
            ]),
            _: 1
          }, 8, ["class"]),
          l(e(ie), {
            "side-offset": 6,
            align: "start",
            "aria-label": s.calendarLabel,
            class: "z-50 max-w-[calc(100vw-1rem)] rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
          }, {
            default: o(() => [
              l(e(de), { class: "p-3" }, {
                default: o(({ weekDays: t, grid: q }) => [
                  l(e(ue), { class: "mb-2 flex items-center justify-between gap-2" }, {
                    default: o(() => [
                      l(e(ce), {
                        "aria-label": s.previousLabel,
                        class: h(["inline-flex size-8 items-center justify-center rounded-control hover:bg-surface-muted pointer-coarse:size-11", e(V)])
                      }, {
                        default: o(() => [
                          l(e(te), {
                            class: "size-4",
                            "aria-hidden": "true"
                          })
                        ]),
                        _: 1
                      }, 8, ["aria-label", "class"]),
                      l(e(fe), { class: "text-body font-bold" }),
                      l(e(me), {
                        "aria-label": s.nextLabel,
                        class: h(["inline-flex size-8 items-center justify-center rounded-control hover:bg-surface-muted pointer-coarse:size-11", e(V)])
                      }, {
                        default: o(() => [
                          l(e(le), {
                            class: "size-4",
                            "aria-hidden": "true"
                          })
                        ]),
                        _: 1
                      }, 8, ["aria-label", "class"])
                    ]),
                    _: 1
                  }),
                  z("div", Re, [
                    (d(!0), v(w, null, D(q, (x) => (d(), b(e(ve), {
                      key: x.value.toString(),
                      class: "border-collapse select-none"
                    }, {
                      default: o(() => [
                        l(e(be), null, {
                          default: o(() => [
                            l(e(G), { class: "flex" }, {
                              default: o(() => [
                                (d(!0), v(w, null, D(t, (k) => (d(), b(e(ge), {
                                  key: k,
                                  class: "flex size-9 items-center justify-center text-caption font-bold text-ink-muted pointer-coarse:size-11"
                                }, {
                                  default: o(() => [
                                    L(y(k), 1)
                                  ]),
                                  _: 2
                                }, 1024))), 128))
                              ]),
                              _: 2
                            }, 1024)
                          ]),
                          _: 2
                        }, 1024),
                        l(e(pe), null, {
                          default: o(() => [
                            (d(!0), v(w, null, D(x.rows, (k, A) => (d(), b(e(G), {
                              key: `${x.value.toString()}-${A}`,
                              class: "flex"
                            }, {
                              default: o(() => [
                                (d(!0), v(w, null, D(k, (P) => (d(), b(e(xe), {
                                  key: P.toString(),
                                  date: P,
                                  class: "p-0"
                                }, {
                                  default: o(() => [
                                    l(e(ke), {
                                      day: P,
                                      month: x.value,
                                      class: h(W)
                                    }, null, 8, ["day", "month"])
                                  ]),
                                  _: 2
                                }, 1032, ["date"]))), 128))
                              ]),
                              _: 2
                            }, 1024))), 128))
                          ]),
                          _: 2
                        }, 1024)
                      ]),
                      _: 2
                    }, 1024))), 128))
                  ])
                ]),
                _: 1
              }),
              z("div", Ce, [
                l(H, {
                  size: "sm",
                  onClick: a[0] || (a[0] = (t) => m.value = !1)
                }, {
                  default: o(() => [
                    L(y(s.cancelLabel), 1)
                  ]),
                  _: 1
                }),
                l(H, {
                  size: "sm",
                  variant: "primary",
                  disabled: !I.value,
                  onClick: Q
                }, {
                  default: o(() => [
                    L(y(s.saveLabel), 1)
                  ]),
                  _: 1
                }, 8, ["disabled"])
              ])
            ]),
            _: 1
          }, 8, ["aria-label"])
        ]),
        _: 1
      }, 8, ["modelValue", "open", "placeholder", "locale", "min-value", "max-value", "week-starts-on", "number-of-months", "disabled"])
    ], 8, we));
  }
});
export {
  je as default
};
