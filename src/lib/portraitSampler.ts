// Turns the portrait photo into a particle cloud.
// The photo is background-removed (alpha = silhouette), so every opaque pixel can host a particle.
// Density is biased toward edges and the face so eyes, brows, nose, mouth and jaw stay readable,
// while dark areas (hair, suit) still get dim particles so the silhouette is preserved.

export type PortraitSample = {
  count: number;
  /** Target positions in local portrait space (width = PLANE_W, centred on 0,0). */
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  seeds: Float32Array;
  /** Local-space size of the portrait plane. */
  width: number;
  height: number;
};

export const PLANE_W = 3.4;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

export async function samplePortrait(src: string, count: number): Promise<PortraitSample> {
  const img = await loadImage(src);
  const W = 360;
  const H = Math.round((W * img.naturalHeight) / img.naturalWidth);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, W, H);
  const { data } = ctx.getImageData(0, 0, W, H);

  const n = W * H;
  const lum = new Float32Array(n);
  const alpha = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = data[i * 4] / 255, g = data[i * 4 + 1] / 255, b = data[i * 4 + 2] / 255;
    lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    alpha[i] = data[i * 4 + 3] / 255;
  }

  // Sobel edge strength
  const edge = new Float32Array(n);
  let maxEdge = 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const gx = -lum[i - W - 1] - 2 * lum[i - 1] - lum[i + W - 1] + lum[i - W + 1] + 2 * lum[i + 1] + lum[i + W + 1];
      const gy = -lum[i - W - 1] - 2 * lum[i - W] - lum[i - W + 1] + lum[i + W - 1] + 2 * lum[i + W] + lum[i + W + 1];
      const m = Math.hypot(gx, gy);
      edge[i] = m;
      if (m > maxEdge) maxEdge = m;
    }
  }
  // Normalise against a high percentile-ish value so a few hard edges don't flatten everything
  const edgeScale = 1 / Math.max(1e-6, maxEdge * 0.45);

  // Contrast stretch measured on the face region, so skin tones span the full range and
  // dark features (eyes, brows, nostrils, mouth line) separate clearly from skin.
  const faceVals: number[] = [];
  for (let y = Math.floor(H * 0.14); y < Math.floor(H * 0.52); y++) {
    for (let x = Math.floor(W * 0.28); x < Math.floor(W * 0.72); x++) {
      const i = y * W + x;
      if (alpha[i] > 0.5) faceVals.push(lum[i]);
    }
  }
  faceVals.sort((a, b) => a - b);
  const pLo = faceVals[Math.floor(faceVals.length * 0.04)] ?? 0.1;
  const pHi = faceVals[Math.floor(faceVals.length * 0.97)] ?? 0.8;
  const lc = new Float32Array(n);
  for (let i = 0; i < n; i++) lc[i] = Math.min(1, Math.max(0, (lum[i] - pLo) / Math.max(1e-3, pHi - pLo)));

  // Silhouette rim: opaque pixels next to transparent ones, so the outline always survives.
  const rim = new Float32Array(n);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (alpha[i] > 0.5 && (alpha[i - 1] < 0.5 || alpha[i + 1] < 0.5 || alpha[i - W] < 0.5 || alpha[i + W] < 0.5)) rim[i] = 1;
    }
  }

  // Importance weights -> cumulative distribution
  // Stipple style: density follows brightness (dark features become sparse gaps), with a small floor
  // so dark hair/suit still read, plus a light edge bonus to keep feature outlines crisp.
  const cdf = new Float64Array(n);
  let total = 0;
  for (let y = 0; y < H; y++) {
    const yb = 2.3 - 1.9 * smooth(0.22, 0.92, y / H); // favour the head and face over the lower suit
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const e = Math.min(1, edge[i] * edgeScale);
      const w =
        alpha[i] > 0.5
          ? (0.16 + 1.7 * Math.pow(lc[i], 1.25) + 0.9 * e + 1.4 * rim[i]) * yb
          : 0;
      total += w;
      cdf[i] = total;
    }
  }

  const rand = mulberry32(1337);
  const pw = PLANE_W;
  const ph = (PLANE_W * H) / W;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);

  for (let p = 0; p < count; p++) {
    // Binary search the CDF
    const target = rand() * total;
    let lo = 0, hi = n - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const px = lo % W + rand() - 0.5;
    const py = Math.floor(lo / W) + rand() - 0.5;
    const L = lc[lo];
    const e = Math.min(1, edge[lo] * edgeScale);

    positions[p * 3] = (px / W - 0.5) * pw;
    positions[p * 3 + 1] = (0.5 - py / H) * ph;
    positions[p * 3 + 2] = (L - 0.5) * 0.14 + (rand() - 0.5) * 0.06;

    // Colour: blue <-> violet tint, highlights burn toward white, a few teal "electric" sparks.
    const t = rand();
    let r = 0.62 + 0.21 * t, g = 0.72 + 0.28 * t, b = 0.6 - 0.37 * t;
    const white = smooth(0.5, 0.95, L);
    r += (1 - r) * white; g += (1 - g) * white; b += (1 - b) * white;
    const bright = 0.16 + 0.84 * Math.pow(L, 0.9);
    r *= bright; g *= bright; b *= bright;
    if (rand() < 0.04) { r = 0.83; g = 1.0; b = 0.23; }
    colors[p * 3] = r;
    colors[p * 3 + 1] = g;
    colors[p * 3 + 2] = b;

    sizes[p] = 1.15 + rand() * 0.9 + e * 0.6;
    seeds[p] = rand();
  }

  return { count, positions, colors, sizes, seeds, width: pw, height: ph };
}
