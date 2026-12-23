// Writes the HyperFrames composition (video/index.html) from the script, the clock and the captured app.
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { buildTimeline, captions, srt } from "./timeline.mjs";

const here = (path) => new URL(path, import.meta.url);
const timeline = buildTimeline();
const { by, events } = timeline;
const { shots, rects } = JSON.parse(
  await readFile(here("./video/shots.json"), "utf8"),
);
await mkdir(here("./video/assets/fonts/"), { recursive: true });
await cp(
  here("./node_modules/gsap/dist/gsap.min.js"),
  here("./video/assets/gsap.min.js"),
);
const ranges = {
  vietnamese:
    "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB",
  latin:
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2122,U+2212",
};
const faces = [];
for (const weight of [600, 700, 800])
  for (const subset of Object.keys(ranges)) {
    const file = `nunito-${subset}-${weight}-normal.woff2`;
    await cp(
      here(`./node_modules/@fontsource/nunito/files/${file}`),
      here(`./video/assets/fonts/${file}`),
    );
    faces.push(
      `@font-face{font-family:"FM Nunito";font-weight:${weight};src:url("assets/fonts/${file}") format("woff2");unicode-range:${ranges[subset]}}`,
    );
  }

const n = (value) => Math.round(value * 1000) / 1000;
const clip = (id, start, end, track, body, extra = "") =>
  `<div id="${id}" class="clip ${extra}" data-start="${n(start)}" data-duration="${n(end - start)}" data-track-index="${track}">${body}</div>`;
const words = (text) =>
  text
    .split(" ")
    .map((word) => `<span class="w">${word}</span>`)
    .join(" ");
const box = ({ x, y, w, h }) =>
  `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
const shot = (name, id = name, hidden = false) =>
  `<img id="s-${id}" class="shot${hidden ? " off" : ""}" src="assets/shots/${name}.png" alt="" style="${box(shots[name])}">`;
const mark = (id, r, pad = 6) =>
  `<i id="m-${id}" class="mark" style="${box({ x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 })}"></i>`;
const line = (id, r) =>
  `<i id="m-${id}" class="line" style="${box({ x: r.x, y: r.y + r.h - 1, w: r.w, h: 3.2 })}"></i>`;
const logo = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g class="coin"><circle cx="20.5" cy="7" r="4.5"/><path d="M20.5 5.5v3"/></g><path d="M8 12h16M10 12v3c-3 2-4 4.5-4 7.5C6 27 9 29 16 29s10-2 10-6.5c0-3-1-5.5-4-7.5v-3M12 20h8M12 24h5"/></svg>`;
const chips = [
  ["🏡", "Tiền nhà", "4.000.000"],
  ["🍜", "Ăn uống", "4.000.000"],
  ["☕", "Cà phê", "1.200.000"],
  ["🛍️", "Mua sắm", "3.500.000"],
];
const balance = [
  "28.500.000",
  "24.500.000",
  "20.500.000",
  "19.300.000",
  "15.800.000",
];
const row = rects.foodRow,
  rowStep = (rects.tableFunded.y + rects.tableFunded.h - row.y) / 5;
const app = ["jars", "spend", "overview", "fund", "goal", "report"];
const pages = {
  budgets:
    shot("jars-0") +
    shot("jars-done", "jars-done", true) +
    shot("jars-spent", "jars-spent", true) +
    [0, 1, 2, 3, 4]
      .map(
        (i) =>
          `<i id="row-${i}" class="row" style="${box({ x: row.x, y: row.y + i * rowStep, w: row.w, h: rowStep })}"></i>`,
      )
      .join("") +
    `<i id="press-fund" class="press" style="${box(rects.fundAll)}"></i><i id="press-open" class="press" style="${box(rects.spendButton)}"></i>` +
    line("foodLeft", rects.foodLeft) +
    `<i id="dim"></i><div id="dialog">${[0, 1, 2, 3, 4, 5].map((i) => shot(`spend-${i}`, `spend-${i}`, i > 0)).join("")}<i id="press-save" class="press" style="${box(rects.spendSave)}"></i>${mark("result", rects.spendResult, 0)}</div>`,
  overview:
    shot("overview") +
    line("monthLeft", rects.monthLeft) +
    mark("attention", rects.attentionLine, 7),
  funds: shot("funds") + mark("months", rects.fundMonths, 8),
  goals:
    shot("goals") +
    `<i class="menu-end"></i><i id="track" style="${box({ ...rects.goalBar, x: rects.goalBar.x - 0.6, y: rects.goalBar.y - 0.6, w: rects.goalBar.w + 1.2, h: rects.goalBar.h + 1.2 })}"><b id="fill"></b></i>`,
  reports:
    shot("reports") +
    [0, 1, 2].map((i) => line(`c${i}`, rects[`conclusion-${i}`])).join(""),
};

const data = { by, events, shots, rects, rowStep };
const html = `<!doctype html>
<html lang="vi" data-composition-variables='[{"id":"captions","type":"boolean","label":"Phụ đề gắn sẵn","default":true}]'>
<head><meta charset="utf-8"><title>Clip giới thiệu Financial Manager</title>
<script src="assets/gsap.min.js"></script>
<style>
${faces.join("\n")}
*{box-sizing:border-box;margin:0}
body{background:#faf9f6}
#root{position:relative;width:1920px;height:1080px;overflow:hidden;background:#faf9f6;color:#242420;font-family:"FM Nunito",sans-serif;font-weight:700}
.clip{position:absolute;inset:0}
.w{display:inline-block}
.off,.mark,.row,.press,#dim,#dialog{opacity:0}
/* hook */
#salary{position:absolute;left:0;right:0;top:300px;text-align:center}
#salary p{font-size:40px;color:#66645e}
#amounts{position:relative;height:210px;font-weight:800;font-size:168px;letter-spacing:-3px;font-variant-numeric:tabular-nums}
#amounts span{position:absolute;inset:0;opacity:0}
#ask{position:absolute;left:0;right:0;top:352px;text-align:center;font-size:132px;font-weight:800;letter-spacing:-2px;color:#a74425}
.chip{position:absolute;left:735px;top:420px;width:450px;white-space:nowrap;height:104px;border-radius:52px;background:#fff;border:2px solid #dfddd5;display:flex;align-items:center;gap:18px;padding:0 30px;font-size:34px;box-shadow:0 14px 34px #29272414;opacity:0}
#brand .chip{left:820px;width:280px;justify-content:center}
.chip em{font-style:normal;font-size:42px}.chip b{margin-left:auto;color:#a74425;font-weight:800;font-size:30px}
/* brand */
.tile{position:absolute;border-radius:23%;background:#292724;color:#f7f3eb;display:grid;place-items:center}
.tile svg{width:72%;height:72%;overflow:visible}
#tile{left:810px;top:290px;width:300px;height:300px}
#wordmark{position:absolute;left:0;right:0;top:610px;text-align:center;font-size:92px;font-weight:800;letter-spacing:-1px}
#tagline{position:absolute;left:0;right:0;top:738px;text-align:center;font-size:52px;color:#a74425}
/* product */
.title{inset:auto;left:120px;top:62px;width:1180px;height:96px;font-size:68px;font-weight:800;line-height:96px;letter-spacing:-1px}
#notes{position:absolute;right:120px;top:74px;width:620px;text-align:right;font-size:26px;line-height:36px;color:#66645e;font-weight:600}
#ledger-note{color:#66645e}
#window{position:absolute;left:120px;top:176px;width:1680px;height:744px;border-radius:30px;overflow:hidden;background:#f6f2ea;border:2px solid #dfddd5;box-shadow:0 30px 70px #29272421}
.page{position:absolute;inset:0;overflow:hidden;background:#f6f2ea}
.plane{position:absolute;left:0;top:0;width:1280px;transform-origin:0 0}
.shot,.mark,.line,.row,.press,#dim,#track{position:absolute;display:block}
/* The menu footer would be cut in half by the frame. */
.menu-end{position:absolute;left:0;top:795px;width:230px;height:38px;background:#fffcf6}
.mark{border:3px solid #a74425;border-radius:14px}
.line{background:#a74425;border-radius:2px;transform-origin:0 50%}
.row{background:#7fa37c}
.press{background:#1c2a1c;border-radius:10px}
#dim{left:0;top:0;width:1280px;height:1700px;background:#292724}
#dialog{position:absolute;left:0;top:0;width:1280px;height:1700px;transform-origin:640px 979px}
#dialog .shot{border-radius:20px}
#track{background:#e7eddf;border-radius:4px;overflow:hidden}
#fill{position:absolute;inset:0;width:40%;background:#506b50;transform-origin:0 50%}
.toast{position:absolute;right:34px;top:30px;width:672px;opacity:0}
.toast img{width:100%;display:block;border-radius:26px}
#cursor{position:absolute;left:0;top:0;width:66px;height:66px;filter:drop-shadow(0 5px 8px #0005)}
/* close */
#tile2{left:870px;top:150px;width:180px;height:180px}
#slogan{position:absolute;left:0;right:0;top:368px;text-align:center;font-size:104px;line-height:1.18;font-weight:800;letter-spacing:-2px}
#slogan span.a{color:#a74425}
#cta{position:absolute;left:610px;top:668px;width:700px;height:104px;border-radius:52px;background:#a74425;color:#fff;font-size:42px;font-weight:800;display:grid;place-items:center}
#modules{position:absolute;left:0;right:0;top:812px;text-align:center;font-size:30px;color:#66645e;font-weight:600}
#voice-note{position:absolute;right:120px;top:74px;font-size:26px;line-height:36px;color:#66645e;font-weight:600}
/* captions */
.caption{inset:auto;left:200px;width:1520px;top:952px;height:64px;text-align:center;font-size:40px;line-height:64px;font-weight:700;color:#242420}
</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${timeline.duration}" data-width="1920" data-height="1080">
${clip(
  "hook",
  0,
  by.hook.end,
  1,
  `<div id="salary"><p>Thu nhập tháng này</p><div id="amounts">${balance.map((v, i) => `<span id="amount-${i}">${v} ₫</span>`).join("")}</div></div>
<div id="ask" data-layout-allow-overlap>${words(by.hook.title)}</div>
${chips.map(([emoji, name, value], i) => `<div class="chip" id="chip-${i}" data-layout-allow-overlap><em>${emoji}</em>${name}<b>−${value}</b></div>`).join("")}`,
)}
${clip("brand", by.brand.start, by.brand.end, 1, `<div id="tile" class="tile">${logo}</div>${chips.map(([emoji, name], i) => `<div class="chip" id="into-${i}" data-layout-allow-overlap><em>${emoji}</em>${name}</div>`).join("")}<div id="wordmark">Financial Manager</div><div id="tagline">${words(by.brand.title)}</div>`)}
${app.map((id) => clip(`title-${id}`, by[id].start, by[id].end, 2, words(by[id].title), "title")).join("\n")}
${clip(
  "product",
  by.jars.start,
  by.close.start + 0.55,
  1,
  `<div id="notes">Số liệu minh họa<div id="ledger-note">Ứng dụng ghi chép, không chuyển tiền thật</div></div>
<div id="window" data-layout-allow-overflow>
${Object.entries(pages)
  .map(
    ([id, body]) =>
      `<div class="page" id="page-${id}"><div class="plane" id="plane-${id}">${body}</div></div>`,
  )
  .join("\n")}
<div class="toast" id="toast-funded"><img src="assets/shots/toast-funded.png" alt=""></div>
<div class="toast" id="toast-spent"><img src="assets/shots/toast-spent.png" alt=""></div>
<svg id="cursor" viewBox="0 0 24 24"><path d="M4 2l15.5 12.2-6.7.8 4 7-3.1 1.7-3.9-7L5 21.3z" fill="#242420" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
</div>`,
)}
${clip("close", by.close.start, timeline.duration, 2, `<div id="tile2" class="tile">${logo}</div><div id="slogan"><div>${words("Làm chủ tiền bạc.")}</div><div>${words("Sống trọn điều bạn muốn.")}</div></div><div id="cta">Đăng ký và bắt đầu hôm nay</div><div id="modules">Thu nhập · Hũ chi tiêu · Tiết kiệm · Đầu tư · Quỹ an toàn · Mục tiêu · Báo cáo</div>${timeline.hasVoice ? '<div id="voice-note">Giọng đọc được tạo bằng AI</div>' : ""}`)}
<div id="captions" data-track-kind="captions">
${captions(timeline)
  .map(({ text, start, end }, i) =>
    clip(`caption-${i}`, start, end, 5, text, "caption"),
  )
  .join("\n")}
</div>
</div>
<script>
${await readFile(here("./film.js"), "utf8").then((code) => code.replace("__DATA__", () => JSON.stringify(data)))}
</script>
</body></html>
`;
await writeFile(here("./video/index.html"), html);
await writeFile(here("./video/financial-manager-vi.srt"), srt(timeline));
console.log(
  `Đã dựng ${timeline.duration} giây, mốc giờ ${timeline.hasVoice ? "theo giọng thật" : "ƯỚC LƯỢNG (chưa có giọng)"}.`,
);
