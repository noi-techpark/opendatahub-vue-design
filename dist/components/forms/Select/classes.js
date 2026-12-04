function o({ size: t, block: e, invalid: n }) {
  return [
    "relative items-center rounded-control border bg-surface text-ink pointer-coarse:min-h-touch",
    "has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-muted has-[:disabled]:text-ink-subtle",
    n ? "border-danger" : "border-line",
    "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
    t === "lg" ? "h-[46px] text-ui" : "h-10 text-body",
    e ? "flex w-full" : "inline-flex"
  ];
}
function s(t, e) {
  return t === "lg" ? e ? "pl-10" : "pl-4" : e ? "pl-9" : "pl-3";
}
function i(t, e) {
  return e ? "pr-16" : t === "lg" ? "pr-10" : "pr-9";
}
const r = "z-50 overflow-hidden rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]", l = "relative flex min-h-9 [@media(any-pointer:coarse)]:min-h-touch cursor-pointer select-none items-center gap-2 rounded-inner px-3 text-body text-ink outline-none data-[highlighted]:bg-surface-muted data-[state=checked]:font-bold data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-disabled", a = "min-w-0 truncate text-body-sm font-normal text-ink-muted [[data-disabled]_&]:text-ink-disabled", d = "ml-auto flex text-accent";
export {
  o as controlClasses,
  a as descriptionClasses,
  d as indicatorClasses,
  l as itemClasses,
  r as listClasses,
  i as valueEnd,
  s as valueStart
};
