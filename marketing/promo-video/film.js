// Runs inside the composition. Everything on screen is a function of timeline time.
const { by, events, shots, rects, rowStep } = __DATA__;
const tl = gsap.timeline({ paused: true });
const VIEW = { w: 1676, h: 740 };
const show = (target, at) => tl.set(target, { opacity: 1 }, at);
const hide = (target, at) => tl.set(target, { opacity: 0 }, at);

/** Puts a page point in the middle of the window, without showing past the page. */
function camera(page, cx, cy, s) {
  const { w, h } = page;
  const x = Math.min(0, Math.max(VIEW.w - w * s, VIEW.w / 2 - cx * s));
  const y = Math.min(0, Math.max(VIEW.h - h * s, VIEW.h / 2 - cy * s));
  return { x, y, scale: s };
}
const point = (cam, r, fx = 0.5, fy = 0.6) => ({
  x: cam.x + (r.x + r.w * fx) * cam.scale,
  y: cam.y + (r.y + r.h * fy) * cam.scale,
});
const pages = {
  budgets: shots["jars-0"],
  overview: shots.overview,
  funds: shots.funds,
  goals: shots.goals,
  reports: shots.reports,
};
const start = (id, cam) => tl.set("#plane-" + id, cam, 0);
const move = (id, cam, at, duration = 0.9, ease = "power2.inOut") =>
  tl.to("#plane-" + id, { ...cam, duration, ease }, at);
const blurIn = (selector, at, step = 0.07) =>
  tl.fromTo(
    selector,
    { opacity: 0, filter: "blur(8px)" },
    {
      opacity: 1,
      filter: "blur(0px)",
      duration: 0.24,
      stagger: step,
      ease: "power2.out",
    },
    at,
  );
const pressed = (id, at) => {
  tl.set("#press-" + id, { opacity: 0.28 }, at);
  tl.to("#press-" + id, { opacity: 0, duration: 0.07 }, at + 0.05);
};
const outline = (id, at) =>
  tl.fromTo(
    "#m-" + id,
    { opacity: 0, scale: 1.06 },
    { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out" },
    at,
  );
const underline = (id, at) =>
  tl.fromTo(
    "#m-" + id,
    { scaleX: 0 },
    { scaleX: 1, duration: 0.4, ease: "power3.out" },
    at,
  );
const cursorTo = (p, at, duration = 0.7) =>
  tl.to("#cursor", { x: p.x, y: p.y, duration, ease: "power2.inOut" }, at);
const cursorClick = (at) => {
  tl.to(
    "#cursor",
    { scale: 0.82, duration: 0.07, ease: "power2.in" },
    at - 0.07,
  );
  tl.to("#cursor", { scale: 1, duration: 0.22, ease: "power2.out" }, at);
};

if (window.__hyperframes?.getVariables?.().captions === false)
  document.querySelector("#captions").style.display = "none";

// 1. The salary arrives, then leaves in pieces.
tl.fromTo("#salary p", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.1);
tl.fromTo(
  "#amounts",
  { scale: 0.9 },
  { scale: 1, duration: 0.6, ease: "expo.out" },
  events.number,
);
show("#amount-0", events.number);
const drift = [
  [-560, 210, -9],
  [470, 235, 8],
  [-430, -230, 7],
  [560, -215, -7],
];
events.leave.forEach((at, i) => {
  hide("#amount-" + i, at);
  show("#amount-" + (i + 1), at);
  const [x, y, r] = drift[i];
  tl.fromTo(
    "#chip-" + i,
    { x: 0, y: 0, rotation: 0, scale: 0.5, opacity: 0 },
    {
      x,
      y,
      rotation: r,
      scale: 1,
      opacity: 1,
      duration: 0.55,
      ease: "expo.out",
    },
    at,
  );
  tl.to(
    "#chip-" + i,
    {
      x: x * 2.5,
      y: y * 1.5,
      opacity: 0,
      filter: "blur(6px)",
      duration: 0.75,
      ease: "power2.in",
    },
    events.question - 0.55 + i * 0.05,
  );
});
tl.to(
  "#salary",
  { opacity: 0, filter: "blur(14px)", duration: 0.3, ease: "power2.in" },
  events.question - 0.32,
);
blurIn("#ask .w", events.question, 0.1);
tl.to(
  "#ask",
  { opacity: 0, filter: "blur(10px)", duration: 0.25, ease: "power2.in" },
  by.hook.end - 0.27,
);

// 2. The pieces fall into the jar, which becomes the mark.
const b = by.brand.start;
tl.fromTo(
  "#tile",
  { scale: 0.2, opacity: 0 },
  { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.4)" },
  b,
);
tl.fromTo(
  "#tile .coin",
  { y: -26, opacity: 0 },
  { y: 0, opacity: 1, duration: 0.38, ease: "bounce.out" },
  events.coin,
);
const from = [
  [-820, -330],
  [-420, -480],
  [420, -480],
  [820, -330],
];
events.into.forEach((at, i) => {
  tl.fromTo(
    "#into-" + i,
    { x: from[i][0], y: from[i][1], scale: 1, opacity: 0 },
    {
      x: from[i][0] * 0.45,
      opacity: 1,
      y: from[i][1] * 0.75,
      duration: 0.18,
      ease: "none",
    },
    at - 0.1,
  );
  tl.to(
    "#into-" + i,
    { x: 0, y: -20, scale: 0.12, duration: 0.36, ease: "power2.in" },
    at + 0.08,
  );
  tl.to("#into-" + i, { opacity: 0, duration: 0.12 }, at + 0.32);
});
tl.to(
  "#tile",
  {
    scaleY: 0.94,
    scaleX: 1.04,
    duration: 0.09,
    yoyo: true,
    repeat: 1,
    ease: "power1.inOut",
  },
  events.coin + 0.12,
);
tl.fromTo(
  "#wordmark",
  { opacity: 0, clipPath: "inset(0 100% 0 0)" },
  {
    opacity: 1,
    clipPath: "inset(0 0% 0 0)",
    duration: 0.55,
    ease: "power3.out",
  },
  events.wordmark,
);
blurIn("#tagline .w", events.tagline, 0.09);
tl.to(
  ["#tile", "#wordmark", "#tagline"],
  { y: -70, opacity: 0, duration: 0.3, ease: "power3.in" },
  by.brand.end - 0.31,
);

// The product window stays while the pages inside it change.
for (const id of ["jars", "spend", "overview", "fund", "goal", "report"]) {
  blurIn("#title-" + id + " .w", by[id].start + 0.12);
  if (id !== "report")
    tl.to(
      "#title-" + id + " .w",
      { opacity: 0, filter: "blur(6px)", duration: 0.16, ease: "power2.in" },
      by[id].end - 0.18,
    );
}
tl.fromTo(
  "#window",
  { y: 900, opacity: 1 },
  { y: 0, opacity: 1, duration: 0.8, ease: "expo.out" },
  by.jars.start,
);
tl.fromTo(
  "#notes",
  { opacity: 0 },
  { opacity: 1, duration: 0.4 },
  by.jars.start + 0.5,
);
tl.to("#ledger-note", { opacity: 0, duration: 0.3 }, by.overview.start);
const turn = (out, into, at, axis) => {
  tl.fromTo(
    "#page-" + into,
    { [axis]: 104 * (axis === "yPercent" ? 1 : 1), opacity: 1 },
    { [axis]: 0, opacity: 1, duration: 0.6, ease: "power3.inOut" },
    at - 0.15,
  );
  tl.to(
    "#page-" + out,
    { [axis]: -30, duration: 0.6, ease: "power3.inOut" },
    at - 0.15,
  );
  hide("#page-" + out, at + 0.5);
};
turn("budgets", "overview", by.overview.start, "yPercent");
turn("overview", "funds", by.fund.start, "xPercent");
turn("funds", "goals", by.goal.start, "yPercent");
turn("goals", "reports", by.report.start, "xPercent");

// 3. One press funds every jar.
const wide = camera(pages.budgets, 640, 0, VIEW.w / 1280),
  list = camera(pages.budgets, 756, 1008, 1.66),
  down = camera(pages.budgets, 756, 1262, 1.66);
start("budgets", wide);
move("budgets", list, by.jars.start + 1.7, 1.5);
tl.set("#cursor", { x: 1500, y: 900, scale: 1, opacity: 1 }, 0);
cursorTo(point(list, rects.fundAll, 0.7), events.press - 1.3, 1);
cursorClick(events.press);
pressed("fund", events.press);
show("#s-jars-done", events.press + 0.12);
events.rows.forEach((at, i) => {
  tl.fromTo("#row-" + i, { opacity: 0 }, { opacity: 0.34, duration: 0.1 }, at);
  tl.to("#row-" + i, { opacity: 0, duration: 0.55 }, at + 0.1);
});
move("budgets", down, events.press + 0.45, 1.5, "power1.inOut");
cursorTo({ x: 1120, y: 560 }, events.press + 0.7, 1);
const toast = (id, at, until) => {
  tl.fromTo(
    id,
    { x: 90, opacity: 0 },
    { x: 0, opacity: 1, duration: 0.4, ease: "expo.out" },
    at,
  );
  tl.to(id, { opacity: 0, duration: 0.2 }, until);
};
toast("#toast-funded", events.rows[4] + 0.1, by.spend.start - 0.05);

// 4. "Vừa chi": press, type, read what is left, save.
const row = camera(pages.budgets, 756, 1080, 1.68),
  form = camera(pages.budgets, 640, 890, 1.72),
  foot = camera(pages.budgets, 640, 1080, 1.72);
move("budgets", row, by.spend.start + 0.05, 0.9);
cursorTo(point(row, rects.spendButton), events.open - 0.95, 0.8);
cursorClick(events.open);
pressed("open", events.open);
tl.to("#dim", { opacity: 0.5, duration: 0.25 }, events.open + 0.08);
tl.fromTo(
  "#dialog",
  { opacity: 0, scale: 0.94 },
  { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out" },
  events.open + 0.08,
);
move("budgets", form, events.open + 0.08, 0.6);
cursorTo({ x: 1330, y: 520 }, events.open + 0.2, 0.6);
events.keys.forEach((at, i) => show("#s-spend-" + (i + 1), at));
outline("result", events.result);
move("budgets", foot, events.save - 1, 0.6);
cursorTo(point(foot, rects.spendSave), events.save - 0.85, 0.7);
cursorClick(events.save);
pressed("save", events.save);
tl.to(
  "#dialog",
  { opacity: 0, scale: 0.96, duration: 0.18, ease: "power2.in" },
  events.save + 0.14,
);
tl.to("#dim", { opacity: 0, duration: 0.25 }, events.save + 0.14);
show("#s-jars-spent", events.save + 0.14);
move("budgets", camera(pages.budgets, 756, 1060, 1.7), events.save + 0.2, 0.9);
tl.set("#m-foodLeft", { scaleX: 0 }, 0);
underline("foodLeft", events.save + 1.05);
tl.to(
  "#cursor",
  { x: 1500, y: 860, opacity: 0, duration: 0.5, ease: "power2.in" },
  events.save + 0.3,
);
toast("#toast-spent", events.save + 0.35, by.overview.start - 0.3);

// 5. What is left this month, and the jar that is running low.
start("overview", camera(pages.overview, 756, 560, 1.66));
tl.set("#m-monthLeft", { scaleX: 0 }, 0);
underline("monthLeft", by.overview.phrases[1].start + 0.3);
move(
  "overview",
  camera(pages.overview, 650, 872, 2.1),
  events.attention - 0.75,
  0.9,
);
outline("attention", events.attention + 0.25);

// 6. How long the safety fund would last.
start("funds", camera(pages.funds, 756, 350, 1.66));
move("funds", camera(pages.funds, 1000, 345, 2.35), events.months - 0.85, 0.9);
outline("months", events.months);
move("funds", camera(pages.funds, 740, 1086, 1.72), events.plant - 0.45, 1.1);

// 7. The bar fills to where the goal really stands.
start("goals", camera(pages.goals, 560, 560, 1.45));
move("goals", camera(pages.goals, 520, 612, 1.78), by.goal.start + 0.9, 1.1);
tl.fromTo(
  "#fill",
  { scaleX: 0 },
  { scaleX: 1, duration: 1.5, ease: "power2.inOut" },
  events.goal,
);

// 8. One sentence, three numbers.
start("reports", camera(pages.reports, 640, 300, VIEW.w / 1280));
move(
  "reports",
  camera(pages.reports, 594, 424, 2.42),
  by.report.start + 0.9,
  1.2,
);
events.numbers.forEach((at, i) => {
  tl.set("#m-c" + i, { scaleX: 0 }, 0);
  underline("c" + i, at);
});

// 9. The window folds back into the mark.
const c = by.close.start;
tl.to(
  "#title-report .w",
  { opacity: 0, filter: "blur(6px)", duration: 0.16, ease: "power2.in" },
  c - 0.18,
);
tl.to("#notes", { opacity: 0, duration: 0.16 }, c - 0.18);
tl.to(
  "#window",
  { scale: 0.1, y: -308, borderRadius: 160, duration: 0.5, ease: "power3.in" },
  c - 0.02,
);
tl.to("#window", { opacity: 0, duration: 0.14 }, c + 0.38);
tl.fromTo(
  "#tile2",
  { scale: 0.6, opacity: 0 },
  { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)" },
  c + 0.2,
);
tl.fromTo(
  "#tile2 .coin",
  { y: -26, opacity: 0 },
  { y: 0, opacity: 1, duration: 0.4, ease: "bounce.out" },
  c + 0.42,
);
blurIn("#slogan .w", events.slogan + 0.1, 0.12);
tl.fromTo(
  "#modules",
  { opacity: 0 },
  { opacity: 1, duration: 0.5 },
  by.close.phrases[1].start,
);
tl.fromTo(
  "#cta",
  { scale: 0.8, opacity: 0 },
  { scale: 1, opacity: 1, duration: 0.5, ease: "expo.out" },
  events.cta - 0.1,
);

window.__timelines = window.__timelines || {};
window.__timelines.main = tl;
