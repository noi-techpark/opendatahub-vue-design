import { focusRing as t } from "../../../utils/classes.js";
const e = [
  "relative flex size-9 items-center justify-center rounded-control text-body outline-none transition-colors pointer-coarse:size-11",
  "cursor-pointer select-none hover:bg-surface-muted",
  "data-[today]:ring-2 data-[today]:ring-inset data-[today]:ring-accent",
  // Days of the neighbouring months stay out of sight: with two months shown they would repeat days.
  "data-[outside-view]:invisible",
  "data-[disabled]:cursor-default data-[disabled]:bg-transparent data-[disabled]:text-ink-disabled data-[disabled]:hover:bg-transparent",
  "data-[unavailable]:text-ink-disabled data-[unavailable]:line-through",
  // Neighbouring cells paint over an outline drawn outside the cell, so the focused one is lifted.
  "focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
], n = [...e, "data-[selected]:bg-ink data-[selected]:font-bold data-[selected]:text-primary-on"], o = [
  ...e,
  "data-[highlighted]:rounded-none data-[highlighted]:bg-accent/15",
  "data-[highlighted-start]:rounded-l-control data-[highlighted-end]:rounded-r-control",
  "data-[selected]:rounded-none data-[selected]:bg-surface-muted",
  "data-[selection-start]:rounded-l-control data-[selection-end]:rounded-r-control",
  "data-[selection-start]:bg-ink data-[selection-end]:bg-ink data-[selection-start]:font-bold data-[selection-end]:font-bold",
  "data-[selection-start]:text-primary-on data-[selection-end]:text-primary-on"
], d = "flex size-9 items-center justify-center text-caption font-bold text-ink-muted pointer-coarse:size-11", i = [
  "inline-flex size-8 items-center justify-center rounded-control hover:bg-surface-muted disabled:pointer-events-none disabled:opacity-40 pointer-coarse:size-11",
  t
];
export {
  n as dayCell,
  i as monthButton,
  o as rangeDayCell,
  d as weekdayCell
};
