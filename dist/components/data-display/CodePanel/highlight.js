import h from "highlight.js/lib/core";
import l from "highlight.js/lib/languages/bash";
import m from "highlight.js/lib/languages/go";
import p from "highlight.js/lib/languages/java";
import g from "highlight.js/lib/languages/javascript";
import f from "highlight.js/lib/languages/json";
import c from "highlight.js/lib/languages/python";
import u from "highlight.js/lib/languages/xml";
const j = { bash: l, go: m, java: p, javascript: g, json: f, python: c, xml: u };
for (const [n, t] of Object.entries(j)) h.registerLanguage(n, t);
const v = ["bash", "go", "java", "javascript", "json", "python", "xml"], d = (n) => v.some((t) => t === n), x = /<(\/?)span\b[^>]*>|\n/g;
function q(n, t) {
  if (!d(t)) return;
  const s = h.highlight(n, { language: t, ignoreIllegals: !0 }).value, r = [], e = [];
  let i = "", a = 0;
  for (const o of s.matchAll(x))
    i += s.slice(a, o.index), a = o.index + o[0].length, o[0] === `
` ? (r.push(i + "</span>".repeat(e.length)), i = e.join("")) : o[1] ? (e.pop(), i += o[0]) : (e.push(o[0]), i += o[0]);
  return r.push(i + s.slice(a)), r;
}
export {
  v as highlightLanguages,
  q as highlightLines
};
