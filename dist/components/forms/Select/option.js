const o = "\0empty", m = (t) => t === "" ? o : t, c = (t) => t === o ? "" : t;
export {
  c as fromItem,
  m as toItem
};
