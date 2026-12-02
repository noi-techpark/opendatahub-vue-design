function i(t) {
  const n = t.trim().split(/\s+/).filter(Boolean);
  return n.length === 0 ? "" : (n.length === 1 ? [n[0]] : [n[0], n[n.length - 1]]).map((r) => Array.from(r)[0]).join("");
}
export {
  i as initialsOf
};
