import { ref as s, onMounted as S, onBeforeUnmount as U, computed as y } from "vue";
import { useMediaQuery as Y } from "../../../../utils/useMediaQuery.js";
import { stepCursor as A } from "../model/cursor.js";
import { VALUE_TEXT_MAX_SERIES as D } from "./useChartReadout.js";
const I = 8, w = 12, H = (u, n, M) => {
  const { cursor: c, cursorX: r, cursorTime: d, legendEntries: X, fullReading: _ } = M, m = Y("(min-width: 768px)"), i = s(!1), v = s(!1), h = s(""), p = s(), f = () => {
    i.value = m.value;
  }, T = (e) => {
    e.key === "Escape" && (i.value = !1);
  };
  S(() => document.addEventListener("keydown", T)), U(() => document.removeEventListener("keydown", T));
  const l = (e) => {
    const o = e.currentTarget.getBoundingClientRect();
    p.value = e.clientY - o.top;
    const a = Math.min(1, Math.max(0, (e.clientX - o.left - n.ml.value) / n.plotW.value));
    c.value = u.range.from + a * (u.range.to - u.range.from);
  }, x = (e) => e.currentTarget.setPointerCapture?.(e.pointerId);
  let t, g = !1;
  const C = (e) => {
    if (e.pointerType === "touch") {
      i.value = !1, v.value = !0, t = {
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        dragging: !1
      };
      return;
    }
    g = !0, x(e), l(e);
  }, L = (e) => {
    if (e.pointerType !== "touch") {
      f(), (g || e.pointerType === "mouse") && l(e);
      return;
    }
    if (!(t == null || t.pointerId !== e.pointerId)) {
      if (!t.dragging) {
        const o = Math.abs(e.clientX - t.x), a = Math.abs(e.clientY - t.y);
        if (a >= I && a >= o) {
          t = void 0;
          return;
        }
        if (o < I) return;
        t.dragging = !0, x(e);
      }
      l(e);
    }
  }, O = (e) => {
    e.pointerType !== "touch" && f();
  }, E = () => {
    t = void 0, g = !1;
  }, b = (e) => {
    t?.pointerId === e.pointerId && !t.dragging && l(e), E();
  }, k = (e) => {
    const o = A(e.key, c.value, u.range);
    o !== null && (e.preventDefault(), p.value = void 0, c.value = o, h.value = d.value == null || X.value.length <= D ? "" : _(d.value));
  }, P = y(() => r.value != null && r.value > n.width.value / 2 ? "left" : "right"), R = y(() => {
    if (!i.value || r.value == null || d.value == null)
      return;
    const e = `${n.top.value}px`;
    return P.value === "right" ? { left: `${r.value + w}px`, top: e } : {
      right: `${n.width.value - r.value + w}px`,
      top: e
    };
  });
  return {
    hoverable: m,
    pointing: i,
    touched: v,
    liveReading: h,
    pointerY: p,
    tooltip: R,
    tooltipSide: P,
    showTooltip: f,
    onPointerDown: C,
    onPointerMove: L,
    onPointerUp: b,
    onPointerEnter: O,
    endGesture: E,
    onKeyDown: k
  };
};
export {
  H as useChartGestures
};
