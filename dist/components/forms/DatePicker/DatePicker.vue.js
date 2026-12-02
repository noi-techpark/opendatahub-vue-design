import { defineComponent as K, useModel as Q, ref as z, shallowRef as H, computed as f, watch as W, openBlock as i, createBlock as v, createSlots as X, withCtx as a, createElementVNode as M, createVNode as t, unref as e, normalizeClass as h, createElementBlock as b, Fragment as x, renderList as L, createTextVNode as T, toDisplayString as k, createCommentVNode as Y, mergeModels as O } from "vue";
import { ChevronLeft as _, ChevronRight as ee } from "@lucide/vue";
import { today as le, getLocalTimeZone as ae } from "@internationalized/date";
import { CalendarRoot as te, CalendarHeader as oe, CalendarPrev as de, CalendarHeading as ie, CalendarNext as ne, CalendarGrid as ue, CalendarGridHead as se, CalendarGridRow as G, CalendarHeadCell as re, CalendarGridBody as me, CalendarCell as ce, CalendarCellTrigger as fe } from "reka-ui";
import R from "../../actions/Button/Button.vue.js";
import ve from "../calendar/CalendarPopover.vue.js";
import { monthButton as U, weekdayCell as be, dayCell as ye } from "../calendar/classes.js";
import { resolvedLocale as pe, dayOf as V, formatter as Ce, atClock as he, startOfDay as P, clockOf as xe } from "../calendar/dates.js";
import Le from "../TimeField/TimeField.vue.js";
const ke = { class: "flex flex-col gap-3 p-3" }, ge = {
  key: 0,
  class: "flex items-center justify-between gap-3"
}, we = { class: "text-body-sm font-semibold" }, Me = /* @__PURE__ */ K({
  __name: "DatePicker",
  props: /* @__PURE__ */ O({
    label: { default: "Date" },
    placeholder: { default: "Choose a date" },
    withTime: { type: Boolean },
    min: {},
    max: {},
    isDateDisabled: {},
    locale: {},
    weekStartsOn: {},
    dialogLabel: { default: "Choose a date" },
    timeLabel: { default: "Time" },
    hourLabel: { default: "Hour" },
    minuteLabel: { default: "Minute" },
    applyLabel: { default: "Apply" },
    cancelLabel: { default: "Cancel" },
    closeLabel: { default: "Close" },
    previousLabel: { default: "Previous month" },
    nextLabel: { default: "Next month" },
    disabled: { type: Boolean }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ O(["apply", "cancel"], ["update:modelValue"]),
  setup(l, { emit: j }) {
    const o = l, B = j, n = Q(l, "modelValue"), m = z(!1), r = H(), y = z("00:00"), g = H();
    let w = !1;
    const S = f(() => pe(o.locale)), E = f(() => o.min ? V(o.min) : void 0), N = f(() => o.max ? V(o.max) : void 0), A = f(() => n.value ? Ce(S.value, o.withTime).format(n.value) : o.placeholder);
    function F(d) {
      return o.isDateDisabled?.(P(d)) ?? !1;
    }
    const c = f(() => r.value ? o.withTime ? he(r.value, y.value) : P(r.value) : void 0);
    W(m, (d) => {
      if (d) {
        w = !1, r.value = n.value ? V(n.value) : void 0, n.value && (y.value = xe(n.value)), g.value = r.value ?? N.value ?? le(ae());
        return;
      }
      w || B("cancel");
    });
    function $(d) {
      w = !0, n.value = d, B("apply", d), m.value = !1;
    }
    function Z(d) {
      d && (r.value = d), !o.withTime && c.value && $(c.value);
    }
    function q() {
      c.value && $(c.value);
    }
    return (d, u) => (i(), v(ve, {
      open: m.value,
      "onUpdate:open": u[3] || (u[3] = (s) => m.value = s),
      label: l.label,
      text: A.value,
      empty: !n.value,
      "dialog-label": l.dialogLabel,
      "close-label": l.closeLabel,
      disabled: l.disabled
    }, X({
      default: a(() => [
        M("div", ke, [
          t(e(te), {
            placeholder: g.value,
            "onUpdate:placeholder": u[0] || (u[0] = (s) => g.value = s),
            "model-value": r.value,
            locale: S.value,
            "calendar-label": l.dialogLabel,
            "min-value": E.value,
            "max-value": N.value,
            "is-date-disabled": F,
            "week-starts-on": l.weekStartsOn,
            "weekday-format": "short",
            "fixed-weeks": "",
            "initial-focus": "",
            "onUpdate:modelValue": Z
          }, {
            default: a(({ weekDays: s, grid: I }) => [
              t(e(oe), { class: "mb-2 flex items-center justify-between gap-2" }, {
                default: a(() => [
                  t(e(de), {
                    "aria-label": l.previousLabel,
                    class: h(e(U))
                  }, {
                    default: a(() => [
                      t(e(_), {
                        class: "size-4",
                        "aria-hidden": "true"
                      })
                    ]),
                    _: 1
                  }, 8, ["aria-label", "class"]),
                  t(e(ie), { class: "text-body font-bold" }),
                  t(e(ne), {
                    "aria-label": l.nextLabel,
                    class: h(e(U))
                  }, {
                    default: a(() => [
                      t(e(ee), {
                        class: "size-4",
                        "aria-hidden": "true"
                      })
                    ]),
                    _: 1
                  }, 8, ["aria-label", "class"])
                ]),
                _: 1
              }),
              (i(!0), b(x, null, L(I, (p) => (i(), v(e(ue), {
                key: p.value.toString(),
                class: "border-collapse select-none"
              }, {
                default: a(() => [
                  t(e(se), null, {
                    default: a(() => [
                      t(e(G), { class: "flex" }, {
                        default: a(() => [
                          (i(!0), b(x, null, L(s, (C) => (i(), v(e(re), {
                            key: C,
                            class: h(e(be))
                          }, {
                            default: a(() => [
                              T(k(C), 1)
                            ]),
                            _: 2
                          }, 1032, ["class"]))), 128))
                        ]),
                        _: 2
                      }, 1024)
                    ]),
                    _: 2
                  }, 1024),
                  t(e(me), null, {
                    default: a(() => [
                      (i(!0), b(x, null, L(p.rows, (C, J) => (i(), v(e(G), {
                        key: `${p.value.toString()}-${J}`,
                        class: "flex"
                      }, {
                        default: a(() => [
                          (i(!0), b(x, null, L(C, (D) => (i(), v(e(ce), {
                            key: D.toString(),
                            date: D,
                            class: "p-0"
                          }, {
                            default: a(() => [
                              t(e(fe), {
                                day: D,
                                month: p.value,
                                class: h(e(ye))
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
            ]),
            _: 1
          }, 8, ["placeholder", "model-value", "locale", "calendar-label", "min-value", "max-value", "week-starts-on"]),
          l.withTime ? (i(), b("div", ge, [
            M("span", we, k(l.timeLabel), 1),
            t(Le, {
              modelValue: y.value,
              "onUpdate:modelValue": u[1] || (u[1] = (s) => y.value = s),
              label: l.timeLabel,
              "hour-label": l.hourLabel,
              "minute-label": l.minuteLabel
            }, null, 8, ["modelValue", "label", "hour-label", "minute-label"])
          ])) : Y("", !0)
        ])
      ]),
      _: 2
    }, [
      l.withTime ? {
        name: "actions",
        fn: a(() => [
          t(R, {
            size: "sm",
            onClick: u[2] || (u[2] = (s) => m.value = !1)
          }, {
            default: a(() => [
              T(k(l.cancelLabel), 1)
            ]),
            _: 1
          }),
          t(R, {
            size: "sm",
            variant: "primary",
            disabled: !c.value,
            "data-date-apply": "",
            onClick: q
          }, {
            default: a(() => [
              T(k(l.applyLabel), 1)
            ]),
            _: 1
          }, 8, ["disabled"])
        ]),
        key: "0"
      } : void 0
    ]), 1032, ["open", "label", "text", "empty", "dialog-label", "close-label", "disabled"]));
  }
});
export {
  Me as default
};
