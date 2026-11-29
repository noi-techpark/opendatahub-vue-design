function l(o, r = 100, h = 75) {
  let e = 0;
  for (let t = 0; t < o.length; t++)
    e = o.charCodeAt(t) + ((e << 5) - e), e = e & e;
  return `hsl(${e % 360}, ${r}%, ${h}%)`;
}
export {
  l as kindColor
};
