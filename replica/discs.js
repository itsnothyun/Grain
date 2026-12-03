// Grain's own catalog and disc art.
//
// Every title, name, outlet and quote below is invented for Grain; none of it
// refers to a real film. The disc faces are painted procedurally by
// paintDisc(): a greyscale "print" (one of twelve surface studies), a printed
// label, then a pixel pass that adds midtone-weighted film grain and tones the
// print with a three-stop duotone (cyanotype, sepia, selenium...). The page
// shows the discs in luminance only and lets the focused disc carry its tone.

export const CATALOG = [
  {
    title: 'Low Tide Hours', slug: 'low-tide-hours', directors: 'Ines Valcourt', year: 2026, runtime: 104,
    starring: ['Tomasz Reyhe', 'Ada Lindvall'], publication: 'The Reel Ledger', testimonial: 'Patient, Salt-Stung And Strange', stars: 5,
    disc: { kind: 'horizon', ground: 'dark', tone: 'cyanotype', label: 'block', seed: 11 },
  },
  {
    title: 'The Quiet Engine', slug: 'the-quiet-engine', directors: 'Teodor Vask', year: 2026, runtime: 97,
    starring: ['Mara Okonjo-Hale', 'Lev Arundel', 'Pia Szendrey'], publication: 'Northlight Review', testimonial: 'A Machine That Learns To Grieve', stars: 4.5,
    disc: { kind: 'grooves', ground: 'dark', tone: 'platinum', label: 'arc', seed: 23 },
  },
  {
    title: 'Halide', slug: 'halide', directors: 'Juno Abara', year: 2025, runtime: 88,
    starring: ['Celeste Amaro', 'Bram Iwasaki'], publication: 'Static Quarterly', testimonial: 'Developed Slowly, Then All At Once', stars: 5,
    disc: { kind: 'eclipse', ground: 'dark', tone: 'gold', label: 'block', seed: 37 },
  },
  {
    title: 'Salt Year', slug: 'salt-year', directors: 'Petra Selin', year: 2025, runtime: 121,
    starring: ['Odile Fenn', 'Kasimir Doyle', 'Rumi Castellan'], publication: 'The Projection Room', testimonial: 'Bleached, Bright And Unsparing', stars: 4.5,
    disc: { kind: 'scratches', ground: 'light', tone: 'sepia', label: 'block', seed: 41 },
  },
  {
    title: 'Seven Rooms North', slug: 'seven-rooms-north', directors: 'Noor Halvard', year: 2024, runtime: 112,
    starring: ['Edda Mirov', 'Callum Achterberg'], publication: 'Half-Frame', testimonial: 'Every Door Opens Onto Dread', stars: 5,
    disc: { kind: 'blinds', ground: 'dark', tone: 'redlight', label: 'stack', seed: 53 },
  },
  {
    title: 'Leader Tape', slug: 'leader-tape', directors: 'Oskar Lindqvar', year: 2024, runtime: 79,
    starring: ['Sabine Oduya', 'Theo Marchetti'], publication: 'Margin Notes', testimonial: 'A Countdown You Feel In Your Teeth', stars: 4,
    disc: { kind: 'sprockets', ground: 'dark', tone: 'platinum', label: 'arc', seed: 61 },
  },
  {
    title: 'A House Without Clocks', slug: 'a-house-without-clocks', directors: 'Ilse Marchetti', year: 2023, runtime: 133,
    starring: ['Ruth Ambrose-Kell', 'Yusuf Daran', 'Mina Holt'], publication: 'The Reel Ledger', testimonial: 'Time Pools In The Corners', stars: 5,
    disc: { kind: 'contour', ground: 'light', tone: 'verdigris', label: 'arc', seed: 73 },
  },
  {
    title: 'The Long Rewind', slug: 'the-long-rewind', directors: 'Mara Okonjo-Hale', year: 2022, runtime: 101,
    starring: ['Felix Sandoval', 'Ines Valcourt'], publication: 'Northlight Review', testimonial: 'Memory As A Magnetic Smear', stars: 4.5,
    disc: { kind: 'moire', ground: 'light', tone: 'selenium', label: 'stack', seed: 89 },
  },
  {
    title: 'Grey Orchard', slug: 'grey-orchard', directors: 'Celeste Amaro', year: 2021, runtime: 95,
    starring: ['Hanne Brekke', 'Duarte Velo', 'Ada Lindvall'], publication: 'Static Quarterly', testimonial: 'Tender, Overcast, Quietly Huge', stars: 5,
    disc: { kind: 'smoke', ground: 'dark', tone: 'verdigris', label: 'block', seed: 97 },
  },
  {
    title: 'Fixer Bath', slug: 'fixer-bath', directors: 'Bram Iwasaki', year: 2019, runtime: 86,
    starring: ['Lena Petrakis', 'Tomasz Reyhe'], publication: 'Half-Frame', testimonial: 'A Darkroom Thriller With Real Bite', stars: 4.5,
    disc: { kind: 'halftone', ground: 'light', tone: 'redlight', label: 'block', seed: 101 },
  },
  {
    title: 'Sprocket', slug: 'sprocket', directors: 'Odile Fenn', year: 2018, runtime: 92,
    starring: ['Kasimir Doyle', 'Wren Abernathy'], publication: 'The Projection Room', testimonial: 'Scrappy, Loud And Very Alive', stars: 4,
    disc: { kind: 'bokeh', ground: 'dark', tone: 'selenium', label: 'arc', seed: 113 },
  },
  {
    title: 'Ember Frames', slug: 'ember-frames', directors: 'Teodor Vask, Juno Abara', year: 2016, runtime: 118,
    starring: ['Pia Szendrey', 'Lev Arundel', 'Noor Halvard'], publication: 'Margin Notes', testimonial: 'Burns Slow, Glows Long', stars: 5,
    disc: { kind: 'leak', ground: 'dark', tone: 'sepia', label: 'stack', seed: 127 },
  },
];

// Three-stop tones: shadow, midtone, highlight (sRGB 0-255). The midtone
// carries most of the colour, the way a toned silver print does.
const TONES = {
  cyanotype: [[8, 20, 44], [44, 96, 158], [232, 240, 247]],
  sepia: [[24, 14, 8], [138, 92, 52], [245, 233, 212]],
  selenium: [[20, 12, 20], [112, 74, 100], [240, 230, 234]],
  platinum: [[16, 15, 14], [124, 114, 102], [242, 237, 229]],
  verdigris: [[7, 21, 16], [62, 124, 100], [232, 243, 236]],
  redlight: [[26, 6, 6], [168, 52, 42], [247, 228, 222]],
  gold: [[22, 16, 6], [164, 126, 44], [248, 240, 218]],
};

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export function makeCanvas(size) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(size, size);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

// Value-noise fbm: random grids drawn upscaled with smoothing, summed.
function clouds(ctx, size, rnd, { octaves = 5, base = 4, contrast = 1 } = {}) {
  ctx.save();
  for (let o = 0; o < octaves; o++) {
    const n = base << o;
    const c = makeCanvas(n);
    const cx = c.getContext('2d');
    const img = cx.createImageData(n, n);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rnd() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = o === 0 ? 1 : 0.5 / o * contrast;
    ctx.drawImage(c, -size * 0.05, -size * 0.05, size * 1.1, size * 1.1);
  }
  ctx.restore();
}

function arcText(ctx, text, radius, center, { bottom = false, spacing = 0.18 } = {}) {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const em = ctx.measureText('M').width;
  const total = widths.reduce((a, w) => a + w + em * spacing, 0);
  let a = center + (bottom ? total : -total) / (2 * radius);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = bottom ? 'top' : 'alphabetic';
  chars.forEach((ch, i) => {
    const step = (widths[i] + em * spacing) / radius;
    a += (bottom ? -step : step) / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, bottom ? radius : -radius);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    a += (bottom ? -step : step) / 2;
  });
  ctx.restore();
}

/* ---------- surface studies (greyscale, centred on 0,0, radius R) ---------- */

const SURFACES = {
  horizon(ctx, R, rnd) {
    const sky = ctx.createLinearGradient(0, -R, 0, R);
    sky.addColorStop(0, '#0b0b0b'); sky.addColorStop(0.42, '#6a6a6a'); sky.addColorStop(0.56, '#d8d8d8'); sky.addColorStop(0.6, '#9a9a9a'); sky.addColorStop(1, '#141414');
    ctx.fillStyle = sky; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    // Water: horizontal glints below the horizon.
    for (let i = 0; i < 260; i++) {
      const y = R * 0.2 + Math.pow(rnd(), 1.6) * R * 0.8;
      const w = (8 + rnd() * 60) * (1 - (y / R) * 0.5);
      ctx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.25 * (1 - y / R)})`;
      ctx.fillRect(-R + rnd() * 2 * R, y, w, 1.5 + rnd() * 2);
    }
    // Far headland silhouette.
    ctx.fillStyle = '#121212';
    ctx.beginPath(); ctx.moveTo(-R, R * 0.18);
    let h = 0;
    for (let x = -R; x <= R * 0.2; x += R / 60) { h += (rnd() - 0.5) * 6; ctx.lineTo(x, R * 0.18 - 20 - Math.abs(h) - Math.max(0, (R * 0.2 - x) * 0.08)); }
    ctx.lineTo(R * 0.25, R * 0.18); ctx.closePath(); ctx.fill();
  },
  grooves(ctx, R, rnd) {
    ctx.fillStyle = '#0d0d0d'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    const bands = [0.3, 0.42, 0.55, 0.7, 0.86];
    for (let r = R * 0.27; r < R * 0.98; r += 1.6) {
      const t = r / R;
      const gap = bands.some((b) => Math.abs(t - b) < 0.008);
      ctx.strokeStyle = gap ? 'rgba(0,0,0,0.9)' : `rgba(255,255,255,${0.04 + rnd() * 0.08})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    }
    // Two anisotropic highlights, like light raking across a lathe cut.
    [[-0.6, 0.55], [2.5, 0.35]].forEach(([ang, a]) => {
      ctx.save(); ctx.rotate(ang);
      const g = ctx.createLinearGradient(-R, 0, R, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, -0.18, 0.18); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
  },
  eclipse(ctx, R, rnd) {
    ctx.fillStyle = '#050505'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    const cx = R * 0.18, cy = -R * 0.12, r = R * 0.46;
    const corona = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 2.1);
    corona.addColorStop(0, 'rgba(255,255,255,0.95)'); corona.addColorStop(0.15, 'rgba(220,220,220,0.5)'); corona.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = corona; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < 90; i++) {
      const a = rnd() * Math.PI * 2, l = r * (1.05 + rnd() * 0.7);
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.12})`; ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); ctx.stroke();
    }
    ctx.fillStyle = '#030303'; ctx.beginPath(); ctx.arc(cx - r * 0.06, cy + r * 0.04, r, 0, Math.PI * 2); ctx.fill();
    // Diamond ring.
    const dg = ctx.createRadialGradient(cx + r * 0.72, cy - r * 0.68, 0, cx + r * 0.72, cy - r * 0.68, r * 0.35);
    dg.addColorStop(0, 'rgba(255,255,255,1)'); dg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = dg; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  },
  scratches(ctx, R, rnd) {
    const g = ctx.createRadialGradient(-R * 0.3, -R * 0.4, 0, 0, 0, R * 1.2);
    g.addColorStop(0, '#f2f2f2'); g.addColorStop(1, '#a9a9a9');
    ctx.fillStyle = g; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < 70; i++) {
      const x = -R + rnd() * 2 * R, y0 = -R + rnd() * R, len = R * (0.3 + rnd() * 1.4);
      ctx.strokeStyle = rnd() < 0.7 ? `rgba(20,20,20,${0.1 + rnd() * 0.35})` : `rgba(255,255,255,${0.4 + rnd() * 0.4})`;
      ctx.lineWidth = 0.6 + rnd() * 1.6;
      ctx.beginPath(); ctx.moveTo(x, y0);
      ctx.bezierCurveTo(x + (rnd() - 0.5) * 20, y0 + len / 3, x + (rnd() - 0.5) * 30, y0 + len * 0.66, x + (rnd() - 0.5) * 24, y0 + len); ctx.stroke();
    }
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(10,10,10,${0.2 + rnd() * 0.6})`;
      const s = Math.pow(rnd(), 3) * 7 + 0.6;
      ctx.beginPath(); ctx.ellipse(-R + rnd() * 2 * R, -R + rnd() * 2 * R, s, s * (0.3 + rnd()), rnd() * 3, 0, Math.PI * 2); ctx.fill();
    }
  },
  blinds(ctx, R, rnd) {
    ctx.fillStyle = '#0a0a0a'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    ctx.save(); ctx.rotate(-0.42); ctx.transform(1, 0, 0.35, 1, 0, 0);
    const lit = ctx.createRadialGradient(R * 0.1, -R * 0.1, 0, R * 0.1, -R * 0.1, R * 1.3);
    lit.addColorStop(0, 'rgba(250,250,250,1)'); lit.addColorStop(1, 'rgba(90,90,90,0.4)');
    ctx.fillStyle = lit; ctx.filter = 'blur(3px)';
    for (let y = -R * 1.6; y < R * 1.6; y += 46) ctx.fillRect(-R * 0.75, y, R * 1.45, 26 + rnd() * 6);
    ctx.restore();
    // A doorway: the one shadow that does not belong.
    ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.filter = 'blur(10px)';
    ctx.fillRect(-R * 0.62, -R * 0.2, R * 0.2, R * 1.1);
    ctx.filter = 'none';
  },
  sprockets(ctx, R, rnd) {
    ctx.fillStyle = '#101010'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    const r0 = R * 0.6, r1 = R * 0.92;
    ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(0, 0, r1, 0, Math.PI * 2); ctx.arc(0, 0, r0, 0, Math.PI * 2, true); ctx.fill();
    const frames = 14;
    for (let i = 0; i < frames; i++) {
      ctx.save(); ctx.rotate((i / frames) * Math.PI * 2);
      const v = 40 + rnd() * 200;
      const fg = ctx.createLinearGradient(0, -r1, 0, -r0);
      fg.addColorStop(0, `rgb(${v},${v},${v})`); fg.addColorStop(1, `rgb(${v * 0.4},${v * 0.4},${v * 0.4})`);
      ctx.fillStyle = fg;
      const w = (r0 + r1) / 2 * (Math.PI * 2 / frames) * 0.78;
      ctx.fillRect(-w / 2, -r1 + R * 0.06, w, r1 - r0 - R * 0.12);
      // Leader countdown numerals on alternate frames.
      if (i % 2 === 0) {
        ctx.fillStyle = v > 140 ? '#111' : '#eee';
        ctx.font = `600 ${R * 0.09}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(9 - (i / 2)), 0, -(r0 + r1) / 2);
      }
      ctx.fillStyle = '#000';
      for (const rr of [r1 - R * 0.03, r0 + R * 0.03]) for (let k = -1; k <= 1; k++) {
        ctx.save(); ctx.rotate(k * (Math.PI * 2 / frames) / 3.2);
        ctx.beginPath(); ctx.roundRect(-R * 0.012, -rr - R * 0.012, R * 0.024, R * 0.024, 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  },
  contour(ctx, R, rnd, field) {
    ctx.fillStyle = '#e6e6e6'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    field.lines = { freq: 14, width: 0.09, ink: 0.18 };
  },
  moire(ctx, R) {
    ctx.fillStyle = '#ededed'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    ctx.strokeStyle = 'rgba(15,15,15,0.85)'; ctx.lineWidth = 2.2;
    [[-R * 0.08, -R * 0.05], [R * 0.09, R * 0.06]].forEach(([x, y]) => {
      for (let r = 6; r < R * 1.5; r += 9) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); }
    });
  },
  smoke(ctx, R, rnd) {
    ctx.save(); ctx.translate(-R, -R); clouds(ctx, 2 * R, rnd, { octaves: 6, base: 3, contrast: 1.2 }); ctx.restore();
    ctx.globalCompositeOperation = 'multiply';
    const v = ctx.createLinearGradient(0, -R, 0, R);
    v.addColorStop(0, '#202020'); v.addColorStop(0.5, '#9a9a9a'); v.addColorStop(1, '#151515');
    ctx.fillStyle = v; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    ctx.globalCompositeOperation = 'source-over';
    // Orchard rows: thin trunks receding into the haze.
    for (let i = 0; i < 26; i++) {
      const depth = rnd(), x = -R + rnd() * 2 * R, base = R * (0.05 + depth * 0.5);
      ctx.strokeStyle = `rgba(10,10,10,${0.25 + depth * 0.7})`; ctx.lineWidth = 2 + depth * 9;
      ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + (rnd() - 0.5) * 12, base - R * (0.2 + depth * 0.5)); ctx.stroke();
    }
  },
  halftone(ctx, R, rnd) {
    ctx.fillStyle = '#f1f1f1'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    ctx.save(); ctx.rotate(0.26);
    const step = 15;
    ctx.fillStyle = '#121212';
    for (let y = -R * 1.5; y < R * 1.5; y += step) {
      for (let x = -R * 1.5; x < R * 1.5; x += step) {
        // Tone field: a soft diagonal sweep with a dark bloom near the rim.
        const t = 0.5 + 0.5 * Math.sin(x / R * 2.1 + y / R * 1.3) * Math.cos(y / R * 1.7);
        const d = Math.hypot(x + R * 0.3, y - R * 0.35) / R;
        const tone = Math.min(1, Math.max(0, t * 0.75 + (1 - d) * 0.5));
        const rr = step * 0.5 * Math.sqrt(tone);
        if (rr > 0.4) { ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.restore();
  },
  bokeh(ctx, R, rnd) {
    ctx.fillStyle = '#070707'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < 70; i++) {
      const x = -R + rnd() * 2 * R, y = -R + rnd() * 2 * R, r = R * (0.03 + Math.pow(rnd(), 2) * 0.16);
      const a = 0.08 + rnd() * 0.4;
      const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${a * 0.6})`); g.addColorStop(0.92, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  },
  leak(ctx, R, rnd) {
    ctx.fillStyle = '#161616'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    ctx.save(); ctx.globalAlpha = 0.22; ctx.translate(-R, -R); clouds(ctx, 2 * R, rnd, { octaves: 5, base: 4 }); ctx.restore();
    [[R * 0.9, -R * 0.75, R * 1.5, 1], [-R * 0.95, R * 0.75, R * 1.0, 0.7], [R * 0.35, R * 0.95, R * 0.7, 0.5]].forEach(([x, y, r, a]) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.4, `rgba(200,200,200,${a * 0.5})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    });
    // Burn-through: an irregular hot edge where the frame sat too long.
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 40; i++) {
      ctx.beginPath(); ctx.ellipse(R * (0.55 + rnd() * 0.4), -R * (0.3 + rnd() * 0.6), R * (0.04 + rnd() * 0.2), R * (0.02 + rnd() * 0.08), rnd() * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  },
};

/* ---------- label ---------- */

function paintLabel(ctx, R, film, ink, rnd) {
  const { disc } = film;
  const no = `GRN ${String(CATALOG.indexOf(film) + 1).padStart(3, '0')}`;
  ctx.fillStyle = ink;
  ctx.font = `500 ${R * 0.034}px ${MONO}`;
  const credits = `DIRECTED BY ${film.directors.toUpperCase()}   ·   ${film.starring.map((s) => s.toUpperCase()).join('   ·   ')}`;
  const rim = R * 0.86;
  if (disc.label === 'arc') {
    ctx.font = `600 ${R * 0.072}px ${MONO}`;
    arcText(ctx, film.title.toUpperCase(), R * 0.8, -Math.PI * 0.0, { spacing: 0.35 });
    ctx.font = `500 ${R * 0.032}px ${MONO}`;
    arcText(ctx, `${no}  ·  ${film.year}  ·  ${film.runtime} MIN`, rim - R * 0.02, Math.PI, { bottom: true, spacing: 0.5 });
    ctx.globalAlpha = 0.7;
    arcText(ctx, credits, R * 0.4, Math.PI, { bottom: true, spacing: 0.25 });
    ctx.globalAlpha = 1;
    return;
  }
  // Rim credits for both other layouts.
  arcText(ctx, credits, rim, -Math.PI * 0.08, { spacing: 0.35 });
  ctx.font = `500 ${R * 0.032}px ${MONO}`;
  arcText(ctx, `GRAIN  ·  ${no}  ·  ${film.year}`, rim - R * 0.02, Math.PI * 0.82, { bottom: true, spacing: 0.5 });
  if (disc.label === 'block') {
    const words = film.title.split(' ');
    const lines = [];
    words.forEach((w) => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 10) lines[lines.length - 1] = `${l} ${w}`; else lines.push(w); });
    // Centred above the hub and kept inside the rim credits (r < ~0.78 R).
    let size = R * (lines.length > 2 ? 0.15 : 0.2);
    ctx.font = `600 ${size}px ${SANS}`;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest > R * 1.0) { size *= (R * 1.0) / widest; ctx.font = `600 ${size}px ${SANS}`; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${-size * 0.05}px`;
    const yLast = -R * 0.33;
    lines.forEach((l, i) => ctx.fillText(l, 0, yLast - (lines.length - 1 - i) * size * 0.92));
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  } else {
    const size = R * 0.095;
    ctx.font = `600 ${size}px ${SANS}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const x = R * 0.31, y = -R * 0.02;
    film.title.split(' ').forEach((w, i) => ctx.fillText(w, x, y + i * size * 1.02));
    ctx.font = `500 ${R * 0.03}px ${MONO}`;
    ctx.fillText(`${film.year} · ${film.runtime} MIN`, x, y - size * 1.2);
  }
  void rnd;
}

/* ---------- paint ---------- */

// Paints one disc face onto ctx (a 2D context of a square canvas).
export function paintDisc(ctx, film, size) {
  const R = size / 2;
  const { disc } = film;
  const rnd = rng(disc.seed);
  const field = {};
  ctx.save();
  ctx.translate(R, R);
  SURFACES[disc.kind](ctx, R, rnd, field);
  ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const ink = disc.ground === 'light' ? '#0c0c0c' : '#f3f3f3';
  paintLabel(ctx, R, film, ink, rnd);
  ctx.restore();

  // Pixel pass: contour lines, grain, vignette, tone, hub and edge.
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  const [sh, md, hi] = TONES[disc.tone];
  const grainAmp = 0.11;
  const lift = disc.ground === 'dark';
  const noise = disc.kind === 'contour' ? contourField(size, rng(disc.seed + 7)) : null;
  for (let y = 0, p = 0; y < size; y++) {
    const dy = (y + 0.5 - R) / R;
    for (let x = 0; x < size; x++, p += 4) {
      const dx = (x + 0.5 - R) / R;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r > 1) { d[p + 3] = 0; continue; }
      let L = (0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2]) / 255;
      if (noise) {
        const n = noise[y * size + x] * field.lines.freq;
        const f = Math.abs(n - Math.round(n));
        if (f < field.lines.width * (0.6 + 0.4 * (Math.round(n) % 4 === 0 ? 2 : 1))) L = Math.min(L, field.lines.ink + 0.6 * f);
      }
      // Lift the deepest blacks a touch so dark discs still read under the lights.
      if (lift) L = 0.05 + L * 0.95;
      // Gentle vignette toward the rim.
      L *= 1 - 0.18 * Math.pow(r, 3);
      // Midtone-weighted grain (strongest around L = 0.5).
      const g = (rnd() + rnd() + rnd() - 1.5) * 0.82;
      L += g * grainAmp * (0.3 + 2.8 * L * (1 - L));
      L = L < 0 ? 0 : L > 1 ? 1 : L;
      // Three-stop tone.
      let a, b, t;
      if (L < 0.5) { a = sh; b = md; t = L * 2; } else { a = md; b = hi; t = (L - 0.5) * 2; }
      d[p] = a[0] + (b[0] - a[0]) * t;
      d[p + 1] = a[1] + (b[1] - a[1]) * t;
      d[p + 2] = a[2] + (b[2] - a[2]) * t;
      // Hub: clear plastic with a stacking ring, hole in the middle (seen on the catalog cards;
      // the 3D ring geometry starts outside it).
      if (r < 0.255) {
        if (r < 0.075) { d[p + 3] = 0; continue; }
        const ring = r > 0.15 && r < 0.165 ? 0.55 : 0.82;
        d[p] = d[p + 1] = d[p + 2] = 200 * ring;
        d[p + 3] = 255;
        continue;
      }
      d[p + 3] = r > 0.997 ? Math.max(0, (1 - r) / 0.003) * 255 : 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

// A smooth scalar field in [0, 1] for the topographic study.
function contourField(size, rnd) {
  const g = 9;
  const grid = new Float32Array((g + 1) * (g + 1)).map(() => rnd());
  const out = new Float32Array(size * size);
  const smooth = (t) => t * t * (3 - 2 * t);
  const sample = (u, v, scale) => {
    const x = u * scale, y = v * scale;
    const xi = Math.floor(x) % g, yi = Math.floor(y) % g;
    const xf = smooth(x - Math.floor(x)), yf = smooth(y - Math.floor(y));
    const at = (i, j) => grid[((j % g) * (g + 1)) + (i % g)];
    const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * xf;
    const bot = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * xf;
    return top + (bot - top) * yf;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      out[y * size + x] = sample(u, v, 3) * 0.6 + sample(u + 0.37, v + 0.11, 6) * 0.3 + sample(u + 0.71, v + 0.53, 12) * 0.1;
    }
  }
  return out;
}

// Splits a painted face into a vertically flipped ImageBitmap (WebGL texture
// with flipY off) and a small WebP thumbnail (catalog card).
export async function discOutputs(canvas, thumb) {
  const size = canvas.width;
  const flipped = makeCanvas(size);
  const fx = flipped.getContext('2d');
  fx.translate(0, size); fx.scale(1, -1); fx.drawImage(canvas, 0, 0);
  const bitmap = await createImageBitmap(flipped);
  const small = makeCanvas(thumb);
  const sx = small.getContext('2d');
  sx.imageSmoothingQuality = 'high';
  sx.drawImage(canvas, 0, 0, thumb, thumb);
  const blob = small.convertToBlob
    ? await small.convertToBlob({ type: 'image/webp', quality: 0.88 })
    : await new Promise((res) => small.toBlob(res, 'image/webp', 0.88));
  return { bitmap, blob };
}
