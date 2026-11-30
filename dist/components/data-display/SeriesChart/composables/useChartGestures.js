import { ref as f, onMounted as R, onBeforeUnmount as S, computed as P } from "vue";
import { useMediaQuery as U } from "../../../../utils/useMediaQuery.js";
import { stepCursor as A } from "../model/cursor.js";
import { VALUE_TEXT_MAX_SERIES as D } from "./useChartReadout.js";
const y = 8, I = 12, F = (u, n, w) => {
  const { cursor: s, cursorX: r, cursorTime: c, legendEntries: M, fullReading: X } = w, g = U("(min-width: 768px)"), i = f(!1), m = f(!1), h = f(""), d = () => {
    i.value = g.value;
  }, v = (e) => {
    e.key === "Escape" && (i.value = !1);
  };
  R(() => document.addEventListener("keydown", v)), S(() => document.removeEventListener("keydown", v));
  const l = (e) => {
    const o = e.currentTarget.getBoundingClientRect(), a = Math.min(1, Math.max(0, (e.clientX - o.left - n.ml.value) / n.plotW.value));
    s.value = u.range.from + a * (u.range.to - u.range.from);
  }, T = (e) => e.currentTarget.setPointerCapture?.(e.pointerId);
  let t, p = !1;
  const _ = (e) => {
    if (e.pointerType === "touch") {
      i.value = !1, m.value = !0, t = {
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        dragging: !1
      };
      return;
    }
    p = !0, T(e), l(e);
  }, C = (e) => {
    if (e.pointerType !== "touch") {
      d(), (p || e.pointerType === "mouse") && l(e);
      return;
    }
    if (!(t == null || t.pointerId !== e.pointerId)) {
      if (!t.dragging) {
        const o = Math.abs(e.clientX - t.x), a = Math.abs(e.clientY - t.y);
        if (a >= y && a >= o) {
          t = void 0;
          return;
        }
        if (o < y) return;
        t.dragging = !0, T(e);
      }
      l(e);
    }
  }, L = (e) => {
    e.pointerType !== "touch" && d();
  }, x = () => {
    t = void 0, p = !1;
  }, O = (e) => {
    t?.pointerId === e.pointerId && !t.dragging && l(e), x();
  }, b = (e) => {
    const o = A(e.key, s.value, u.range);
    o !== null && (e.preventDefault(), s.value = o, h.value = c.value == null || M.value.length <= D ? "" : X(c.value));
  }, E = P(() => r.value != null && r.value > n.width.value / 2 ? "left" : "right"), k = P(() => {
    if (!i.value || r.value == null || c.value == null)
      return;
    const e = `${n.top.value}px`;
    return E.value === "right" ? { left: `${r.value + I}px`, top: e } : {
      right: `${n.width.value - r.value + I}px`,
      top: e
    };
  });
  return {
    hoverable: g,
    pointing: i,
    touched: m,
    liveReading: h,
    tooltip: k,
    tooltipSide: E,
    showTooltip: d,
    onPointerDown: _,
    onPointerMove: C,
    onPointerUp: O,
    onPointerEnter: L,
    endGesture: x,
    onKeyDown: b
  };
};
export {
  F as useChartGestures
};
