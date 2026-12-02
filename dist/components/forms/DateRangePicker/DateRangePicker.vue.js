import { defineComponent as de, useModel as I, ref as z, shallowRef as Q, computed as b, useId as ie, watch as re, openBlock as i, createBlock as x, createSlots as ue, withCtx as s, createElementVNode as r, createElementBlock as f, Fragment as p, renderList as L, createTextVNode as R, toDisplayString as u, createCommentVNode as H, createVNode as d, unref as n, normalizeClass as w, mergeModels as j } from "vue";
import { ChevronLeft as me, ChevronRight as ce } from "@lucide/vue";
import { today as fe, getLocalTimeZone as ve } from "@internationalized/date";
import { RangeCalendarRoot as be, RangeCalendarHeader as he, RangeCalendarPrev as ge, RangeCalendarHeading as xe, RangeCalendarNext as ye, RangeCalendarGrid as pe, RangeCalendarGridHead as Le, RangeCalendarGridRow as Y, RangeCalendarHeadCell as we, RangeCalendarGridBody as Ce, RangeCalendarCell as ke, RangeCalendarCellTrigger as De } from "reka-ui";
import { useMediaQuery as Te } from "../../../utils/useMediaQuery.js";
import Z from "../../actions/Button/Button.vue.js";
import Re from "../calendar/CalendarPopover.vue.js";
import { monthButton as q, weekdayCell as Se, rangeDayCell as Ve } from "../calendar/classes.js";
import { resolvedLocale as Me, dayOf as S, formatter as $e, atClock as J, endOfDay as Be, startOfDay as P, DAY_MS as Ue, clockOf as K } from "../calendar/dates.js";
import Ne from "../ChoiceChip/ChoiceChip.vue.js";
import W from "../TimeField/TimeField.vue.js";
const Oe = { class: "flex flex-col gap-3 p-3 sm:flex-row" }, ze = ["aria-label"], He = { class: "flex min-w-0 flex-col gap-3" }, Pe = { class: "flex flex-col gap-4 md:flex-row" }, Ge = {
  key: 0,
  class: "grid grid-cols-2 gap-3"
}, Ee = { class: "flex min-w-0 flex-col gap-1" }, Ae = { class: "text-body-sm font-semibold" }, Fe = { class: "text-body-sm text-ink-muted" }, Ie = { class: "flex min-w-0 flex-col gap-1" }, Qe = { class: "text-body-sm font-semibold" }, je = { class: "text-body-sm text-ink-muted" }, Ye = ["id"], na = /* @__PURE__ */ de({
  __name: "DateRangePicker",
  props: /* @__PURE__ */ j({
    label: { default: "Date range" },
    placeholder: { default: "Choose dates" },
    presets: { default: () => [] },
    withTime: { type: Boolean },
    min: {},
    max: {},
    isDateDisabled: {},
    maxSpanDays: {},
    locale: {},
    weekStartsOn: {},
    hint: {},
    dialogLabel: { default: "Choose dates" },
    presetsLabel: { default: "Quick ranges" },
    startLabel: { default: "Start" },
    endLabel: { default: "End" },
    hourLabel: { default: "Hour" },
    minuteLabel: { default: "Minute" },
    applyLabel: { default: "Apply" },
    cancelLabel: { default: "Cancel" },
    closeLabel: { default: "Close" },
    previousLabel: { default: "Previous month" },
    nextLabel: { default: "Next month" },
    invalidLabel: { default: "The end must be after the start." },
    tooLongLabel: { default: "The range is too long." },
    disabled: { type: Boolean }
  }, {
    modelValue: {},
    modelModifiers: {},
    preset: {},
    presetModifiers: {}
  }),
  emits: /* @__PURE__ */ j(["apply", "cancel"], ["update:modelValue", "update:preset"]),
  setup(a, { emit: X }) {
    const o = a, G = X, h = I(a, "modelValue"), V = I(a, "preset"), y = z(!1), m = Q({ start: void 0, end: void 0 }), C = z("00:00"), k = z("23:59"), M = Q();
    let $ = !1;
    const B = b(() => Me(o.locale)), E = Te("(min-width: 768px)"), _ = b(() => o.min ? S(o.min) : void 0), U = b(() => o.max ? S(o.max) : void 0), A = ie(), ee = b(() => o.presets.find((e) => e.id === V.value)), ae = b(
      () => h.value ? $e(B.value, o.withTime).formatRange(h.value.from, h.value.to) : o.placeholder
    );
    function le(e) {
      if (o.isDateDisabled?.(P(e))) return !0;
      const { start: l, end: t } = m.value;
      if (!o.maxSpanDays || !l || t) return !1;
      const c = o.withTime ? o.maxSpanDays : o.maxSpanDays - 1;
      return Math.abs(e.compare(l)) > c;
    }
    const g = b(() => {
      const { start: e, end: l } = m.value;
      if (!(!e || !l))
        return o.withTime ? { from: J(e, C.value), to: J(l, k.value) } : { from: P(e), to: Be(l) };
    }), v = b(() => {
      const e = g.value;
      if (e) {
        if (e.to.getTime() <= e.from.getTime()) return o.invalidLabel;
        if (o.maxSpanDays && e.to.getTime() - e.from.getTime() > o.maxSpanDays * Ue) return o.tooLongLabel;
      }
    });
    re(y, (e) => {
      if (e) {
        $ = !1;
        const l = h.value;
        m.value = l ? { start: S(l.from), end: S(l.to) } : { start: void 0, end: void 0 }, l && (C.value = K(l.from), k.value = K(l.to));
        const t = m.value.start ?? U.value ?? fe(ve()), c = U.value;
        M.value = E.value && c && t.year === c.year && t.month === c.month ? t.subtract({ months: 1 }) : t;
        return;
      }
      $ || G("cancel");
    });
    function N(e, l) {
      $ = !0, h.value = e, V.value = l, G("apply", { range: e, preset: l }), y.value = !1;
    }
    function te(e) {
      const l = !m.value.end && !!e.start && !!e.end;
      m.value = e, l && !o.withTime && g.value && !v.value && N(g.value, void 0);
    }
    function ne(e) {
      N(e.range(/* @__PURE__ */ new Date()), e.id);
    }
    function oe() {
      g.value && !v.value && N(g.value, void 0);
    }
    const F = (e) => e ? new Intl.DateTimeFormat(B.value, { day: "numeric", month: "short", year: "numeric" }).format(P(e)) : "–";
    return (e, l) => (i(), x(Re, {
      open: y.value,
      "onUpdate:open": l[4] || (l[4] = (t) => y.value = t),
      label: a.label,
      text: ae.value,
      emphasis: ee.value?.label,
      empty: !h.value,
      "dialog-label": a.dialogLabel,
      "close-label": a.closeLabel,
      disabled: a.disabled
    }, ue({
      default: s(() => [
        r("div", Oe, [
          a.presets.length ? (i(), f("div", {
            key: 0,
            role: "group",
            "aria-label": a.presetsLabel,
            class: "flex flex-wrap gap-2 sm:w-32 sm:flex-col sm:flex-nowrap sm:border-r sm:border-line sm:pr-3"
          }, [
            (i(!0), f(p, null, L(a.presets, (t) => (i(), x(Ne, {
              key: t.id,
              selected: t.id === V.value,
              "data-preset": t.id,
              "onUpdate:selected": (c) => ne(t)
            }, {
              default: s(() => [
                R(u(t.label), 1)
              ]),
              _: 2
            }, 1032, ["selected", "data-preset", "onUpdate:selected"]))), 128))
          ], 8, ze)) : H("", !0),
          r("div", He, [
            d(n(be), {
              placeholder: M.value,
              "onUpdate:placeholder": l[0] || (l[0] = (t) => M.value = t),
              "model-value": m.value,
              locale: B.value,
              "calendar-label": a.dialogLabel,
              "min-value": _.value,
              "max-value": U.value,
              "is-date-disabled": le,
              "week-starts-on": a.weekStartsOn,
              "number-of-months": n(E) ? 2 : 1,
              "weekday-format": "short",
              "fixed-weeks": "",
              "prevent-deselect": "",
              "initial-focus": "",
              "aria-describedby": a.hint ? n(A) : void 0,
              "onUpdate:modelValue": te
            }, {
              default: s(({ weekDays: t, grid: c }) => [
                d(n(he), { class: "mb-2 flex items-center justify-between gap-2" }, {
                  default: s(() => [
                    d(n(ge), {
                      "aria-label": a.previousLabel,
                      class: w(n(q))
                    }, {
                      default: s(() => [
                        d(n(me), {
                          class: "size-4",
                          "aria-hidden": "true"
                        })
                      ]),
                      _: 1
                    }, 8, ["aria-label", "class"]),
                    d(n(xe), { class: "text-body font-bold" }),
                    d(n(ye), {
                      "aria-label": a.nextLabel,
                      class: w(n(q))
                    }, {
                      default: s(() => [
                        d(n(ce), {
                          class: "size-4",
                          "aria-hidden": "true"
                        })
                      ]),
                      _: 1
                    }, 8, ["aria-label", "class"])
                  ]),
                  _: 1
                }),
                r("div", Pe, [
                  (i(!0), f(p, null, L(c, (D) => (i(), x(n(pe), {
                    key: D.value.toString(),
                    class: "border-collapse select-none"
                  }, {
                    default: s(() => [
                      d(n(Le), null, {
                        default: s(() => [
                          d(n(Y), { class: "flex" }, {
                            default: s(() => [
                              (i(!0), f(p, null, L(t, (T) => (i(), x(n(we), {
                                key: T,
                                class: w(n(Se))
                              }, {
                                default: s(() => [
                                  R(u(T), 1)
                                ]),
                                _: 2
                              }, 1032, ["class"]))), 128))
                            ]),
                            _: 2
                          }, 1024)
                        ]),
                        _: 2
                      }, 1024),
                      d(n(Ce), null, {
                        default: s(() => [
                          (i(!0), f(p, null, L(D.rows, (T, se) => (i(), x(n(Y), {
                            key: `${D.value.toString()}-${se}`,
                            class: "flex"
                          }, {
                            default: s(() => [
                              (i(!0), f(p, null, L(T, (O) => (i(), x(n(ke), {
                                key: O.toString(),
                                date: O,
                                class: "p-0"
                              }, {
                                default: s(() => [
                                  d(n(De), {
                                    day: O,
                                    month: D.value,
                                    class: w(n(Ve))
                                  }, null, 8, ["day", "month", "class"])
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
            }, 8, ["placeholder", "model-value", "locale", "calendar-label", "min-value", "max-value", "week-starts-on", "number-of-months", "aria-describedby"]),
            a.withTime ? (i(), f("div", Ge, [
              r("div", Ee, [
                r("span", Ae, u(a.startLabel), 1),
                r("span", Fe, u(F(m.value.start)), 1),
                d(W, {
                  modelValue: C.value,
                  "onUpdate:modelValue": l[1] || (l[1] = (t) => C.value = t),
                  label: a.startLabel,
                  "hour-label": a.hourLabel,
                  "minute-label": a.minuteLabel,
                  invalid: !!v.value,
                  class: "self-start",
                  "data-time": "start"
                }, null, 8, ["modelValue", "label", "hour-label", "minute-label", "invalid"])
              ]),
              r("div", Ie, [
                r("span", Qe, u(a.endLabel), 1),
                r("span", je, u(F(m.value.end)), 1),
                d(W, {
                  modelValue: k.value,
                  "onUpdate:modelValue": l[2] || (l[2] = (t) => k.value = t),
                  label: a.endLabel,
                  "hour-label": a.hourLabel,
                  "minute-label": a.minuteLabel,
                  invalid: !!v.value,
                  class: "self-start",
                  "data-time": "end"
                }, null, 8, ["modelValue", "label", "hour-label", "minute-label", "invalid"])
              ])
            ])) : H("", !0),
            a.hint ? (i(), f("p", {
              key: 1,
              id: n(A),
              class: "max-w-xs text-body-sm text-ink-muted"
            }, u(a.hint), 9, Ye)) : H("", !0),
            r("p", {
              role: "status",
              class: w(v.value ? "text-body-sm text-danger" : "sr-only"),
              "data-range-problem": ""
            }, u(v.value), 3)
          ])
        ])
      ]),
      _: 2
    }, [
      a.withTime ? {
        name: "actions",
        fn: s(() => [
          d(Z, {
            size: "sm",
            onClick: l[3] || (l[3] = (t) => y.value = !1)
          }, {
            default: s(() => [
              R(u(a.cancelLabel), 1)
            ]),
            _: 1
          }),
          d(Z, {
            size: "sm",
            variant: "primary",
            disabled: !g.value || !!v.value,
            "data-range-apply": "",
            onClick: oe
          }, {
            default: s(() => [
              R(u(a.applyLabel), 1)
            ]),
            _: 1
          }, 8, ["disabled"])
        ]),
        key: "0"
      } : void 0
    ]), 1032, ["open", "label", "text", "emphasis", "empty", "dialog-label", "close-label", "disabled"]));
  }
});
export {
  na as default
};
