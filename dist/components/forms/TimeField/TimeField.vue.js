import { defineComponent as x, useModel as h, computed as k, openBlock as i, createBlock as r, unref as d, normalizeClass as y, withCtx as u, createElementBlock as c, Fragment as m, renderList as V, createTextVNode as b, toDisplayString as f, mergeModels as B } from "vue";
import { Time as L } from "@internationalized/date";
import { TimeFieldRoot as g, TimeFieldInput as p } from "reka-ui";
import { parseClock as S } from "../calendar/dates.js";
const w = /* @__PURE__ */ x({
  __name: "TimeField",
  props: /* @__PURE__ */ B({
    label: {},
    hourLabel: { default: "Hour" },
    minuteLabel: { default: "Minute" },
    invalid: { type: Boolean },
    disabled: { type: Boolean }
  }, {
    modelValue: { default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(a) {
    const n = h(a, "modelValue"), s = k({
      get: () => {
        const e = S(n.value);
        return e ? new L(e.hour, e.minute) : void 0;
      },
      set: (e) => {
        n.value = e ? `${String(e.hour).padStart(2, "0")}:${String(e.minute).padStart(2, "0")}` : "";
      }
    }), v = (e, o, t) => e === "hour" ? o : e === "minute" ? t : void 0;
    return (e, o) => (i(), r(d(g), {
      modelValue: s.value,
      "onUpdate:modelValue": o[0] || (o[0] = (t) => s.value = t),
      "hour-cycle": 24,
      granularity: "minute",
      locale: "en-GB",
      disabled: a.disabled,
      "aria-label": a.label,
      class: y([
        "inline-flex h-10 items-center rounded-control border bg-surface px-2.5 text-body tabular-nums text-ink pointer-coarse:min-h-touch",
        "data-[disabled]:cursor-not-allowed data-[disabled]:bg-surface-muted data-[disabled]:text-ink-subtle",
        "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
        a.invalid ? "border-danger" : "border-line"
      ])
    }, {
      default: u(({ segments: t }) => [
        (i(!0), c(m, null, V(t, (l) => (i(), c(m, {
          key: l.part
        }, [
          l.part === "literal" ? (i(), r(d(p), {
            key: 0,
            part: l.part,
            class: "px-px text-ink-muted"
          }, {
            default: u(() => [
              b(f(l.value), 1)
            ]),
            _: 2
          }, 1032, ["part"])) : (i(), r(d(p), {
            key: 1,
            part: l.part,
            "aria-label": v(l.part, a.hourLabel, a.minuteLabel),
            "aria-invalid": a.invalid || void 0,
            class: "rounded-inner px-0.5 outline-none focus:bg-ink focus:text-primary-on data-[placeholder]:text-ink-subtle"
          }, {
            default: u(() => [
              b(f(l.value), 1)
            ]),
            _: 2
          }, 1032, ["part", "aria-label", "aria-invalid"]))
        ], 64))), 128))
      ]),
      _: 1
    }, 8, ["modelValue", "disabled", "aria-label", "class"]));
  }
});
export {
  w as default
};
