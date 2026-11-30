const r = [
  { minutes: 5 },
  { minutes: 10 },
  { minutes: 15 },
  { minutes: 30 },
  { minutes: 60 },
  { minutes: 120 },
  { minutes: 180 },
  { minutes: 360 },
  { minutes: 720 },
  { days: 1 },
  { days: 2 },
  { days: 7 },
  { days: 14 },
  { days: 30 }
], y = 64, f = (t) => (t.minutes ?? 0) * 6e4 + (t.days ?? 0) * 864e5, d = (t) => new Date(t).setHours(0, 0, 0, 0), l = (t) => {
  const o = new Date(t);
  return o.setDate(o.getDate() + 1), o.getTime();
}, k = (t) => d(t) === t, D = (t) => {
  const o = new Intl.DateTimeFormat(t, { day: "2-digit", month: "2-digit" }), c = new Intl.DateTimeFormat(t, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return { day: (e) => o.format(e), clock: (e) => c.format(e) };
}, h = (t, o, c) => {
  const e = Math.min(o, 15) * 6e4, s = [];
  for (let n = Math.ceil(t.from / e) * e; n <= t.to; n += e) {
    const i = new Date(n), a = i.getHours() * 60 + i.getMinutes(), m = k(n);
    if (!m && a % o !== 0) continue;
    const u = m ? c.day(n) : c.clock(n);
    s[s.length - 1]?.label !== u && s.push({ t: n, label: u, major: m });
  }
  return s;
}, M = (t, o, c) => {
  const e = [];
  let s = d(t.from);
  s < t.from && (s = l(s));
  for (let n = 0; s <= t.to; n++, s = l(s))
    n % o === 0 && e.push({ t: s, label: c.day(s), major: !0 });
  return e;
}, I = (t, o, c) => {
  const e = t.to - t.from;
  if (!(e > 0) || !(o > 0)) return [];
  const s = Math.max(2, Math.floor(o / y)), n = r.find((a) => e / f(a) <= s) ?? r[r.length - 1], i = D(c);
  return n.days != null ? M(t, n.days, i) : h(t, n.minutes, i);
};
export {
  I as timeTicks
};
