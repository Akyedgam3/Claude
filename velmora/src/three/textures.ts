// خامات مرسومة برمجياً (Canvas) — علب VELMORA المحفورة بالذهب، الرخام، والخلفية
import * as THREE from "three";

const GOLD = (ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#9a7434"); g.addColorStop(.35, "#f1d79a"); g.addColorStop(.55, "#c9a45c"); g.addColorStop(.8, "#f6e2b0"); g.addColorStop(1, "#8f6f33");
  return g;
};
function tex(c: HTMLCanvasElement, repeat = false) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function canvas(w: number, h: number) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; }

/** نخلة مبسطة بخطوط ذهبية */
function palm(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, lean: number) {
  ctx.save(); ctx.lineCap = "round";
  ctx.lineWidth = h * .028; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * .6, y - h * .5, x + lean, y - h); ctx.stroke();
  for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(x + lean * (i / 10) * .9, y - h * (i / 10)); ctx.lineTo(x + lean * (i / 10) * .9 + h * .03, y - h * (i / 10) - h * .02); ctx.stroke(); }
  const tx = x + lean, ty = y - h;
  ctx.lineWidth = h * .012;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * .95 + (i / 8) * Math.PI * .9 + (i > 4 ? .2 : 0); const len = h * (.38 + (i % 3) * .06);
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * .55 + len * .25;
    const cx = tx + Math.cos(a) * len * .5, cy = ty + Math.sin(a) * len * .7 - len * .05;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    for (let k = 1; k < 12; k++) {
      const u = k / 12; const px = (1 - u) ** 2 * tx + 2 * (1 - u) * u * cx + u * u * ex, py = (1 - u) ** 2 * ty + 2 * (1 - u) * u * cy + u * u * ey;
      const l = len * .13 * (1 - u * .6);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + 1.2) * l * .4, py + l); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a - 1.2) * l * .4, py + l * .9); ctx.stroke();
    }
  }
  ctx.restore();
}
/** شجرة/سرخس بفروع */
function fern(ctx: CanvasRenderingContext2D, x: number, y: number, h: number) {
  ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = h * .014;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - h * .05, y - h * .4, x + h * .05, y - h * .7, x, y - h); ctx.stroke();
  for (let i = 1; i < 16; i++) {
    const py = y - h * (i / 16); const s = h * .2 * Math.sin((i / 16) * Math.PI) + h * .03; const dir = i % 2 ? 1 : -1;
    ctx.lineWidth = h * .008; ctx.beginPath(); ctx.moveTo(x, py); ctx.quadraticCurveTo(x + dir * s * .6, py - s * .3, x + dir * s, py - s * .1); ctx.stroke();
    for (let k = 1; k < 5; k++) { const u = k / 5; const lx = x + dir * s * u, ly = py - s * .25 * u; ctx.beginPath(); ctx.ellipse(lx, ly - h * .012, h * .012, h * .022, dir * .6, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
}
function monogram(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, ink: string | CanvasGradient) {
  ctx.save(); ctx.strokeStyle = ink; ctx.fillStyle = ink;
  ctx.lineWidth = r * .06; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = r * .025; ctx.beginPath(); ctx.arc(x, y, r * .84, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08, r * .07, r * .03, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.font = `500 ${r * 1.05}px Cinzel, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("V", x, y + r * .06);
  ctx.restore();
}

export function boxFront(theme: "green" | "cream", w = 1024, h = 820) {
  const [c, ctx] = canvas(w, h);
  const bg = theme === "green" ? ["#0f3a2e", "#0a2a21"] : ["#f4ecda", "#e8dcc2"];
  const g0 = ctx.createRadialGradient(w / 2, h * .45, 50, w / 2, h / 2, w * .8); g0.addColorStop(0, bg[0]); g0.addColorStop(1, bg[1]);
  ctx.fillStyle = g0; ctx.fillRect(0, 0, w, h);
  const gold = GOLD(ctx, 0, 0, w, h); ctx.strokeStyle = gold; ctx.fillStyle = gold;
  // إطار مزدوج
  ctx.lineWidth = 6; ctx.strokeRect(28, 28, w - 56, h - 56); ctx.lineWidth = 2; ctx.strokeRect(44, 44, w - 88, h - 88);
  // قوس النافذة
  const ax = w / 2, aw = w * .2, top = h * .17, bot = h * .62;
  ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(ax - aw, bot); ctx.lineTo(ax - aw, top + h * .12);
  ctx.bezierCurveTo(ax - aw, top + h * .04, ax - aw * .55, top + h * .05, ax - aw * .45, top + h * .02);
  ctx.bezierCurveTo(ax - aw * .3, top - h * .01, ax - aw * .12, top + h * .01, ax, top - h * .04);
  ctx.bezierCurveTo(ax + aw * .12, top + h * .01, ax + aw * .3, top - h * .01, ax + aw * .45, top + h * .02);
  ctx.bezierCurveTo(ax + aw * .55, top + h * .05, ax + aw, top + h * .04, ax + aw, top + h * .12);
  ctx.lineTo(ax + aw, bot); ctx.stroke();
  monogram(ctx, ax, top + h * .14, h * .055, gold);
  ctx.font = `500 ${h * .075}px Cinzel, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  // تباعد الأحرف يدوياً
  const word = "VELMORA"; const sp = h * .068; const start = ax - (sp * (word.length - 1)) / 2;
  [...word].forEach((ch, i) => ctx.fillText(ch, start + i * sp, top + h * .3));
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ax - aw * .7, top + h * .36); ctx.lineTo(ax + aw * .7, top + h * .36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, top + h * .345); ctx.lineTo(ax + 8, top + h * .36); ctx.lineTo(ax, top + h * .375); ctx.lineTo(ax - 8, top + h * .36); ctx.closePath(); ctx.fill();
  ctx.font = `italic ${h * .026}px "Cormorant Garamond", serif`; ctx.fillText("Elegance is our signature in every bottle", ax, top + h * .405);
  // جبال وشمس وماء
  const hy = h * .78; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(w * .14, hy); ctx.lineTo(w * .3, h * .6); ctx.lineTo(w * .38, h * .67); ctx.lineTo(w * .44, hy - 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * .86, hy); ctx.lineTo(w * .7, h * .6); ctx.lineTo(w * .62, h * .67); ctx.lineTo(w * .56, hy - 10); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(w * (.26 + i * .015), h * .64 + i * 12); ctx.lineTo(w * (.33 + i * .012), h * .7 + i * 10); ctx.stroke(); }
  ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ax, hy, h * .06, Math.PI, 0); ctx.stroke();
  for (let i = 0; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * h * .075, hy + Math.sin(a) * h * .075); ctx.lineTo(ax + Math.cos(a) * h * .14, hy + Math.sin(a) * h * .14); ctx.stroke(); }
  for (let i = 0; i < 7; i++) { ctx.lineWidth = 1.2; const yy = hy + 10 + i * 9; const ww = w * (.3 - i * .03); ctx.beginPath(); ctx.moveTo(ax - ww, yy); ctx.lineTo(ax + ww, yy); ctx.stroke(); }
  // نباتات
  palm(ctx, w * .8, h * .9, h * .62, w * .035);
  fern(ctx, w * .17, h * .9, h * .66);
  palm(ctx, w * .25, h * .92, h * .3, -w * .02);
  // زهور صغيرة في الزوايا
  for (const [fx, fy] of [[w * .12, h * .86], [w * .9, h * .84], [w * .32, h * .88], [w * .68, h * .9]]) {
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 12, fy + Math.sin(a) * 12, 9, 4, a, 0, Math.PI * 2); ctx.stroke(); }
  }
  return tex(c);
}

export function boxSide(theme: "green" | "cream", w = 512, h = 512) {
  const [c, ctx] = canvas(w, h);
  ctx.fillStyle = theme === "green" ? "#0c3127" : "#efe5cf"; ctx.fillRect(0, 0, w, h);
  const gold = GOLD(ctx, 0, 0, w, h); ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) { // كرمة زهرية
    const y = 60 + i * 64; ctx.beginPath(); ctx.moveTo(40, y); ctx.bezierCurveTo(w * .35, y - 30, w * .65, y + 30, w - 40, y); ctx.stroke();
    for (let k = 0; k < 5; k++) { const x = 70 + k * ((w - 140) / 4); ctx.beginPath(); ctx.ellipse(x, y + (k % 2 ? 10 : -10), 10, 5, k, 0, Math.PI * 2); ctx.stroke(); }
  }
  return tex(c);
}

export function marble(base = "#0c241f", w = 1024, h = 1024) {
  const [c, ctx] = canvas(w, h);
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  const r = (a: number, b: number) => a + Math.random() * (b - a);
  for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(${r(10, 40)},${r(40, 70)},${r(50, 70)},.18)`; ctx.beginPath(); ctx.ellipse(r(0, w), r(0, h), r(80, 260), r(40, 160), r(0, 3), 0, Math.PI * 2); ctx.fill(); }
  const veins = (n: number, col: string, width: [number, number]) => {
    for (let i = 0; i < n; i++) {
      ctx.strokeStyle = col; ctx.lineWidth = r(...width); ctx.beginPath();
      let x = r(-100, w), y = r(-100, h); ctx.moveTo(x, y);
      for (let k = 0; k < 9; k++) { const nx = x + r(40, 160), ny = y + r(-90, 120); ctx.quadraticCurveTo(x + r(-50, 50), y + r(-50, 50), nx, ny); x = nx; y = ny; }
      ctx.stroke();
    }
  };
  ctx.filter = "blur(2px)"; veins(14, "rgba(201,164,92,.35)", [2, 5]);
  ctx.filter = "none"; veins(22, "rgba(230,201,138,.55)", [.6, 1.6]); veins(10, "rgba(240,240,230,.25)", [.5, 1.2]);
  return tex(c, true);
}

/** خلفية القصر: أقواس داكنة وتوهج ذهبي */
export function backdrop(w = 2048, h = 1024) {
  const [c, ctx] = canvas(w, h);
  const g = ctx.createRadialGradient(w / 2, h * .55, 40, w / 2, h * .55, w * .6); g.addColorStop(0, "#1b4a3d"); g.addColorStop(.45, "#0b2a24"); g.addColorStop(1, "#041412");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = -3; i <= 3; i++) {
    const cx = w / 2 + i * w * .17, aw = w * .065, top = h * .2 + Math.abs(i) * 18;
    ctx.fillStyle = i === 0 ? "rgba(4,20,18,.55)" : "rgba(4,20,18,.35)";
    ctx.beginPath(); ctx.moveTo(cx - aw, h); ctx.lineTo(cx - aw, top + aw); ctx.quadraticCurveTo(cx - aw, top, cx, top - aw * .5); ctx.quadraticCurveTo(cx + aw, top, cx + aw, top + aw); ctx.lineTo(cx + aw, h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(201,164,92,.18)"; ctx.lineWidth = 2; ctx.stroke();
    // فوانيس
    if (i !== 0) { const lx = cx + (i > 0 ? -aw * 1.4 : aw * 1.4), ly = h * .5; const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 70); lg.addColorStop(0, "rgba(255,200,120,.7)"); lg.addColorStop(1, "rgba(255,180,90,0)"); ctx.fillStyle = lg; ctx.fillRect(lx - 80, ly - 80, 160, 160); }
  }
  return tex(c);
}

/** نقطة ناعمة للجسيمات */
export function softDot(size = 64) {
  const [c, ctx] = canvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.4, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

export const fontsReady = () => Promise.race([
  Promise.all([document.fonts.load('500 60px "Cinzel"'), document.fonts.load('italic 30px "Cormorant Garamond"')]),
  new Promise(r => setTimeout(r, 2500)),
]);
