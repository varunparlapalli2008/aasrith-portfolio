import type { PortfolioProject, ProjectCategory } from '../data/portfolioData';

export interface Point2D {
  x: number;
  y: number;
}

export interface ContactFormValues {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

/**
 * Clamp a numeric value to [min, max].
 */
export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Compute normalized scroll progress in [0, 1] for an element's viewport passage.
 * When rectTop === startY -> 0; when rectTop === endY -> 1.
 */
export function computeScrollProgress(rectTop: number, startY: number, endY: number): number {
  if (startY === endY) return 0;
  return clamp((startY - rectTop) / (startY - endY), 0, 1);
}

/**
 * Filter projects by category. Returns all projects when category === 'All'.
 */
export function filterProjects(
  projects: PortfolioProject[],
  category: ProjectCategory
): PortfolioProject[] {
  if (category === 'All') return projects;
  return projects.filter((p) => p.category === category);
}

/**
 * Return the next project cyclically for seamless Case Study chaining.
 */
export function getNextProject(
  projects: PortfolioProject[],
  currentSlug: string
): PortfolioProject | null {
  if (projects.length === 0) return null;
  const idx = projects.findIndex((p) => p.slug === currentSlug);
  if (idx === -1) return projects[0];
  return projects[(idx + 1) % projects.length];
}

/**
 * Accumulates or resets the normalized [0, 1] handoff charge when a visitor
 * scrolls past the end of a Case Study rail to automatically open the next project.
 */
export function computeHandoffCharge(
  currentCharge: number,
  forwardDelta: number,
  threshold = 260
): number {
  if (threshold <= 0) return 1;
  if (forwardDelta < 0) return 0;
  return clamp(currentCharge + forwardDelta / threshold, 0, 1);
}

/**
 * Frame-rate-independent exponential damping for inertial scrolling and silky UI interpolation.
 */
export function dampValue(
  current: number,
  target: number,
  lambda: number,
  dt: number
): number {
  if (dt <= 0 || lambda <= 0) return current;
  const factor = 1 - Math.exp(-lambda * dt);
  const next = current + (target - current) * factor;
  return Math.abs(target - next) < 0.0005 ? target : next;
}

/**
 * Smooth quartic S-curve easing in [0, 1] for tactile pull and reveal motion.
 */
export function easeInOutQuart(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

/**
 * Deterministic PRNG (Mulberry32) so particle layouts and tests are repeatable.
 */
export function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface RectBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Compute a child zone's exact center and dimensions in the parent section's local coordinate space.
 * Prevents horizontal drift when a max-width inner grid sits inside a full-bleed canvas section.
 */
export function computeRelativeZoneCenter(
  sectionRect: RectBounds,
  zoneRect: RectBounds
): { cx: number; cy: number; width: number; height: number } {
  return {
    cx: zoneRect.left - sectionRect.left + zoneRect.width * 0.5,
    cy: zoneRect.top - sectionRect.top + zoneRect.height * 0.5,
    width: zoneRect.width,
    height: zoneRect.height,
  };
}

/**
 * Generate target particle coordinates forming thick dotted curly braces `{  }`
 * with generous interior clearance so centered typography sits cleanly inside.
 */
export function generateBraceTargets(
  count: number,
  centerX: number,
  centerY: number,
  width: number,
  height: number,
  seed = 101
): Point2D[] {
  if (count <= 0) return [];
  const rand = createSeededRandom(seed);
  const points: Point2D[] = [];
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const bandThickness = Math.max(5.5, Math.min(width, height) * 0.028);

  // Sample crisp parametric curly brace `{` / `}` with wide open inner sanctuary
  const sampleSide = (side: -1 | 1, t: number): Point2D => {
    const xInnerHook = centerX + side * (halfW * 0.56);
    const xStem = centerX + side * (halfW * 0.85);
    const xCusp = centerX + side * (halfW * 0.99);
    const yTop = centerY - halfH;
    const yBot = centerY + halfH;
    const cornerR = halfH * 0.18;

    if (t < 0.16) {
      // Top horizontal inward arm curving into outer stem
      const u = t / 0.16;
      const x = xInnerHook + (xStem - xInnerHook) * Math.sin(u * Math.PI * 0.5);
      const y = yTop + cornerR * (1 - Math.cos(u * Math.PI * 0.5));
      return { x, y };
    } else if (t < 0.42) {
      // Upper vertical stem
      const u = (t - 0.16) / 0.26;
      return {
        x: xStem,
        y: yTop + cornerR + u * (halfH - cornerR - halfH * 0.15),
      };
    } else if (t < 0.58) {
      // Crisp outward center cusp
      const u = (t - 0.42) / 0.16;
      const peak = Math.sin(u * Math.PI);
      return {
        x: xStem + (xCusp - xStem) * peak,
        y: centerY - halfH * 0.15 + u * (halfH * 0.30),
      };
    } else if (t < 0.84) {
      // Lower vertical stem
      const u = (t - 0.58) / 0.26;
      return {
        x: xStem,
        y: centerY + halfH * 0.15 + u * (halfH - cornerR - halfH * 0.15),
      };
    } else {
      // Bottom curve inward arm
      const u = (t - 0.84) / 0.16;
      const x = xStem - (xStem - xInnerHook) * (1 - Math.cos(u * Math.PI * 0.5));
      const y = yBot - cornerR + cornerR * Math.sin(u * Math.PI * 0.5);
      return { x, y };
    }
  };

  for (let i = 0; i < count; i++) {
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const t = rand();
    const base = sampleSide(side, t);
    const jitterAngle = rand() * Math.PI * 2;
    const jitterRadius = (rand() * 0.55 + rand() * 0.45) * bandThickness;
    points.push({
      x: base.x + Math.cos(jitterAngle) * jitterRadius,
      y: base.y + Math.sin(jitterAngle) * jitterRadius,
    });
  }
  return points;
}

/**
 * Generate target particle coordinates forming a symmetrical hexagonal constellation
 * of 6 dotted orbital circles framing the centered typography cleanly.
 */
export function generateRingClusterTargets(
  count: number,
  centerX: number,
  centerY: number,
  clusterRadius: number,
  seed = 202
): Point2D[] {
  if (count <= 0) return [];
  const rand = createSeededRandom(seed);
  const points: Point2D[] = [];
  const circleCount = 6;
  const subRadius = clusterRadius * 0.35;
  const ringBand = Math.max(3.5, clusterRadius * 0.036);

  for (let i = 0; i < count; i++) {
    const ringIdx = i % circleCount;
    // Start at top (-PI/2) so 6 circles form a symmetrical upright flower/hex ring
    const ringCenterAngle = -Math.PI / 2 + (ringIdx * Math.PI * 2) / circleCount;
    const cx = centerX + Math.cos(ringCenterAngle) * clusterRadius;
    const cy = centerY + Math.sin(ringCenterAngle) * clusterRadius;

    const theta = rand() * Math.PI * 2;
    const radialJitter = (rand() - 0.5) * ringBand * 2;
    const r = subRadius + radialJitter;

    points.push({
      x: cx + Math.cos(theta) * r,
      y: cy + Math.sin(theta) * r,
    });
  }
  return points;
}

/**
 * Validate the portfolio inquiry / Let's Talk form.
 */
export function validateContactForm(values: ContactFormValues): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailTrimmed = values.email.trim();
  if (!emailTrimmed) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please share a brief note about your project (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
