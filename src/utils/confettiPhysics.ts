export type ConfettiShapeKind =
  | 'bead'
  | 'microbead'
  | 'bowtie'
  | 'ring'
  | 'oval'
  | 'pentagon'
  | 'hexagon'
  | 'bar'
  | 'triangle';

export interface ConfettiBody {
  x: number;
  y: number;
  restX: number;
  restY: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  radius: number;
  kind: ConfettiShapeKind;
  color: string;
  rimColor: string | null;
  phase: number;
  buoyancy: number;
}

export interface IridescentTrailNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  width: number;
  hueOffset: number;
}

// ~68% Emerald Tech cool neutrals matched to the portfolio (#040B09 / #F8FAFC / #064E3B)
export const SITE_NEUTRAL_PALETTE = [
  '#F8FAFC', // crisp ice slate white
  '#E2E8F0', // frosted cool silver
  '#94ABA4', // muted sage titanium
  '#4A6B62', // deep pine slate
  '#064E3B', // rich forest emerald
  '#0B241E', // deep emerald obsidian (paired with subtle emerald rim highlight)
] as const;

// ~32% Emerald Tech signature luminous accents (#10B981 / #059669 / #34D399 / #6EE7B7)
export const SITE_ACCENT_PALETTE = [
  '#10B981', // primary bright emerald
  '#059669', // deep vivid emerald
  '#34D399', // luminous mint emerald
  '#047857', // rich jewel emerald
  '#6EE7B7', // soft crystalline mint
  '#065F46', // deep forest highlight
] as const;

// Weighted toward tactile beads & micro-beads plus signature geometric pieces
export const CONFETTI_SHAPE_KINDS: readonly ConfettiShapeKind[] = [
  'bead',
  'bead',
  'bead',
  'microbead',
  'microbead',
  'ring',
  'bowtie',
  'oval',
  'pentagon',
  'hexagon',
  'bar',
  'triangle',
];

/**
 * Palette picker harmonizing the dense bead sea with the portfolio's
 * Nocturne Obsidian, Warm Ivory, Vermilion, Icy Cyan, and Twilight Violet palette.
 */
export function pickConfettiColor(index: number, roll: number): string {
  if (roll < 0.32) {
    return SITE_ACCENT_PALETTE[index % SITE_ACCENT_PALETTE.length];
  }
  return SITE_NEUTRAL_PALETTE[index % SITE_NEUTRAL_PALETTE.length];
}

/**
 * Generates a rich, abundantly packed buoyant sea of 460+ beads and geometric
 * pieces on desktop (~210 on mobile) that rises generously along the flanks and
 * laps right up around the closing headline.
 */
export function spawnConfettiBodies(
  width: number,
  height: number,
  seed = 2026
): ConfettiBody[] {
  let state = seed >>> 0;
  const rand = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  const areaScale = (width * height) / (1440 * 740);
  const count = Math.max(
    205,
    Math.min(500, Math.round(470 * Math.sqrt(Math.max(0.24, areaScale))))
  );
  const bodies: ConfettiBody[] = [];

  for (let i = 0; i < count; i++) {
    const kind = CONFETTI_SHAPE_KINDS[Math.floor(rand() * CONFETTI_SHAPE_KINDS.length)];
    const sizeRoll = rand();
    const baseRadius =
      kind === 'microbead'
        ? 4.2 + sizeRoll * 3.8
        : kind === 'bead'
          ? 7.5 + sizeRoll * 9.5
          : kind === 'bar'
            ? 8.5 + sizeRoll * 7.5
            : kind === 'ring'
              ? 9.5 + sizeRoll * 9.0
              : kind === 'bowtie'
                ? 9.0 + sizeRoll * 8.0
                : 8.0 + sizeRoll * 8.5;

    const scaleFactor = width < 640 ? 0.82 : 1.0;
    const radius = baseRadius * scaleFactor;

    const xNorm = rand();
    // Generous wave crests along left & right flanks, gentle dip right behind top headline
    const edgeFactor = Math.pow(Math.abs(xNorm - 0.5) * 2, 1.25);
    const minYFrac = 0.30 - edgeFactor * 0.14;
    const maxYFrac = 0.97;
    const depthRoll = Math.pow(rand(), 0.72);
    const restX = radius * 1.05 + xNorm * Math.max(24, width - radius * 2.1);
    const restY = height * (minYFrac + depthRoll * (maxYFrac - minYFrac));

    const color = pickConfettiColor(i, rand());
    const rimColor =
      color === '#0B241E' || color === '#064E3B' || color === '#065F46'
        ? 'rgba(52, 211, 153, 0.36)'
        : null;

    bodies.push({
      x: restX,
      y: restY,
      restX,
      restY,
      vx: (rand() - 0.5) * 0.9,
      vy: (rand() - 0.5) * 0.9,
      rot: rand() * Math.PI * 2,
      vRot: (rand() - 0.5) * 0.022,
      radius,
      kind,
      color,
      rimColor,
      phase: rand() * Math.PI * 2,
      buoyancy: 0.72 + rand() * 0.55,
    });
  }

  // Calm warm-up relaxation so all 470+ beads settle densely without harsh overlap
  for (let w = 0; w < 8; w++) {
    stepConfettiBodies(bodies, width, height, 1.0, w * 0.12, true);
  }

  return bodies;
}

/**
 * Spatial-hash accelerated buoyant liquid-suspension solver tuned for 470+ beads.
 * Tighter lush packing keeps the bead sea rich & abundant while cursor sweeps
 * carve dramatic swirling paths through the beads.
 */
export function stepConfettiBodies(
  bodies: ConfettiBody[],
  width: number,
  height: number,
  dtScale: number,
  time: number,
  warmUp = false
): void {
  const dt = Math.min(1.8, Math.max(0.25, dtScale));
  const maxSpeed = 28;

  // Soft keep-out around centered bottom action pills so labels stay effortlessly legible
  const pillX = width * 0.5;
  const pillY = height - 48;
  const pillRx = width < 640 ? 155 : 220;
  const pillRy = 42;

  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];

    const waveX = Math.sin(time * 0.8 + b.phase + b.restY * 0.0065) * 24;
    const waveY = Math.cos(time * 1.0 + b.phase * 1.25 + b.restX * 0.005) * 20;

    const targetX = b.restX + waveX;
    const targetY = b.restY + waveY;

    const springK = warmUp ? 0.015 : 0.0115 * b.buoyancy;
    b.vx += (targetX - b.x) * springK * dt;
    b.vy += (targetY - b.y) * springK * dt;

    const drag = Math.pow(0.922, dt);
    b.vx *= drag;
    b.vy *= drag;
    b.vRot = b.vRot * Math.pow(0.96, dt) + Math.sin(time * 0.65 + b.phase) * 0.0005 * dt;

    const pdx = (b.x - pillX) / pillRx;
    const pdy = (b.y - pillY) / pillRy;
    const pDistSq = pdx * pdx + pdy * pdy;
    if (pDistSq < 1.0 && pDistSq > 0.0001) {
      const pDist = Math.sqrt(pDistSq);
      const push = (1.0 - pDist) * 0.9;
      b.vx += (pdx / pDist) * push * 2.4;
      b.vy += (pdy / pDist) * push * 1.5;
    }

    const speed = Math.hypot(b.vx, b.vy);
    if (speed > maxSpeed) {
      const k = maxSpeed / speed;
      b.vx *= k;
      b.vy *= k;
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += b.vRot * dt;

    const pad = b.radius * 0.9;
    if (b.y > height - pad) {
      b.y = height - pad;
      b.vy = -Math.abs(b.vy) * 0.45;
    } else if (b.y < pad) {
      b.y = pad;
      b.vy = Math.abs(b.vy) * 0.45;
    }
    if (b.x < pad) {
      b.x = pad;
      b.vx = Math.abs(b.vx) * 0.5;
    } else if (b.x > width - pad) {
      b.x = width - pad;
      b.vx = -Math.abs(b.vx) * 0.5;
    }
  }

  // O(N) spatial-hash neighbor solver for lush, dense non-overlapping beads
  const cellSize = 42;
  const cols = Math.max(1, Math.ceil(width / cellSize));
  const rows = Math.max(1, Math.ceil(height / cellSize));
  const totalCells = cols * rows;

  const passes = warmUp ? 2 : 2;
  for (let pass = 0; pass < passes; pass++) {
    const grid: number[][] = Array.from({ length: totalCells }, () => []);

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const cx = Math.max(0, Math.min(cols - 1, Math.floor(b.x / cellSize)));
      const cy = Math.max(0, Math.min(rows - 1, Math.floor(b.y / cellSize)));
      grid[cy * cols + cx].push(i);
    }

    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      const cx = Math.max(0, Math.min(cols - 1, Math.floor(a.x / cellSize)));
      const cy = Math.max(0, Math.min(rows - 1, Math.floor(a.y / cellSize)));

      for (let oy = -1; oy <= 1; oy++) {
        const nyCell = cy + oy;
        if (nyCell < 0 || nyCell >= rows) continue;
        for (let ox = -1; ox <= 1; ox++) {
          const nxCell = cx + ox;
          if (nxCell < 0 || nxCell >= cols) continue;
          const bucket = grid[nyCell * cols + nxCell];
          for (let k = 0; k < bucket.length; k++) {
            const j = bucket[k];
            if (j <= i) continue;
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            // Tighter lush packing (1.12x) so the bead sea feels rich & teeming
            const minDist = (a.radius + b.radius) * 1.12;
            const distSq = dx * dx + dy * dy;

            if (distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq) || 0.001;
              const overlap = (minDist - dist) * 0.3;
              const nx = dx / dist;
              const ny = dy / dist;

              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;
            }
          }
        }
      }

      const pad = a.radius * 0.9;
      if (a.y > height - pad) a.y = height - pad;
      if (a.y < pad) a.y = pad;
      if (a.x < pad) a.x = pad;
      if (a.x > width - pad) a.x = width - pad;
    }
  }
}

/**
 * Applies a wide fluid wake + parting surge impulse that carves a luminous
 * liquid channel through the dense bead sea and splashes beads upward.
 */
export function applyFluidSweepImpulse(
  bodies: ConfettiBody[],
  px: number,
  py: number,
  cursorVx: number,
  cursorVy: number,
  radius: number,
  strength: number
): number {
  let affected = 0;
  const clampedVx = Math.max(-34, Math.min(34, cursorVx));
  const clampedVy = Math.max(-34, Math.min(34, cursorVy));
  const rSq = radius * radius;

  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    const dx = b.x - px;
    const dy = b.y - py;
    const distSq = dx * dx + dy * dy;
    if (distSq >= rSq) continue;

    const dist = Math.sqrt(distSq) || 1;
    const falloff = Math.pow(1 - dist / radius, 1.25);
    const nx = dx / dist;
    const ny = dy / dist;

    b.vx += (nx * strength * 1.18 + clampedVx * 0.44) * falloff;
    b.vy += (ny * strength * 1.08 + clampedVy * 0.36 - strength * 0.36) * falloff;
    b.vRot += (nx * 0.16 - ny * 0.11 + clampedVx * 0.009) * falloff;
    affected++;
  }

  return affected;
}

/**
 * Advances and prunes iridescent liquid ribbon trail nodes with gentle swirl drift.
 */
export function updateIridescentTrail(
  nodes: IridescentTrailNode[],
  dtSec: number
): IridescentTrailNode[] {
  const safeDt = Math.max(0, Math.min(0.1, dtSec));
  const next: IridescentTrailNode[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const age = n.age + safeDt;
    if (age < n.maxAge) {
      next.push({
        ...n,
        x: n.x + n.vx * safeDt * 22,
        y: n.y + n.vy * safeDt * 22,
        vx: n.vx * 0.93,
        vy: n.vy * 0.93,
        age,
      });
    }
  }
  return next;
}
