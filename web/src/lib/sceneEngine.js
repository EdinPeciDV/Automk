/**
 * Canvas 2D atmosphere for the background scene (PART 6A).
 * "The car never grows, the world does": the car photo is a fixed-size DOM
 * layer; this engine paints everything around it on two canvases:
 *   back  (behind the car): haze/sky matched to the photo's edge colours,
 *         light rays from the ceiling, light-speed streaks, back smoke, dust
 *   front (in front, floor level only): floor smoke, gold sign glow flicker,
 *         occasional headlight glints, dust
 * All smoke is procedural (sprites generated at start); nothing is hotlinked.
 * Rendering is driven by the shared rAF loop (src/lib/raf.js).
 */

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Soft cloudy sprites: many faint radial blobs, faded to a round edge. */
export function createSmokeSprites(count = 3, size = 256) {
  const sprites = [];
  for (let s = 0; s < count; s++) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    for (let i = 0; i < 26; i++) {
      const r = rand(size * 0.12, size * 0.32);
      const a = rand(0, TAU);
      const d = rand(0, size * 0.22);
      const x = size / 2 + Math.cos(a) * d;
      const y = size / 2 + Math.sin(a) * d * 0.7;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      const alpha = rand(0.07, 0.2);
      grd.addColorStop(0, `rgba(235,232,228,${alpha})`);
      grd.addColorStop(0.55, `rgba(220,218,214,${alpha * 0.45})`);
      grd.addColorStop(1, 'rgba(210,208,205,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    g.globalCompositeOperation = 'destination-in';
    const mask = g.createRadialGradient(size / 2, size / 2, size * 0.1, size / 2, size / 2, size / 2);
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mask;
    g.fillRect(0, 0, size, size);
    sprites.push(c);
  }
  return sprites;
}

/** Average colour of the photo's four edges (falls back to warm dark greys). */
export function sampleEdgeColors(img) {
  const fallback = { top: [74, 70, 64], side: [58, 55, 50], bottom: [26, 25, 25] };
  try {
    const w = 48;
    const h = Math.max(8, Math.round((img.naturalHeight / img.naturalWidth) * w));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    const data = g.getImageData(0, 0, w, h).data;
    const avg = pts => {
      const sum = [0, 0, 0];
      for (const [x, y] of pts) {
        const i = (y * w + x) * 4;
        sum[0] += data[i]; sum[1] += data[i + 1]; sum[2] += data[i + 2];
      }
      return sum.map(v => Math.round(v / pts.length));
    };
    const top = [], side = [], bottom = [];
    for (let x = 0; x < w; x++) { top.push([x, 0], [x, 1]); bottom.push([x, h - 1], [x, h - 2]); }
    for (let y = 0; y < h; y++) { side.push([0, y], [1, y], [w - 1, y], [w - 2, y]); }
    return { top: avg(top), side: avg(side), bottom: avg(bottom) };
  } catch {
    return fallback;
  }
}

const shade = (rgb, f) => rgb.map(v => Math.round(clamp(v * f, 0, 255)));
const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

export class Atmosphere {
  /**
   * @param {{ back?: HTMLCanvasElement, front: HTMLCanvasElement, mode: 'wide'|'phone',
   *           getCarRect?: () => DOMRect|null, colors?: object, poi?: object, quality?: number }} opts
   */
  constructor(opts) {
    this.back = opts.back || null;
    this.front = opts.front;
    this.mode = opts.mode;
    this.getCarRect = opts.getCarRect || (() => null);
    this.colors = opts.colors || { top: [74, 70, 64], side: [58, 55, 50], bottom: [26, 25, 25] };
    this.poi = opts.poi || { headlights: [], sign: null };
    this.quality = opts.quality || 0.6;
    this.sprites = createSmokeSprites(3, 256);
    this.bctx = this.back ? this.back.getContext('2d') : null;
    this.fctx = this.front.getContext('2d');
    this.haze = null;
    this.last = 0;
    this.time = 0;
    this.nextStreak = rand(1.5, 3.5);
    this.streaks = [];
    this.nextGlint = rand(3, 6);
    this.glint = null;
    this.parallax = { x: 0, y: 0 };
    this.scroll = 0;
    this.resize();
    this.seed();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * this.quality;
    const size = (canvas, ctx) => {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(this.back, this.bctx);
    size(this.front, this.fctx);
    const fr = this.front.getBoundingClientRect();
    this.W = fr.width;
    this.H = fr.height;
    this.carRect = this.getCarRect();
    this.haze = null;
  }

  seed() {
    const W = this.W, H = this.H;
    const car = this.carRect;
    const floorY = car ? car.bottom - car.height * 0.06 : H * 0.82;
    this.backSmoke = [];
    this.floorSmoke = [];
    this.dust = [];
    if (this.mode === 'wide') {
      for (let i = 0; i < 13; i++) {
        this.backSmoke.push({
          x: rand(-0.2, 1.2) * W,
          y: car ? rand(car.top + car.height * 0.3, floorY + H * 0.08) : rand(H * 0.4, H * 0.95),
          r: rand(0.28, 0.55) * H,
          vx: rand(6, 16) * (Math.random() < 0.5 ? -1 : 1),
          a: rand(0.12, 0.22),
          s: i % 3,
          rot: rand(0, TAU),
          vr: rand(-0.02, 0.02),
          ph: rand(0, TAU)
        });
      }
      for (let i = 0; i < 70; i++) {
        this.dust.push({ x: rand(0, W), y: rand(0, H), r: rand(0.5, 1.6), vx: rand(-4, 4), vy: rand(-9, -2), a: rand(0.15, 0.55), ph: rand(0, TAU), front: Math.random() < 0.35 });
      }
      this.rays = [0.08, 0.24, 0.5, 0.76, 0.92].map((fx, i) => ({
        x: fx * W + rand(-30, 30),
        slant: (fx - 0.5) * W * 0.35 + rand(-40, 40),
        w0: rand(14, 30),
        w1: rand(120, 220),
        a: rand(0.08, 0.13) * (i === 2 ? 0.7 : 1),
        ph: rand(0, TAU)
      }));
    }
    const floorCount = this.mode === 'wide' ? 10 : 7;
    for (let i = 0; i < floorCount; i++) {
      this.floorSmoke.push({
        x: rand(-0.2, 1.2) * W,
        y: this.mode === 'wide' ? floorY + rand(0, H * 0.12) : H * rand(0.72, 1.02),
        r: (this.mode === 'wide' ? rand(0.14, 0.26) : rand(0.18, 0.32)) * H,
        vx: rand(8, 20) * (Math.random() < 0.5 ? -1 : 1),
        a: this.mode === 'wide' ? rand(0.18, 0.3) : rand(0.12, 0.22),
        s: i % 3,
        rot: rand(0, TAU),
        vr: rand(-0.03, 0.03),
        ph: rand(0, TAU)
      });
    }
  }

  buildHaze() {
    if (!this.back) return;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(this.W / 2));
    c.height = Math.max(1, Math.round(this.H / 2));
    const g = c.getContext('2d');
    const { top, side, bottom } = this.colors;
    const car = this.carRect;
    const s = 0.5; // haze canvas is half resolution
    const cx = car ? (car.left + car.width / 2) * s : c.width / 2;
    const cy = car ? (car.top + car.height * 0.42) * s : c.height * 0.45;
    const carR = car ? Math.hypot(car.width, car.height) * 0.5 * s : Math.min(c.width, c.height) * 0.4;

    /* far field: dark sky → floor */
    const lin = g.createLinearGradient(0, 0, 0, c.height);
    lin.addColorStop(0, rgba(shade(top, 0.16), 1));
    lin.addColorStop(0.5, rgba(shade(side, 0.2), 1));
    lin.addColorStop(car ? clamp((car.bottom / this.H) - 0.02, 0.5, 0.96) : 0.82, rgba(shade(bottom, 0.4), 1));
    lin.addColorStop(1, 'rgba(5,5,6,1)');
    g.fillStyle = lin;
    g.fillRect(0, 0, c.width, c.height);

    /* near field: the photo's own edge colours, so its dissolved edges meet the haze */
    const near = g.createRadialGradient(cx, cy, carR * 0.2, cx, cy, carR * 1.55);
    near.addColorStop(0, rgba(shade(top, 0.95), 0.95));
    near.addColorStop(0.42, rgba(shade(side, 0.72), 0.8));
    near.addColorStop(0.75, rgba(shade(side, 0.38), 0.45));
    near.addColorStop(1, rgba(shade(side, 0.2), 0));
    g.fillStyle = near;
    g.fillRect(0, 0, c.width, c.height);

    /* vignette toward the viewport edges */
    const rad = g.createRadialGradient(cx, cy, carR * 0.9, cx, cy, Math.max(c.width, c.height) * 0.85);
    rad.addColorStop(0, 'rgba(0,0,0,0)');
    rad.addColorStop(1, 'rgba(0,0,0,0.72)');
    g.fillStyle = rad;
    g.fillRect(0, 0, c.width, c.height);
    this.haze = c;
  }

  drawPuff(ctx, p, t, ox, oy) {
    const bob = Math.sin(t * 0.25 + p.ph) * p.r * 0.04;
    const size = p.r * 2;
    ctx.save();
    ctx.translate(p.x + ox, p.y + bob + oy);
    ctx.rotate(p.rot + t * p.vr);
    ctx.globalAlpha = p.a;
    ctx.drawImage(this.sprites[p.s], -size / 2, -size / 2 * 0.62, size, size * 0.62);
    ctx.restore();
  }

  step(list, dt) {
    const W = this.W;
    for (const p of list) {
      p.x += p.vx * dt;
      if (p.vx > 0 && p.x - p.r > W * 1.15) p.x = -p.r;
      if (p.vx < 0 && p.x + p.r < -W * 0.15) p.x = W + p.r;
    }
  }

  /** @param {number} now ms; @param {boolean} still render a frozen frame (reduced motion) */
  frame(now, still = false) {
    const dt = still ? 0 : clamp((now - (this.last || now)) / 1000, 0, 0.05);
    this.last = now;
    this.time += dt;
    const t = still ? 12 : this.time;
    const W = this.W, H = this.H;
    const px = this.parallax.x, py = this.parallax.y;

    if (!still) {
      this.step(this.backSmoke, dt);
      this.step(this.floorSmoke, dt);
    }

    /* ── back canvas ── */
    if (this.bctx) {
      const b = this.bctx;
      if (!this.haze) this.buildHaze();
      b.globalCompositeOperation = 'source-over';
      b.globalAlpha = 1;
      b.clearRect(0, 0, W, H);
      const hz = -this.scroll * 0.06;
      b.drawImage(this.haze, px * -6 - 12, py * -4 - 12 + hz, W + 24, H + 24);

      b.globalCompositeOperation = 'lighter';
      for (const ray of this.rays || []) {
        const breathe = 0.75 + 0.25 * Math.sin(t * 0.35 + ray.ph);
        const x0 = ray.x + px * -10;
        const x1 = x0 + ray.slant;
        const yEnd = H * 0.95;
        const grd = b.createLinearGradient(0, 0, 0, yEnd);
        grd.addColorStop(0, `rgba(255,238,214,${ray.a * breathe})`);
        grd.addColorStop(0.6, `rgba(255,238,214,${ray.a * breathe * 0.35})`);
        grd.addColorStop(1, 'rgba(255,238,214,0)');
        b.fillStyle = grd;
        b.beginPath();
        b.moveTo(x0 - ray.w0, -10);
        b.lineTo(x0 + ray.w0, -10);
        b.lineTo(x1 + ray.w1, yEnd);
        b.lineTo(x1 - ray.w1, yEnd);
        b.closePath();
        b.fill();
      }

      /* light-speed streaks: an echo of the intro's foosh */
      if (!still) {
        this.nextStreak -= dt;
        if (this.nextStreak <= 0) {
          this.nextStreak = rand(4.5, 8.5);
          const car = this.carRect;
          const cy = car ? car.top + car.height * 0.5 : H * 0.5;
          const n = Math.round(rand(3, 6));
          for (let i = 0; i < n; i++) {
            this.streaks.push({
              x: -rand(0.2, 0.6) * W,
              y: cy + rand(-0.22, 0.18) * H,
              len: rand(0.18, 0.45) * W,
              v: rand(1.6, 2.8) * W,
              red: Math.random() < 0.45,
              a: rand(0.18, 0.4),
              w: rand(0.8, 2.2)
            });
          }
        }
        for (const s of this.streaks) s.x += s.v * dt;
        this.streaks = this.streaks.filter(s => s.x - s.len < W * 1.1);
      }
      for (const s of this.streaks) {
        const grd = b.createLinearGradient(s.x - s.len, 0, s.x, 0);
        const col = s.red ? '240,48,28' : '255,255,255';
        grd.addColorStop(0, `rgba(${col},0)`);
        grd.addColorStop(1, `rgba(${col},${s.a})`);
        b.strokeStyle = grd;
        b.lineWidth = s.w;
        b.beginPath();
        b.moveTo(s.x - s.len, s.y + py * -6);
        b.lineTo(s.x, s.y + py * -6);
        b.stroke();
      }

      b.globalCompositeOperation = 'source-over';
      const so = -this.scroll * 0.12;
      for (const p of this.backSmoke) this.drawPuff(b, p, t, px * -12, py * -8 + so);

      b.globalCompositeOperation = 'lighter';
      for (const d of this.dust) {
        if (d.front) continue;
        this.drawDust(b, d, t, dt, px * -8, py * -6);
      }
      b.globalCompositeOperation = 'source-over';
      b.globalAlpha = 1;
    }

    /* ── front canvas ── */
    const f = this.fctx;
    f.globalCompositeOperation = 'source-over';
    f.globalAlpha = 1;
    f.clearRect(0, 0, W, H);
    const car = this.carRect;
    const fo = this.mode === 'wide' ? this.scroll * 0.08 : 0;
    for (const p of this.floorSmoke) {
      let a = p.a;
      if (car && this.mode === 'wide') {
        const inCar = p.x > car.left + car.width * 0.2 && p.x < car.right - car.width * 0.2;
        if (inCar) a *= 0.6;
      }
      this.drawPuff(f, { ...p, a }, t, px * 16, py * 10 + fo);
    }


    if (this.mode === 'wide' && car) {
      f.globalCompositeOperation = 'lighter';
      if (this.poi.sign) {
        const sx = car.left + car.width * this.poi.sign[0] + px * 2;
        const sy = car.top + car.height * this.poi.sign[1] + py * 2;
        const flicker = still ? 0.12 : 0.11 + 0.03 * Math.sin(t * 13.1) + 0.02 * Math.sin(t * 7.3 + 1.7) + (Math.random() < 0.02 ? -0.04 : 0);
        const r = car.width * 0.2;
        const grd = f.createRadialGradient(sx, sy, 0, sx, sy, r);
        grd.addColorStop(0, `rgba(255,196,120,${clamp(flicker, 0, 0.2)})`);
        grd.addColorStop(1, 'rgba(255,196,120,0)');
        f.fillStyle = grd;
        f.fillRect(sx - r, sy - r, r * 2, r * 2);
      }

      if (!still) {
        this.nextGlint -= dt;
        if (!this.glint && this.nextGlint <= 0 && this.poi.headlights.length) {
          this.glint = { i: Math.floor(Math.random() * this.poi.headlights.length), t: 0 };
          this.nextGlint = rand(6, 10);
        }
      }
      if (this.glint) {
        this.glint.t += dt;
        const k = this.glint.t / 0.9;
        if (k >= 1) this.glint = null;
        else {
          const env = Math.sin(Math.PI * k);
          const [hx, hy] = this.poi.headlights[this.glint.i];
          const gx = car.left + car.width * hx + px * 2;
          const gy = car.top + car.height * hy + py * 2;
          const r = car.width * 0.06;
          const grd = f.createRadialGradient(gx, gy, 0, gx, gy, r);
          grd.addColorStop(0, `rgba(255,252,240,${0.75 * env})`);
          grd.addColorStop(1, 'rgba(255,252,240,0)');
          f.fillStyle = grd;
          f.fillRect(gx - r, gy - r, r * 2, r * 2);
          const len = car.width * 0.28 * env;
          const lg = f.createLinearGradient(gx - len, 0, gx + len, 0);
          lg.addColorStop(0, 'rgba(255,250,235,0)');
          lg.addColorStop(0.5, `rgba(255,250,235,${0.55 * env})`);
          lg.addColorStop(1, 'rgba(255,250,235,0)');
          f.fillStyle = lg;
          f.fillRect(gx - len, gy - 1.2, len * 2, 2.4);
        }
      }

      for (const d of this.dust) {
        if (!d.front) continue;
        this.drawDust(f, d, t, dt, px * 14, py * 9);
      }
      f.globalCompositeOperation = 'source-over';
      f.globalAlpha = 1;
    }
  }

  drawDust(ctx, d, t, dt, ox, oy) {
    if (dt) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < -4) { d.y = this.H + 4; d.x = rand(0, this.W); }
      if (d.x < -4) d.x = this.W + 4;
      if (d.x > this.W + 4) d.x = -4;
    }
    const tw = 0.55 + 0.45 * Math.sin(t * 1.3 + d.ph);
    ctx.globalAlpha = d.a * tw;
    ctx.fillStyle = 'rgb(255,240,220)';
    ctx.beginPath();
    ctx.arc(d.x + ox, d.y + oy, d.r, 0, TAU);
    ctx.fill();
  }

  destroy() {
    for (const c of [this.back, this.front]) {
      if (!c) continue;
      c.width = 0;
      c.height = 0;
    }
    this.sprites = [];
    this.haze = null;
  }
}
