/**
 * Procedural, brand-coloured placeholder illustrations for products that don't
 * have real photos yet. Replace them by dropping photos into seed-images/ (see
 * seed-images/README.md) or by uploading in the admin portal.
 */
import type { SnackMotif } from "../../src/content/catalog";

const INK = "#1A1A1A";

function rng(seedText: string) {
  let seed = 0;
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rand = ReturnType<typeof rng>;

/** Points scattered inside the plate, avoiding heavy overlap. */
function scatter(rand: Rand, count: number, radius: number, minGap: number, cx = 600, cy = 650) {
  const pts: { x: number; y: number }[] = [];
  let guard = 0;
  while (pts.length < count && guard++ < 4000) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * radius;
    const p = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.82 };
    if (pts.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > minGap)) pts.push(p);
  }
  return pts.sort((a, b) => a.y - b.y);
}

function dots(rand: Rand, cx: number, cy: number, spread: number, n: number, colors: string[], size = 7) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * spread;
    out += `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="${(size * (0.5 + rand() * 0.6)).toFixed(1)}" fill="${colors[Math.floor(rand() * colors.length)]}"/>`;
  }
  return out;
}

function nacho(rand: Rand, x: number, y: number, s: number) {
  const rot = rand() * 360;
  const pts = [0, 1, 2]
    .map((i) => {
      const a = (-90 + i * 120) * (Math.PI / 180);
      return `${(Math.cos(a) * s).toFixed(1)},${(Math.sin(a) * s).toFixed(1)}`;
    })
    .join(" ");
  return `<g transform="translate(${x} ${y}) rotate(${rot.toFixed(0)})"><polygon points="${pts}" fill="#F5C04A" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>${dots(rand, 0, 0, s * 0.45, 7, ["#C2410C", "#9A3412", "#B45309"], 7)}</g>`;
}

function disc(rand: Rand, x: number, y: number, r: number, fill: string, inner = "") {
  return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="${r * 0.12}" rx="${r}" ry="${r * 0.86}" fill="#00000022"/><circle r="${r}" fill="${fill}" stroke="${INK}" stroke-width="8"/>${inner}</g>`;
}

function forkPricks(r: number) {
  let out = "";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    out += `<circle cx="${(Math.cos(a) * r * 0.5).toFixed(1)}" cy="${(Math.sin(a) * r * 0.5).toFixed(1)}" r="${(r * 0.06).toFixed(1)}" fill="#8A5A1F"/>`;
  }
  return out + `<circle r="${(r * 0.06).toFixed(1)}" fill="#8A5A1F"/>`;
}

function spiral(x: number, y: number, r: number, rot: number) {
  let d = "";
  const turns = 2.6;
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const a = t * turns * Math.PI * 2;
    const rr = r * (0.12 + 0.88 * t);
    d += `${i ? "L" : "M"}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${d}" fill="none" stroke="${INK}" stroke-width="${(r * 0.36).toFixed(0)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#C9812F" stroke-width="${(r * 0.26).toFixed(0)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#E7A954" stroke-width="${(r * 0.08).toFixed(0)}" stroke-linecap="round" stroke-dasharray="6 10"/></g>`;
}

function laddu(rand: Rand, x: number, y: number, r: number, base: string, speck: string[]) {
  return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="${r * 0.9}" rx="${r * 0.9}" ry="${r * 0.22}" fill="#00000026"/><circle r="${r}" fill="${base}" stroke="${INK}" stroke-width="8"/>${dots(rand, 0, 0, r * 0.82, 40, speck, r * 0.09)}<ellipse cx="${-r * 0.35}" cy="${-r * 0.4}" rx="${r * 0.22}" ry="${r * 0.12}" fill="#FFFFFF66"/></g>`;
}

function katori(x: number, y: number, s: number) {
  return `<g transform="translate(${x} ${y})"><path d="M${-s} ${-s * 0.2} L${s} ${-s * 0.2} L${s * 0.6} ${s * 0.7} Q0 ${s * 0.85} ${-s * 0.6} ${s * 0.7} Z" fill="#E3A548" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><ellipse cx="0" cy="${-s * 0.2}" rx="${s}" ry="${s * 0.28}" fill="#F7D08A" stroke="${INK}" stroke-width="8"/><ellipse cx="0" cy="${-s * 0.2}" rx="${s * 0.7}" ry="${s * 0.16}" fill="#B9772C"/></g>`;
}

function ghujiya(rand: Rand, x: number, y: number, s: number) {
  const rot = -30 + rand() * 60;
  let crimp = "";
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    crimp += `<circle cx="${(Math.cos(a) * s).toFixed(1)}" cy="${(Math.sin(a) * s * 0.75).toFixed(1)}" r="${(s * 0.1).toFixed(1)}" fill="#E7B45E" stroke="${INK}" stroke-width="5"/>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${rot.toFixed(0)})"><path d="M${-s} 0 A${s} ${s * 0.75} 0 0 1 ${s} 0 Z" fill="#F2C878" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>${crimp}<path d="M${-s * 0.5} ${-s * 0.25} Q0 ${-s * 0.55} ${s * 0.5} ${-s * 0.25}" fill="none" stroke="#FFFFFF88" stroke-width="10" stroke-linecap="round"/></g>`;
}

function milkCake(rand: Rand, x: number, y: number, s: number) {
  const rot = -12 + rand() * 24;
  return `<g transform="translate(${x} ${y}) rotate(${rot.toFixed(0)})"><rect x="${-s}" y="${-s * 0.8}" width="${s * 2}" height="${s * 1.6}" rx="${s * 0.18}" fill="#F3E2C2" stroke="${INK}" stroke-width="8"/><rect x="${-s * 0.7}" y="${-s * 0.5}" width="${s * 1.4}" height="${s}" rx="${s * 0.25}" fill="#C27C3A"/>${dots(rand, 0, 0, s * 0.55, 18, ["#8E4F1E", "#E0A867"], s * 0.08)}</g>`;
}

export function motifSvg(motif: SnackMotif, seed: string): string {
  const rand = rng(seed);
  let items = "";
  switch (motif) {
    case "nacho":
      for (const p of scatter(rand, 11, 300, 120)) items += nacho(rand, p.x, p.y, 95);
      break;
    case "salty-disc":
      for (const p of scatter(rand, 13, 300, 110)) items += disc(rand, p.x, p.y, 60, "#EBC47C", dots(rand, 0, 0, 38, 6, ["#9C6A2B"], 6));
      break;
    case "flakes":
    case "puri-mix": {
      const palette = motif === "flakes" ? ["#F5C04A", "#E9A23B", "#D9822B", "#7FB347", "#B5651D", "#F2D27A"] : ["#F5C04A", "#E9A23B", "#9BC53D", "#5BBFC0", "#D9822B"];
      for (let i = 0; i < 190; i++) {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * 330;
        const x = 600 + Math.cos(a) * r;
        const y = 650 + Math.sin(a) * r * 0.82;
        items += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(14 + rand() * 18).toFixed(0)}" ry="${(8 + rand() * 10).toFixed(0)}" transform="rotate(${(rand() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${palette[Math.floor(rand() * palette.length)]}" stroke="${INK}" stroke-width="3"/>`;
      }
      if (motif === "puri-mix") {
        for (const p of scatter(rand, 7, 260, 120)) items += `<g transform="translate(${p.x} ${p.y})"><circle r="44" fill="#E9B15A" stroke="${INK}" stroke-width="7"/><ellipse cx="-12" cy="-14" rx="14" ry="8" fill="#FFFFFF77"/></g>`;
      }
      break;
    }
    case "spiral":
      for (const p of scatter(rand, 6, 250, 210)) items += spiral(p.x, p.y, 105, Math.floor(rand() * 360));
      break;
    case "flatbread":
      for (const p of scatter(rand, 3, 140, 160)) items += disc(rand, p.x, p.y, 200, "#EFC273", dots(rand, 0, 0, 160, 26, ["#D59A45", "#F8DCA0"], 16));
      break;
    case "katori":
      for (const p of scatter(rand, 7, 270, 175)) items += katori(p.x, p.y, 95);
      break;
    case "layered-disc":
      for (const p of scatter(rand, 8, 280, 150)) {
        const rings = [0.8, 0.6, 0.4].map((k) => `<circle r="${(78 * k).toFixed(0)}" fill="none" stroke="#C99447" stroke-width="5"/>`).join("");
        items += disc(rand, p.x, p.y, 80, "#EDC77F", rings);
      }
      break;
    case "disc":
      for (const p of scatter(rand, 8, 280, 150)) items += disc(rand, p.x, p.y, 80, "#E9C27B", forkPricks(80));
      break;
    case "sweet-disc":
      for (const p of scatter(rand, 8, 280, 150)) items += disc(rand, p.x, p.y, 80, "#F0CB86", dots(rand, 0, 0, 60, 16, ["#FFFFFF", "#FFF3D6"], 6));
      break;
    case "pearl-disc":
      for (const p of scatter(rand, 8, 280, 150)) {
        let pearls = "";
        for (let i = 0; i < 14; i++) {
          const a = rand() * Math.PI * 2;
          const r = Math.sqrt(rand()) * 58;
          pearls += `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="9" fill="#FFF8EC" stroke="#B98A49" stroke-width="2"/>`;
        }
        items += disc(rand, p.x, p.y, 80, "#E7C07A", pearls);
      }
      break;
    case "ghujiya":
      for (const p of scatter(rand, 7, 260, 175)) items += ghujiya(rand, p.x, p.y, 110);
      break;
    case "nut-laddu":
      for (const p of scatter(rand, 7, 250, 175)) items += laddu(rand, p.x, p.y, 92, "#9A5B2E", ["#E8C88F", "#6B3A1A", "#C99A5B", "#7FA650"]);
      break;
    case "laddu":
      for (const p of scatter(rand, 7, 250, 175)) items += laddu(rand, p.x, p.y, 92, "#EFAE3D", ["#D98A21", "#F8CF6E", "#C9771A"]);
      break;
    case "cake":
      for (const p of scatter(rand, 6, 240, 190)) items += milkCake(rand, p.x, p.y, 105);
      break;
  }
  return items;
}

const BACKGROUNDS: Record<string, [string, string]> = {
  namkeen: ["#FDE9B8", "#F5C04A"],
  mathri: ["#D6F0F0", "#5BBFC0"],
  sweets: ["#FBE0EF", "#E05FA8"],
};

export function placeholderSvg(motif: SnackMotif, categorySlug: string, seed: string, size = 1200): string {
  const [light, strong] = BACKGROUNDS[categorySlug] ?? ["#FBE3CF", "#F5C04A"];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1200 1200">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#FFF7F0"/><stop offset="0.55" stop-color="${light}"/><stop offset="1" stop-color="${strong}"/></radialGradient>
    <pattern id="dots" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="3.2" fill="#1A1A1A" opacity="0.08"/></pattern>
  </defs>
  <rect width="1200" height="1200" fill="url(#bg)"/>
  <rect width="1200" height="1200" fill="url(#dots)"/>
  <ellipse cx="600" cy="700" rx="470" ry="390" fill="#1A1A1A" opacity="0.18"/>
  <ellipse cx="600" cy="660" rx="460" ry="380" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="12"/>
  <ellipse cx="600" cy="660" rx="400" ry="325" fill="none" stroke="${strong}" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round"/>
  ${motifSvg(motif, seed)}
  <g fill="#F5C04A" stroke="#1A1A1A" stroke-width="5">
    <path d="M170 170l16 36 36 16-36 16-16 36-16-36-36-16 36-16z"/>
    <path d="M1010 230l12 26 26 12-26 12-12 26-12-26-26-12 26-12z"/>
  </g>
</svg>`;
}
