import { createSeededRandom } from './portfolioLogic';

export interface SurfacePebbleSample {
  hx: number;
  hy: number;
  hz: number;
  nx: number;
  ny: number;
  nz: number;
  scale: number;
  tint: number;
  phase: number;
}

export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

export interface PeelTrailNode {
  x: number;
  y: number;
  strength: number;
  age: number;
  vx: number;
  vy: number;
}

/**
 * Uniformly samples `count` points across a triangle mesh weighted strictly
 * by triangle surface area using stratified low-discrepancy jitter so even
 * 16,000+ micro-pebbles coat front faces, bevels, and extruded rims tightly.
 */
export function sampleTriangleSurfacePoints(
  positionArray: ArrayLike<number>,
  normalArray: ArrayLike<number> | null,
  indexArray: ArrayLike<number> | null,
  count: number,
  seed = 777
): SurfacePebbleSample[] {
  if (count <= 0) return [];
  const triCount = indexArray
    ? Math.floor(indexArray.length / 3)
    : Math.floor(positionArray.length / 9);
  if (triCount <= 0) return [];

  const rand = createSeededRandom(seed);
  const cdf = new Float64Array(triCount);
  let totalArea = 0;

  for (let t = 0; t < triCount; t++) {
    const i0 = (indexArray ? indexArray[t * 3] : t * 3) * 3;
    const i1 = (indexArray ? indexArray[t * 3 + 1] : t * 3 + 1) * 3;
    const i2 = (indexArray ? indexArray[t * 3 + 2] : t * 3 + 2) * 3;

    const ax = positionArray[i0];
    const ay = positionArray[i0 + 1];
    const az = positionArray[i0 + 2];

    const abx = positionArray[i1] - ax;
    const aby = positionArray[i1 + 1] - ay;
    const abz = positionArray[i1 + 2] - az;

    const acx = positionArray[i2] - ax;
    const acy = positionArray[i2 + 1] - ay;
    const acz = positionArray[i2 + 2] - az;

    const cx = aby * acz - abz * acy;
    const cy = abz * acx - abx * acz;
    const cz = abx * acy - aby * acx;
    const area = 0.5 * Math.hypot(cx, cy, cz);

    totalArea += area;
    cdf[t] = totalArea;
  }

  if (totalArea <= 1e-9) return [];

  const samples: SurfacePebbleSample[] = new Array(count);

  for (let s = 0; s < count; s++) {
    const target = ((s + rand()) / count) * totalArea;

    let lo = 0;
    let hi = triCount - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }

    const i0 = (indexArray ? indexArray[lo * 3] : lo * 3) * 3;
    const i1 = (indexArray ? indexArray[lo * 3 + 1] : lo * 3 + 1) * 3;
    const i2 = (indexArray ? indexArray[lo * 3 + 2] : lo * 3 + 2) * 3;

    const r1 = Math.sqrt(rand());
    const r2 = rand();
    const w0 = 1 - r1;
    const w1 = r1 * (1 - r2);
    const w2 = r1 * r2;

    const hx = positionArray[i0] * w0 + positionArray[i1] * w1 + positionArray[i2] * w2;
    const hy = positionArray[i0 + 1] * w0 + positionArray[i1 + 1] * w1 + positionArray[i2 + 1] * w2;
    const hz = positionArray[i0 + 2] * w0 + positionArray[i1 + 2] * w1 + positionArray[i2 + 2] * w2;

    let nx = 0;
    let ny = 0;
    let nz = 1;
    if (normalArray && normalArray.length >= Math.max(i0, i1, i2) + 3) {
      nx = normalArray[i0] * w0 + normalArray[i1] * w1 + normalArray[i2] * w2;
      ny = normalArray[i0 + 1] * w0 + normalArray[i1 + 1] * w1 + normalArray[i2 + 1] * w2;
      nz = normalArray[i0 + 2] * w0 + normalArray[i1 + 2] * w1 + normalArray[i2 + 2] * w2;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
    }

    samples[s] = {
      hx,
      hy,
      hz,
      nx,
      ny,
      nz,
      scale: 0.82 + rand() * 0.36,
      tint: rand(),
      phase: rand() * Math.PI * 2,
    };
  }

  return samples;
}

/**
 * Smooth 3D divergence-free-style swirling turbulence field that creates
 * coherent peeling ribbons of pebbles rather than chaotic static jitter.
 */
export function computeCurlForce3D(x: number, y: number, z: number, time: number): Vec3Like {
  const f = 1.15;
  const px = x * f;
  const py = y * f;
  const pz = z * f;
  const t = time * 1.6;

  const fx =
    Math.sin(py * 1.4 + t) * Math.cos(pz * 1.2 - t * 0.7) +
    0.5 * Math.cos(py * 2.3 - px * 0.9 + t * 1.3);
  const fy =
    Math.cos(px * 1.3 - t * 0.9) * Math.sin(pz * 1.5 + t * 0.6) +
    0.5 * Math.sin(px * 2.1 + py * 0.8 - t * 1.1);
  const fz =
    Math.sin(px * 1.2 + py * 1.1 + t * 0.8) * 0.85 +
    0.4 * Math.cos(py * 1.9 - t * 1.2);

  return { x: fx, y: fy, z: fz };
}

/**
 * Computes normalized ribbon peel wave strength in [0, 1] for a diagonal
 * sweeping peel front traveling across a 3D letter surface.
 */
export function computePeelWaveStrength(
  x: number,
  y: number,
  waveFront: number,
  bandWidth = 0.68
): number {
  const projected = x * 0.42 + y * 0.91;
  const dist = Math.abs(projected - waveFront);
  if (dist >= bandWidth) return 0;
  const u = 1 - dist / bandWidth;
  return u * u * (3 - 2 * u);
}

/**
 * Advances active cursor-wake peel trail nodes using frame-rate-independent
 * exponential decay so swept ribbons curl outward smoothly and drape back.
 */
export function decayPeelTrails(trails: PeelTrailNode[], dt: number, decayRate = 1.65): number {
  const decay = Math.exp(-decayRate * Math.max(0, dt));
  let maxStrength = 0;
  for (let i = 0; i < trails.length; i++) {
    const node = trails[i];
    if (node.strength > 0.002) {
      node.strength *= decay;
      node.age += dt;
      if (node.strength < 0.004) {
        node.strength = 0;
      } else if (node.strength > maxStrength) {
        maxStrength = node.strength;
      }
    }
  }
  return maxStrength;
}
