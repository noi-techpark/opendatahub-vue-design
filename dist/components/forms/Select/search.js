const c = (t) => t.normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").toLowerCase();
function f(t) {
  let e = "";
  const o = [];
  for (let n = 0; n < t.length; n++) {
    const l = c(t[n]);
    e += l;
    for (let r = 0; r < l.length; r++) o.push(n);
  }
  return { text: e, origin: o };
}
function i(t) {
  return f(t.trim()).text;
}
function s(t, e, o) {
  if (!o) return null;
  const n = t.text.indexOf(o);
  if (n < 0) return null;
  const l = t.origin[n];
  let r = t.origin[n + o.length - 1] + 1;
  for (; r < e.length && c(e[r]) === ""; ) r++;
  return [e.slice(0, l), e.slice(l, r), e.slice(r)];
}
export {
  f as fold,
  i as foldQuery,
  s as splitMatch
};
