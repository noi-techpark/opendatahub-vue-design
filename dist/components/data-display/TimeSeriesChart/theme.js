function n(o, e) {
  const t = o.getPropertyValue(`--color-${e}`).trim();
  return t ? `rgb(${t.split(/\s+/).join(", ")})` : "";
}
function l(o) {
  const e = getComputedStyle(o);
  return {
    ink: n(e, "ink"),
    inkMuted: n(e, "ink-muted"),
    inkSubtle: n(e, "ink-subtle"),
    line: n(e, "line"),
    surface: n(e, "surface"),
    fontFamily: e.fontFamily,
    palette: Array.from({ length: 8 }, (t, r) => n(e, `chart-${r + 1}`))
  };
}
function c(o, e) {
  const t = document.createElement("span");
  t.style.color = e, o.appendChild(t);
  const r = getComputedStyle(t).color;
  return t.remove(), r || e;
}
export {
  l as readTheme,
  c as resolveColour
};
