const a = (e, l = {}) => e.replace(/\{(\w+)\}/g, (p, t) => l[t] ?? p);
export {
  a as fillTemplate
};
