// Draws the two Japan stand-in pictures (our own artwork, no licence needed).
// Replace them with real photos: change `src` in src/config/photos.ts.
// Run: node scripts/make-japan-art.mjs
import sharp from "sharp";

const W = 2000, H = 1400;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** A torii gate standing on (x, base), `w` wide. */
function torii(x, base, w, fill, dark) {
  const u = w / 100, h = 92 * u, top = base - h;
  const post = (px) => `<path d="M${px - 4.5 * u} ${base} L${px - 3.4 * u} ${top + 8 * u} h${6.8 * u} L${px + 4.5 * u} ${base}z" fill="${fill}"/><rect x="${px - 5.4 * u}" y="${base - 9 * u}" width="${10.8 * u}" height="${9 * u}" fill="${dark}"/>`;
  const l = x - 32 * u, r = x + 32 * u;
  return `${post(l)}${post(r)}
  <rect x="${x - 42 * u}" y="${top + 22 * u}" width="${84 * u}" height="${6.5 * u}" fill="${fill}"/>
  <rect x="${x - 4 * u}" y="${top + 8 * u}" width="${8 * u}" height="${16 * u}" fill="${fill}"/>
  <path d="M${x - 50 * u} ${top + 3 * u} Q${x} ${top + 12 * u} ${x + 50 * u} ${top + 3 * u} l${-2.5 * u} ${9 * u} Q${x} ${top + 18 * u} ${x - 47.5 * u} ${top + 12 * u}z" fill="${fill}"/>
  <path d="M${x - 54 * u} ${top - 5 * u} Q${x} ${top + 7 * u} ${x + 54 * u} ${top - 5 * u} l${-3 * u} ${9 * u} Q${x} ${top + 13 * u} ${x - 51 * u} ${top + 4 * u}z" fill="${dark}"/>`;
}

function ridge(y, amp, color, step = 100) {
  let d = `M0 ${H} L0 ${y}`;
  for (let x = 0; x < W; x += step) d += ` Q${x + step / 2} ${y - amp * (0.4 + rnd())} ${x + step} ${y - amp * 0.3 * rnd()}`;
  return `<path d="${d} L${W} ${H}z" fill="${color}"/>`;
}

function pagoda(x, base, s, fill) {
  let o = "", y = base, w = 120 * s;
  for (let i = 0; i < 5; i++) {
    const h = 42 * s;
    o += `<rect x="${x - w * 0.3}" y="${y - h}" width="${w * 0.6}" height="${h}" fill="${fill}"/>`;
    y -= h;
    o += `<path d="M${x - w * 0.72} ${y + 8 * s} Q${x - w * 0.4} ${y - 2 * s} ${x - w * 0.26} ${y - 20 * s} H${x + w * 0.26} Q${x + w * 0.4} ${y - 2 * s} ${x + w * 0.72} ${y + 8 * s}z" fill="${fill}"/>`;
    y -= 16 * s;
    w *= 0.87;
  }
  return `${o}<rect x="${x - 2.5 * s}" y="${y - 70 * s}" width="${5 * s}" height="${74 * s}" fill="${fill}"/>`;
}

function petals(n, yMax) {
  let o = "";
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = rnd() * yMax, s = 4 + rnd() * 9;
    o += `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${s * 0.55}" transform="rotate(${rnd() * 180} ${x} ${y})" fill="#ffd9d2" opacity="${0.35 + rnd() * 0.5}"/>`;
  }
  return o;
}

const mist = (y, o) => `<rect x="0" y="${y}" width="${W}" height="190" fill="url(#mist)" opacity="${o}"/>`;

const fuji = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b3a48"/><stop offset=".34" stop-color="#3d6b74"/><stop offset=".56" stop-color="#e08a6a"/><stop offset=".72" stop-color="#f6c98a"/></linearGradient>
<linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#31626f"/><stop offset="1" stop-color="#7d8f8c"/></linearGradient>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#ffe9cf"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<circle cx="1390" cy="560" r="185" fill="#f2604a"/>
<path d="M120 1010 Q560 860 790 520 Q830 468 880 480 L935 470 L990 486 Q1040 470 1075 525 Q1290 850 1760 1010z" fill="url(#mt)"/>
<path d="M700 650 Q760 570 790 520 Q830 468 880 480 L935 470 L990 486 Q1040 470 1075 525 Q1110 580 1150 640 L1100 618 L1070 680 L1020 610 L975 700 L930 620 L880 690 L840 615 L790 670 L765 615z" fill="#fff6ea"/>
${mist(860, 0.75)}${ridge(1010, 90, "#2b5d66")}${mist(960, 0.35)}
${pagoda(470, 1120, 1.75, "#123f4b")}${ridge(1120, 70, "#174a56")}
${ridge(1215, 50, "#0d3742")}${torii(1480, 1290, 520, "#d94a35", "#4a1717")}
${ridge(1325, 34, "#072832", 70)}${petals(70, 1200)}</svg>`;

// A path through a tunnel of red gates, far to near.
let gates = "";
const N = 15;
for (let i = 0; i < N; i++) {
  const t = i / (N - 1), k = Math.pow(t, 1.9);
  const w = 190 + k * 2050, x = 1080 - k * 90, base = 800 + k * 720;
  const mix = (a, b) => Math.round(a + (b - a) * t);
  gates += `<g>${torii(x, base, w, `rgb(${mix(244, 205)},${mix(158, 62)},${mix(112, 42)})`, `rgb(${mix(170, 42)},${mix(92, 18)},${mix(72, 20)})`)}</g>`;
}
let bamboo = "";
for (let i = 0; i < 46; i++) {
  const x = rnd() * W, w = 10 + rnd() * 24;
  if (Math.abs(x - 1080) < 150) continue;
  bamboo += `<rect x="${x}" y="0" width="${w}" height="${H}" fill="${["#1c5a56", "#174b4d", "#2b6f62", "#113f45"][i % 4]}" opacity="${0.5 + rnd() * 0.45}"/>`;
}
const path = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
<radialGradient id="glow" cx=".54" cy=".5" r=".6"><stop offset="0" stop-color="#ffe2ad"/><stop offset=".28" stop-color="#d9a66d"/><stop offset=".62" stop-color="#24606050"/><stop offset="1" stop-color="#072832"/></radialGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0bd83"/><stop offset="1" stop-color="#3a3430"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="#0b3a44"/>${bamboo}<rect width="${W}" height="${H}" fill="url(#glow)"/>
<path d="M0 ${H} V1010 Q700 850 1010 800 H1150 Q1400 850 ${W} 1010 V${H}z" fill="#0c343c"/>
<path d="M1030 800 H1130 L1720 ${H} H260z" fill="url(#floor)"/>${gates}${petals(26, 1300)}</svg>`;

for (const [name, svg] of [["japan-fuji", fuji], ["kyoto-gates", path]]) {
  const info = await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toFile(`public/images/art/${name}.jpg`);
  console.log(name, Math.round(info.size / 1024), "KB");
}
