import { ref as i, onBeforeUnmount as r } from "vue";
function s(o) {
  const e = i(!1);
  if (typeof window > "u" || typeof window.matchMedia != "function") return e;
  const n = window.matchMedia(o);
  e.value = n.matches;
  const t = (a) => {
    e.value = a.matches;
  };
  return n.addEventListener("change", t), r(() => n.removeEventListener("change", t)), e;
}
export {
  s as useMediaQuery
};
