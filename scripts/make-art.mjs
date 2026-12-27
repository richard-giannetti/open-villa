// Draws every picture in the demo (villas, experiences, logo, icons) as flat illustrations, so the project ships no
// photos. Run: node scripts/make-art.mjs. Replace the files in apps/web/src/assets with your own photos, same names.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sharp = createRequire(join(root, "apps/web/package.json"))("sharp");
const web = join(root, "apps/web/src/assets");
const W = 1800, H = 1200;

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (a, b) => a + rnd() * (b - a);
const rect = (x, y, w, h, fill, r = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const circle = (x, y, r, fill, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = "") => `<polygon points="${pts}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;

const DAY = { top: "#8fcbd6", low: "#e3f3f1", sun: "#fff3c9", far: "#8bb7b5", mid: "#5f9a8d", near: "#3f7d6b", sea: "#2f8f9d", sea2: "#5fb4bb", wall: "#fbfaf5", shade: "#dfe7e3", roof: "#e0694a", glass: "#bfe3e6", ground: "#e9dfc9" };
const DUSK = { top: "#2a4670", low: "#f5a77b", sun: "#ffd89a", far: "#7b6d93", mid: "#4d5580", near: "#2c3b5e", sea: "#33507f", sea2: "#d98f7f", wall: "#e9d9d6", shade: "#b9a5b5", roof: "#a8483f", glass: "#ffd98a", ground: "#8c7489" };

const sky = (p, sx = 1350, sy = 260) => `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.top}"/><stop offset="1" stop-color="${p.low}"/></linearGradient></defs>${rect(0, 0, W, H, "url(#s)")}${circle(sx, sy, 150, p.sun, 'opacity=".35"')}${circle(sx, sy, 95, p.sun)}`;
function hills(y, amp, fill) {
  let d = `M0 ${H} L0 ${y}`;
  const n = 4, step = W / n;
  let py = y;
  for (let i = 1; i <= n; i++) { const ny = y + between(-amp, amp); d += ` C ${(i - 1) * step + step / 2} ${py - amp}, ${i * step - step / 2} ${ny + amp * .6}, ${i * step} ${ny}`; py = ny; }
  return path(`${d} L${W} ${H} Z`, fill);
}
function sea(y, p) {
  let s = rect(0, y, W, H - y, p.sea);
  for (let i = 0; i < 26; i++) s += rect(between(0, W - 200), between(y + 10, H), between(60, 240), 5, p.sea2, 3, 'opacity=".6"');
  return s;
}
const cypress = (x, y, h, fill) => path(`M${x} ${y} C ${x - h * .17} ${y - h * .3}, ${x - h * .08} ${y - h * .85}, ${x} ${y - h} C ${x + h * .08} ${y - h * .85}, ${x + h * .17} ${y - h * .3}, ${x} ${y} Z`, fill);
const tree = (x, y, r, fill) => rect(x - r * .09, y - r * .9, r * .18, r, "#7b5a43") + circle(x, y - r * 1.3, r * .7, fill) + circle(x - r * .5, y - r, r * .5, fill) + circle(x + r * .5, y - r, r * .5, fill);
function vines(y, p) {
  let s = "";
  for (let r = 0; r < 6; r++) { const yy = y + r * r * 9 + r * 24; for (let x = (r % 2) * 40; x < W; x += 74 + r * 12) s += circle(x, yy, 17 + r * 4, r % 2 ? p.near : p.mid); }
  return s;
}
function house(x, y, p, { w = 620, h = 270, floors = 1, flat = false } = {}) {
  const top = y - h * floors;
  let s = rect(x, top, w, h * floors, p.wall) + rect(x + w * .72, top, w * .28, h * floors, p.shade);
  s += flat ? rect(x - 14, top - 22, w + 28, 26, p.shade) : poly(`${x - 36},${top} ${x + w * .16},${top - 105} ${x + w * .86},${top - 105} ${x + w + 36},${top}`, p.roof);
  for (let f = 0; f < floors; f++) for (let i = 0; i < 3; i++) {
    const wx = x + w * (.09 + i * .22), wy = top + f * h + h * .26;
    s += path(`M${wx} ${wy + h * .5} V${wy + 38} a38 38 0 0 1 76 0 V${wy + h * .5} Z`, p.glass);
  }
  return s + rect(x + w * .8, y - h * .62, w * .11, h * .62, p.roof, 8);
}
const pool = (x, y, w, h, p) => rect(x - 26, y - 20, w + 52, h + 40, p.ground, 24) + rect(x, y, w, h, "#4fb6c4", 16) + rect(x + 40, y + h * .3, w * .3, 7, "#d6f2f2", 4) + rect(x + w * .5, y + h * .6, w * .35, 7, "#d6f2f2", 4);
const lounger = (x, y, c) => poly(`${x},${y} ${x + 130},${y} ${x + 130},${y + 16} ${x},${y + 16}`, c) + poly(`${x},${y} ${x - 60},${y - 58} ${x - 48},${y - 68} ${x + 16},${y}`, c) + rect(x + 10, y + 16, 9, 30, "#6b7b7c") + rect(x + 110, y + 16, 9, 30, "#6b7b7c");
const parasol = (x, y, c) => rect(x - 5, y - 250, 10, 250, "#7b5a43") + path(`M${x - 150} ${y - 230} Q ${x} ${y - 370} ${x + 150} ${y - 230} Z`, c);
const table = (x, y) => rect(x, y, 420, 22, "#a9744f", 6) + rect(x + 34, y + 22, 18, 150, "#8a5a3b") + rect(x + 366, y + 22, 18, 150, "#8a5a3b");
const glass = (x, y, c) => path(`M${x} ${y - 82} h44 q0 44 -22 46 q-22 -2 -22 -46 Z`, c) + rect(x + 20, y - 38, 4, 32, "#dfe7e3") + rect(x + 6, y - 6, 32, 6, "#dfe7e3", 3);
const plant = (x, y) => [-60, -30, 0, 30, 60].map((a) => `<ellipse cx="${x}" cy="${y - 190}" rx="22" ry="100" fill="#3f7d6b" transform="rotate(${a} ${x} ${y - 100})"/>`).join("") + poly(`${x - 56},${y - 100} ${x + 56},${y - 100} ${x + 40},${y} ${x - 40},${y}`, "#e0694a");
const boat = (x, y, c, k = 1) => path(`M${x} ${y} h${230 * k} l${-40 * k} ${56 * k} h${-150 * k} Z`, c) + poly(`${x + 105 * k},${y - 14 * k} ${x + 105 * k},${y - 220 * k} ${x + 215 * k},${y - 14 * k}`, "#fbfaf5") + rect(x + 98 * k, y - 230 * k, 7 * k, 232 * k, "#7b5a43");

const farm = (p) => sky(p) + hills(560, 90, p.far) + hills(700, 70, p.mid) + cypress(330, 860, 380, p.near) + cypress(430, 860, 300, p.near) + house(560, 860, p) + cypress(1300, 860, 340, p.near) + rect(0, 855, W, 400, p.ground) + pool(620, 940, 760, 150, p) + lounger(300, 960, "#e0694a") + lounger(1500, 1000, "#e0694a");
const harbour = (p) => sky(p, 380, 250) + hills(520, 60, p.far) + sea(640, p) + boat(220, 760, "#e0694a") + boat(560, 700, "#14606b", .6) + rect(0, 960, W, 240, p.ground) + house(1020, 960, p, { w: 520, h: 230, floors: 2, flat: true }) + rect(1560, 700, 200, 260, "#f0c9a0") + rect(860, 760, 140, 200, "#a8d0cf") + tree(760, 960, 110, p.near);
const room = (wall, floor, body) => rect(0, 0, W, H, wall) + rect(0, 860, W, 340, floor) + body;
const view = (x, y, w, h, p) => `<clipPath id="v"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#v)">${rect(x, y, w, h, p.top)}${circle(x + w * .75, y + h * .3, 60, p.sun)}${rect(x, y + h * .55, w, h * .5, p.sea)}${path(`M${x} ${y + h * .6} q ${w * .25} ${-h * .3} ${w * .5} 0 Z`, p.mid)}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="#fbfaf5" stroke-width="20"/>${rect(x + w / 2 - 6, y, 12, h, "#fbfaf5")}`;
const lamp = (x) => rect(x - 3, 0, 6, 220, "#44585c") + path(`M${x - 85} 300 Q ${x} 170 ${x + 85} 300 Z`, "#e8b04a");
const sofa = (x, c, d) => rect(x, 640, 720, 200, c, 40) + rect(x - 40, 720, 800, 170, d, 40) + rect(x + 90, 650, 150, 130, "#fbfaf5", 22) + rect(x + 480, 650, 150, 130, "#e8b04a", 22);
const bed = (c) => rect(560, 470, 700, 330, "#a9744f", 30) + rect(520, 700, 780, 250, "#fbfaf5", 34) + rect(520, 790, 780, 190, c, 30) + rect(610, 640, 250, 110, "#ffffff", 36) + rect(950, 640, 250, 110, "#ffffff", 36) + rect(370, 760, 110, 190, "#a9744f", 10) + rect(1340, 760, 110, 190, "#a9744f", 10) + circle(425, 700, 46, "#e8b04a") + circle(1395, 700, 46, "#e8b04a");
const kitchen = (c) => rect(160, 200, 700, 200, c, 12) + rect(160, 640, 1480, 40, "#fbfaf5") + rect(160, 680, 1480, 330, c, 10) + [0, 1, 2, 3].map((i) => rect(200 + i * 365, 720, 325, 250, "#ffffff", 10, 'opacity=".18"')).join("") + rect(990, 590, 160, 50, "#e0694a", 18) + circle(420, 600, 40, "#e8b04a") + circle(500, 604, 36, "#e0694a") + circle(460, 560, 34, "#e8b04a");
const bath = (c) => rect(0, 0, W, 620, c) + Array.from({ length: 12 }, (_, i) => rect(i * 150, 0, 4, 620, "#ffffff", 0, 'opacity=".3"')).join("") + path("M480 700 h840 q0 300 -180 300 h-480 q-180 0 -180 -300 Z", "#ffffff") + rect(450, 670, 900, 44, "#eef4f3", 22) + rect(1230, 470, 14, 200, "#8aa0a3") + rect(1150, 470, 94, 14, "#8aa0a3") + plant(1560, 980);
const person = (x, y, top, hair) => circle(x, y - 330, 58, "#e6b48f") + path(`M${x - 64} ${y - 330} a64 64 0 0 1 128 0 q-64 -40 -128 0 Z`, hair) + rect(x - 85, y - 262, 170, 270, top, 60);

const scenes = {
  "alba/hero": () => farm(DAY), "alba/dusk": () => farm(DUSK),
  "alba/vineyard": () => sky(DAY, 420, 240) + hills(480, 90, DAY.far) + hills(620, 60, DAY.mid) + house(1080, 690, DAY, { w: 420, h: 170 }) + rect(0, 688, W, 520, "#d9cfa6") + vines(740, DAY),
  "alba/pool": () => sky(DAY, 400, 230) + hills(560, 80, DAY.far) + hills(680, 50, DAY.mid) + rect(0, 760, W, 440, DAY.ground) + pool(260, 860, 1200, 240, DAY) + parasol(1580, 1000, "#e0694a") + lounger(1500, 1000, "#fbfaf5"),
  "alba/porch": () => sky(DAY) + hills(600, 80, DAY.mid) + rect(0, 860, W, 340, "#d8b48c") + rect(0, 0, W, 130, "#a9744f") + rect(160, 130, 50, 740, "#fbfaf5") + rect(1590, 130, 50, 740, "#fbfaf5") + table(680, 800) + glass(770, 800, "#c9485b") + glass(960, 800, "#c9485b") + plant(400, 1060),
  "alba/living": () => room("#f1ece0", "#c99c74", view(930, 180, 700, 440, DAY) + lamp(480) + sofa(180, "#14606b", "#1b7480") + plant(1500, 1010)),
  "alba/kitchen": () => room("#eef4f3", "#d8b48c", view(1040, 170, 520, 360, DAY) + kitchen("#3f7d6b")),
  "alba/suite": () => room("#e6efee", "#c99c74", bed("#14606b")), "alba/room": () => room("#f6e7d8", "#c99c74", view(110, 190, 300, 420, DAY) + bed("#e0694a")),
  "alba/bath": () => room("#fff", "#e6efee", bath("#a8d0cf")),
  "marea/hero": () => harbour(DAY), "marea/dusk": () => harbour(DUSK),
  "marea/roof": () => sky(DAY, 1300, 230) + sea(560, DAY) + boat(300, 640, "#e0694a", .7) + rect(0, 820, W, 380, "#e9dfc9") + rect(0, 760, W, 60, "#fbfaf5") + parasol(1240, 1040, "#14606b") + lounger(1000, 1040, "#e0694a") + lounger(1400, 1040, "#e0694a") + plant(220, 1090),
  "marea/living": () => room("#e6efee", "#d8c3a0", view(150, 170, 640, 420, DAY) + lamp(1240) + sofa(900, "#e0694a", "#ea7d60") + plant(300, 1010)),
  "marea/kitchen": () => room("#fbf1e4", "#d8c3a0", view(1040, 170, 520, 360, DAY) + kitchen("#14606b")),
  "marea/suite": () => room("#dcebee", "#d8c3a0", view(1400, 190, 300, 420, DAY) + bed("#e8b04a")), "marea/room": () => room("#f7f3e8", "#d8c3a0", bed("#5f9a8d")),
  "marea/bath": () => room("#fff", "#f1ece0", bath("#f0c9a0")),
  "experiences/chef": () => room("#14606b", "#a9744f", lamp(500) + lamp(1300) + `<ellipse cx="900" cy="960" rx="430" ry="150" fill="#fbfaf5"/><ellipse cx="900" cy="945" rx="310" ry="100" fill="#e6efee"/>` + circle(820, 915, 58, "#e0694a") + circle(940, 900, 64, "#e8b04a") + circle(1030, 940, 44, "#3f7d6b") + glass(1420, 960, "#c9485b")),
  "experiences/wellness": () => room("#e6efee", "#d8c3a0", view(520, 160, 760, 440, DUSK) + rect(420, 960, 960, 60, "#14606b", 30) + circle(900, 720, 60, "#e6b48f") + path("M780 950 Q 780 790 900 790 Q 1020 790 1020 950 Z", "#e0694a") + rect(660, 910, 480, 54, "#2c3b5e", 27) + plant(230, 1030)),
  "experiences/events": () => sky(DUSK, 900, 420) + hills(700, 60, DUSK.near) + rect(0, 900, W, 300, DUSK.ground) + Array.from({ length: 15 }, (_, i) => circle(60 + i * 120, 210 + Math.sin((i / 14) * Math.PI) * 110, 17, "#ffd98a")).join("") + table(480, 860) + table(920, 860) + glass(600, 860, "#ffd98a") + glass(1060, 860, "#ffd98a"),
  "experiences/cove": () => sky(DAY, 1300, 220) + sea(520, DAY) + path(`M0 ${H} V430 q180 -60 330 90 q90 260 330 430 q260 160 540 250 Z`, "#c9a77f") + path(`M${W} ${H} V470 q-240 10 -300 260 q-20 230 -330 470 Z`, "#b48f69") + path(`M300 ${H} q400 -260 900 0 Z`, "#f1e2bd") + boat(900, 640, "#e0694a", .7),
  "experiences/village": () => sky(DAY, 350, 230) + hills(520, 100, DAY.far) + Array.from({ length: 22 }, (_, i) => { const r = Math.floor(i / 6), x = 180 + (i % 6) * 245 + (r % 2) * 90, y = 640 + r * 130; return rect(x, y - 130, 190, 150, i % 3 ? "#fbfaf5" : "#eef0e6") + poly(`${x - 12},${y - 130} ${x + 95},${y - 190} ${x + 202},${y - 130}`, i % 4 ? "#e0694a" : "#c95a3e") + rect(x + 30, y - 90, 34, 48, DAY.glass) + rect(x + 120, y - 70, 38, 90, "#14606b"); }).join("") + rect(0, 1050, W, 150, DAY.near),
  "experiences/castle": () => sky(DUSK, 480, 360) + hills(640, 120, DUSK.mid) + rect(640, 420, 620, 320, "#c98a6b") + rect(560, 330, 160, 430, "#b87659") + rect(1180, 280, 170, 480, "#b87659") + [560, 610, 660, 1180, 1240, 1300].map((x) => rect(x, x < 1000 ? 295 : 245, 34, 40, "#b87659")).join("") + path("M880 740 v-120 a60 60 0 0 1 120 0 v120 Z", "#ffd98a") + hills(820, 50, DUSK.near),
  "experiences/hike": () => sky(DAY, 1450, 210) + poly("0,760 420,250 820,760", DAY.far) + poly("420,250 330,365 420,400 500,352", "#fbfaf5") + poly("560,800 1080,330 1640,800", "#6fa39c") + hills(780, 60, DAY.mid) + path(`M820 ${H} q-120 -160 60 -230 q190 -80 60 -190 l28 0 q190 110 -10 210 q-140 70 20 210 Z`, "#e9dfc9") + cypress(300, 1060, 280, DAY.near) + tree(1500, 1080, 150, DAY.near),
  "experiences/boat": () => sky(DUSK, 1200, 480) + hills(600, 60, DUSK.mid) + sea(660, DUSK) + boat(640, 860, "#e0694a", 1.6),
  "experiences/market": () => sky(DAY, 1500, 170) + rect(0, 300, W, 600, "#f7e3c8") + rect(0, 880, W, 320, "#d8c3a0") + [0, 1, 2].map((i) => { const x = 120 + i * 560, c = ["#e0694a", "#14606b", "#e8b04a"][i]; return rect(x + 14, 480, 14, 520, "#7b5a43") + rect(x + 432, 480, 14, 520, "#7b5a43") + [0, 1, 2, 3, 4, 5].map((k) => path(`M${x + k * 77} 420 h77 v90 a38 38 0 0 1 -77 0 Z`, k % 2 ? "#fbfaf5" : c)).join("") + rect(x + 10, 830, 440, 170, "#a9744f", 8) + Array.from({ length: 9 }, (_, k) => circle(x + 46 + k * 46, 810 - (k % 2) * 26, 30, ["#e0694a", "#e8b04a", "#3f7d6b"][(k + i) % 3])).join(""); }).join(""),
  "hosts": () => sky(DAY, 300, 200) + hills(640, 60, DAY.mid) + house(420, 960, DAY, { w: 960, h: 420 }) + rect(0, 955, W, 245, DAY.ground) + person(760, 1130, "#e0694a", "#3b2a22") + person(1000, 1130, "#14606b", "#6b5b52") + plant(1500, 1130),
};

const jpg = async (svg, file, w = W) => { mkdirSync(dirname(file), { recursive: true }); await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`)).resize(w).jpeg({ quality: 82, mozjpeg: true }).toFile(file); };
let n = 7;
for (const [name, draw] of Object.entries(scenes)) { seed = n += 13; await jpg(draw(), join(web, `${name}.jpg`)); }
seed = 7; await jpg(farm(DUSK), join(root, "apps/pms/public/login.jpg"), 1600);

// The mark: a house under a half sun, over water.
const mark = `<circle cx="64" cy="58" r="30" fill="#e0694a"/><path d="M26 78 L64 44 L102 78 V92 H26 Z" fill="#14606b"/><path d="M56 92 V80 a8 8 0 0 1 16 0 V92 Z" fill="#fff"/><path d="M18 104 q11.5 -10 23 0 t23 0 t23 0 t23 0" fill="none" stroke="#14606b" stroke-width="7" stroke-linecap="round"/>`;
const png = (body, size, file) => { mkdirSync(dirname(file), { recursive: true }); return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="${size}" height="${size}">${body}</svg>`)).png().toFile(file); };
const tile = `<rect width="128" height="128" rx="28" fill="#eef4f3"/>${mark}`;
await png(mark, 512, join(web, "brand/mark.png"));
await png(tile, 192, join(web, "brand/avatar.png"));
await png(tile, 96, join(root, "apps/web/public/favicon.png"));
await png(mark, 256, join(root, "apps/pms/public/logo.png"));
await png(tile, 192, join(root, "apps/pms/public/icon.png"));
console.log(`${Object.keys(scenes).length} pictures, logo and icons`);
