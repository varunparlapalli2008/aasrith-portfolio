import { useEffect, useRef } from 'react';
import {
  applyFluidSweepImpulse,
  spawnConfettiBodies,
  stepConfettiBodies,
  updateIridescentTrail,
  type ConfettiBody,
  type IridescentTrailNode,
} from '../utils/confettiPhysics';

function drawTactileBeadOrShape(ctx: CanvasRenderingContext2D, b: ConfettiBody) {
  ctx.save();
  ctx.translate(b.x, b.y);

  const r = b.radius;

  // Glossy 3D-lit spherical beads & micro-beads (gives lush marble/pearl depth on #08090C!)
  if (b.kind === 'bead' || b.kind === 'microbead') {
    const drawR = b.kind === 'microbead' ? r * 0.92 : r * 0.88;
    ctx.beginPath();
    ctx.arc(0, 0, drawR, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();

    if (b.rimColor) {
      ctx.strokeStyle = b.rimColor;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Crisp studio top-left specular gleam so every bead feels tactile & three-dimensional
    const glossR = Math.max(1.2, drawR * 0.34);
    ctx.beginPath();
    ctx.arc(-drawR * 0.3, -drawR * 0.3, glossR, 0, Math.PI * 2);
    ctx.fillStyle =
      b.color === '#F8FAFC' || b.color === '#6EE7B7' || b.color === '#E2E8F0'
        ? 'rgba(255, 255, 255, 0.82)'
        : 'rgba(248, 250, 252, 0.44)';
    ctx.fill();

    // Subtle bottom-right shadow crescent on larger beads
    if (b.kind === 'bead' && drawR > 7.5) {
      ctx.beginPath();
      ctx.arc(0, 0, drawR * 0.92, 0.2, Math.PI * 0.85);
      ctx.strokeStyle = 'rgba(4, 5, 10, 0.28)';
      ctx.lineWidth = Math.max(1.5, drawR * 0.16);
      ctx.stroke();
    }

    ctx.restore();
    return;
  }

  ctx.rotate(b.rot);

  if (b.kind === 'ring') {
    ctx.strokeStyle = b.color;
    ctx.lineWidth = Math.max(3.0, r * 0.42);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.fillStyle = b.color;
  ctx.beginPath();

  switch (b.kind) {
    case 'bowtie': {
      const hw = r * 0.94;
      const hh = r * 0.74;
      ctx.moveTo(-hw, -hh);
      ctx.lineTo(0, 0);
      ctx.lineTo(-hw, hh);
      ctx.closePath();
      ctx.moveTo(hw, -hh);
      ctx.lineTo(0, 0);
      ctx.lineTo(hw, hh);
      ctx.closePath();
      break;
    }
    case 'oval': {
      ctx.ellipse(0, 0, r * 1.14, r * 0.66, 0, 0, Math.PI * 2);
      break;
    }
    case 'bar': {
      const bw = r * 1.62;
      const bh = r * 0.52;
      ctx.rect(-bw * 0.5, -bh * 0.5, bw, bh);
      break;
    }
    case 'triangle': {
      ctx.moveTo(0, -r * 0.98);
      ctx.lineTo(r * 0.88, r * 0.76);
      ctx.lineTo(-r * 0.88, r * 0.76);
      ctx.closePath();
      break;
    }
    case 'pentagon': {
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r * 0.92;
        const py = Math.sin(a) * r * 0.92;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'hexagon': {
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const px = Math.cos(a) * r * 0.9;
        const py = Math.sin(a) * r * 0.9;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
  }

  ctx.fill();
  if (b.rimColor) {
    ctx.strokeStyle = b.rimColor;
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws subtle luminous '+' architectural registration marks across the obsidian field.
 */
function drawRegistrationCrosshairs(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.2)';
  ctx.lineWidth = 1.1;
  const cols = width < 640 ? 3 : 6;
  const rows = 2;
  const arm = 4.5;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitterX = Math.sin(r * 7.1 + c * 3.7) * 32;
      const jitterY = Math.cos(r * 4.3 + c * 5.9) * 22;
      const cx = ((c + 0.5) / cols) * width + jitterX;
      const cy = height * (0.44 + r * 0.26) + jitterY;
      ctx.beginPath();
      ctx.moveTo(cx - arm, cy);
      ctx.lineTo(cx + arm, cy);
      ctx.moveTo(cx, cy - arm);
      ctx.lineTo(cx, cy + arm);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Renders a luminous Nocturne oil-slick liquid ribbon (icy cyan, twilight violet,
 * kinetic vermilion-coral, and pearl specular sheen) using fast layered quadratic
 * splines with additive blending on #08090C — zero blur filters, silky 60fps.
 */
function drawNocturneLiquidTrail(
  ctx: CanvasRenderingContext2D,
  nodes: IridescentTrailNode[]
) {
  if (nodes.length < 3) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';

  const strokes: IridescentTrailNode[][] = [];
  let current: IridescentTrailNode[] = [nodes[0]];
  for (let i = 1; i < nodes.length; i++) {
    const prev = nodes[i - 1];
    const curr = nodes[i];
    if (Math.hypot(curr.x - prev.x, curr.y - prev.y) > 220) {
      if (current.length >= 2) strokes.push(current);
      current = [curr];
    } else {
      current.push(curr);
    }
  }
  if (current.length >= 2) strokes.push(current);

  const traceSmoothOffset = (pts: IridescentTrailNode[], ox: number, oy: number) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x + ox, pts[0].y + oy);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) * 0.5 + ox;
      const my = (pts[i].y + pts[i + 1].y) * 0.5 + oy;
      ctx.quadraticCurveTo(pts[i].x + ox, pts[i].y + oy, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x + ox, last.y + oy);
  };

  for (let s = 0; s < strokes.length; s++) {
    const pts = strokes[s];
    const head = pts[pts.length - 1];
    const tail = pts[0];
    const avgLife = Math.max(
      0,
      Math.min(1, 1 - (head.age * 0.65 + tail.age * 0.35) / Math.max(0.1, head.maxAge))
    );
    const alpha = avgLife * avgLife * (3 - 2 * avgLife);
    if (alpha < 0.01) continue;

    const baseW = head.width * (0.68 + 0.48 * avgLife);

    // 1. Broad deep-emerald atmospheric liquid aura
    const outerGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
    outerGrad.addColorStop(0, 'rgba(6, 78, 59, 0)');
    outerGrad.addColorStop(0.45, `rgba(5, 150, 105, ${alpha * 0.16})`);
    outerGrad.addColorStop(0.8, `rgba(16, 185, 129, ${alpha * 0.18})`);
    outerGrad.addColorStop(1, `rgba(52, 211, 153, ${alpha * 0.14})`);
    ctx.strokeStyle = outerGrad;
    ctx.lineWidth = baseW * 2.15;
    traceSmoothOffset(pts, 0, 0);
    ctx.stroke();

    // 2. Signature luminous #10B981 emerald liquid edge ribbon
    const cyanGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
    cyanGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    cyanGrad.addColorStop(0.55, `rgba(16, 185, 129, ${alpha * 0.36})`);
    cyanGrad.addColorStop(1, `rgba(110, 231, 183, ${alpha * 0.26})`);
    ctx.strokeStyle = cyanGrad;
    ctx.lineWidth = baseW * 0.68;
    traceSmoothOffset(pts, -baseW * 0.22, baseW * 0.2);
    ctx.stroke();

    // 3. Deep jewel #059669 / #34D399 opposing liquid ribbon
    const emberGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
    emberGrad.addColorStop(0, 'rgba(5, 150, 105, 0)');
    emberGrad.addColorStop(0.5, `rgba(5, 150, 105, ${alpha * 0.34})`);
    emberGrad.addColorStop(0.88, `rgba(52, 211, 153, ${alpha * 0.34})`);
    emberGrad.addColorStop(1, `rgba(167, 243, 208, ${alpha * 0.22})`);
    ctx.strokeStyle = emberGrad;
    ctx.lineWidth = baseW * 0.56;
    traceSmoothOffset(pts, baseW * 0.22, -baseW * 0.18);
    ctx.stroke();

    // 4. Crisp #F8FAFC liquid-chrome specular spine
    const specGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
    specGrad.addColorStop(0, 'rgba(248, 250, 252, 0)');
    specGrad.addColorStop(0.5, `rgba(248, 250, 252, ${alpha * 0.44})`);
    specGrad.addColorStop(1, `rgba(255, 255, 255, ${alpha * 0.3})`);
    ctx.strokeStyle = specGrad;
    ctx.lineWidth = Math.max(3, baseW * 0.18);
    traceSmoothOffset(pts, -baseW * 0.04, -baseW * 0.04);
    ctx.stroke();
  }

  ctx.restore();
}

interface FooterPhysicsPileProps {
  className?: string;
}

/**
 * Full-bleed Nocturne Obsidian interactive bead & geometric physics playground
 * matched seamlessly to the portfolio's #08090C / #F4F1EA / #FF542E / #56E8FF /
 * #8E6BFF design system with 470+ 3D-lit beads and a glowing liquid trail.
 */
export function FooterPhysicsPile({ className = '' }: FooterPhysicsPileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 1440;
    let height = container.clientHeight || 760;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let bodies: ConfettiBody[] = [];
    let trailNodes: IridescentTrailNode[] = [];
    let hueClock = 190;

    const setupStage = (forceRespawn = false) => {
      const nextW = container.clientWidth || 1440;
      const nextH = container.clientHeight || 760;
      const sizeChangedSignificantly =
        Math.abs(nextW - width) > 140 || Math.abs(nextH - height) > 120;

      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      if (bodies.length === 0 || forceRespawn || sizeChangedSignificantly) {
        bodies = spawnConfettiBodies(width, height, 2026);
      }
    };

    setupStage(true);
    const ro = new ResizeObserver(() => setupStage(false));
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.04 }
    );
    io.observe(container);

    const interactiveHost =
      container.closest('footer') ?? container.parentElement ?? container;
    let lastPx = 0;
    let lastPy = 0;
    let hasLastPointer = false;

    const pushFluidTrail = (px: number, py: number, vx: number, vy: number, burst = false) => {
      const speed = Math.hypot(vx, vy);
      hueClock = (hueClock + Math.max(5, speed * 0.7)) % 360;
      trailNodes.push({
        x: px,
        y: py,
        vx: vx * 0.12,
        vy: vy * 0.12,
        age: 0,
        maxAge: burst ? 1.45 : 1.25,
        width: burst ? 66 : Math.min(58, Math.max(28, 28 + speed * 0.55)),
        hueOffset: hueClock,
      });
      if (trailNodes.length > 96) {
        trailNodes.splice(0, trailNodes.length - 96);
      }
    };

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) return;

      const vx = hasLastPointer ? px - lastPx : 0;
      const vy = hasLastPointer ? py - lastPy : 0;
      const stepDist = Math.hypot(vx, vy);

      if (hasLastPointer && stepDist > 26 && stepDist < 520) {
        const subSteps = Math.min(10, Math.ceil(stepDist / 24));
        for (let s = 1; s <= subSteps; s++) {
          const t = s / subSteps;
          const ix = lastPx + vx * t;
          const iy = lastPy + vy * t;
          pushFluidTrail(ix, iy, vx / subSteps, vy / subSteps, false);
          applyFluidSweepImpulse(
            bodies,
            ix,
            iy,
            vx / subSteps,
            vy / subSteps,
            Math.min(235, 160 + stepDist * 0.45),
            Math.min(13.0, 5.6 + stepDist * 0.09)
          );
        }
      } else {
        const strength = Math.min(14.0, 5.8 + stepDist * 0.22);
        const radius = Math.min(230, 160 + stepDist * 1.4);
        applyFluidSweepImpulse(bodies, px, py, vx, vy, radius, strength);
        pushFluidTrail(px, py, vx, vy, false);
      }

      lastPx = px;
      lastPy = py;
      hasLastPointer = true;
    };

    const handleDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      applyFluidSweepImpulse(bodies, px, py, 0, -14, 285, 17.5);
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        pushFluidTrail(
          px + Math.cos(ang) * 20,
          py + Math.sin(ang) * 20,
          Math.cos(ang) * 22,
          Math.sin(ang) * 22,
          true
        );
      }
    };

    const handleLeave = () => {
      hasLastPointer = false;
    };

    interactiveHost.addEventListener('pointermove', handleMove, { passive: true });
    interactiveHost.addEventListener('pointerdown', handleDown);
    interactiveHost.addEventListener('pointerleave', handleLeave);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isVisible) {
        lastTs = now;
        return;
      }

      const dtSec = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dtSec;

      if (!prefersReduced) {
        stepConfettiBodies(bodies, width, height, dtSec * 60, elapsed);
        trailNodes = updateIridescentTrail(trailNodes, dtSec);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Deep Emerald Tech ground matching the site theme with a subtle emerald horizon glow
      ctx.fillStyle = '#040B09';
      ctx.fillRect(0, 0, width, height);

      const bgGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.88,
        30,
        width * 0.5,
        height * 0.78,
        Math.max(width * 0.62, 520)
      );
      bgGlow.addColorStop(0, 'rgba(6, 78, 59, 0.34)');
      bgGlow.addColorStop(0.45, 'rgba(5, 150, 105, 0.12)');
      bgGlow.addColorStop(1, 'rgba(4, 11, 9, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      drawRegistrationCrosshairs(ctx, width, height);
      drawNocturneLiquidTrail(ctx, trailNodes);

      for (let i = 0; i < bodies.length; i++) {
        drawTactileBeadOrShape(ctx, bodies[i]);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      interactiveHost.removeEventListener('pointermove', handleMove);
      interactiveHost.removeEventListener('pointerdown', handleDown);
      interactiveHost.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="footer-physics-pile"
      aria-label="Interactive Nocturne bead and geometric physics playground — sweep cursor or click to scatter beads and paint glowing liquid trails"
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
