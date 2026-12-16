import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';
import {
  computeRelativeZoneCenter,
  generateBraceTargets,
  generateRingClusterTargets,
  type Point2D,
} from '../utils/portfolioLogic';
import { ScrollDepthReveal } from './ScrollDepthReveal';

type HoverZone = 'idle' | 'left' | 'right';

interface MorphParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  size: number;
  baseAlpha: number;
  isAccent: boolean;
  phase: number;
}

interface DualParticleMorphSectionProps {
  onOpenResume: () => void;
  onOpenContact: () => void;
}

/**
 * Dual-Zone Particle Morphogenesis section in the Emerald Tech palette:
 * Hovering the Engineering side assembles symmetrical emerald & ice-white curly braces `{ }`
 * anchored precisely to the left column's DOM center; hovering the Interactive Direction side
 * morphs the same field into a symmetrical 6-circle emerald orbital halo centered on the right column.
 */
export function DualParticleMorphSection({
  onOpenResume,
  onOpenContact,
}: DualParticleMorphSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const leftZoneRef = useRef<HTMLDivElement>(null);
  const rightZoneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeZoneRef = useRef<HoverZone>('idle');
  const [activeZone, setActiveZone] = useState<HoverZone>('idle');

  const updateZone = (zone: HoverZone) => {
    activeZoneRef.current = zone;
    setActiveZone(zone);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const PARTICLE_COUNT = 820;
    let width = section.clientWidth || 1280;
    let height = section.clientHeight || 620;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let leftCenter = { cx: width * 0.25, cy: height * 0.5, width: width * 0.5, height };
    let rightCenter = { cx: width * 0.75, cy: height * 0.5, width: width * 0.5, height };

    let braceTargets: Point2D[] = [];
    let ringTargets: Point2D[] = [];
    const particles: MorphParticle[] = [];

    const rebuildTargets = () => {
      const sectionRect = section.getBoundingClientRect();
      width = sectionRect.width || section.clientWidth || 1280;
      height = sectionRect.height || section.clientHeight || 620;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const isStacked = width < 768;

      if (leftZoneRef.current) {
        leftCenter = computeRelativeZoneCenter(
          sectionRect,
          leftZoneRef.current.getBoundingClientRect()
        );
      } else {
        leftCenter = {
          cx: isStacked ? width * 0.5 : width * 0.25,
          cy: isStacked ? height * 0.25 : height * 0.5,
          width: isStacked ? width : width * 0.5,
          height: isStacked ? height * 0.5 : height,
        };
      }

      if (rightZoneRef.current) {
        rightCenter = computeRelativeZoneCenter(
          sectionRect,
          rightZoneRef.current.getBoundingClientRect()
        );
      } else {
        rightCenter = {
          cx: isStacked ? width * 0.5 : width * 0.75,
          cy: isStacked ? height * 0.75 : height * 0.5,
          width: isStacked ? width : width * 0.5,
          height: isStacked ? height * 0.5 : height,
        };
      }

      // Frame centered left typography generously inside the curly braces `{ }`
      const braceW = isStacked
        ? Math.min(leftCenter.width * 0.92, 410)
        : Math.min(leftCenter.width * 0.9, 600);
      const braceH = isStacked
        ? Math.min(leftCenter.height * 0.78, 320)
        : Math.min(leftCenter.height * 0.8, 460);
      braceTargets = generateBraceTargets(
        PARTICLE_COUNT,
        leftCenter.cx,
        leftCenter.cy,
        braceW,
        braceH,
        101
      );

      // Frame centered right typography with a balanced 6-circle orbital constellation
      const clusterR = isStacked
        ? Math.min(rightCenter.width * 0.32, rightCenter.height * 0.3, 148)
        : Math.min(rightCenter.width * 0.34, rightCenter.height * 0.36, 208);
      ringTargets = generateRingClusterTargets(
        PARTICLE_COUNT,
        rightCenter.cx,
        rightCenter.cy,
        clusterR,
        202
      );

      if (particles.length === 0) {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const hx = Math.random() * width;
          const hy = Math.random() * height;
          particles.push({
            x: hx,
            y: hy,
            vx: 0,
            vy: 0,
            homeX: hx,
            homeY: hy,
            size: 1.05 + Math.random() * 1.15,
            baseAlpha: 0.24 + Math.random() * 0.44,
            isAccent: i % 3 === 0,
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else {
        for (let i = 0; i < particles.length; i++) {
          particles[i].homeX = Math.random() * width;
          particles[i].homeY = Math.random() * height;
        }
      }
    };

    rebuildTargets();
    const ro = new ResizeObserver(rebuildTargets);
    ro.observe(section);
    if (leftZoneRef.current) ro.observe(leftZoneRef.current);
    if (rightZoneRef.current) ro.observe(rightZoneRef.current);
    window.addEventListener('resize', rebuildTargets);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(section);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let time = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      time += 0.016;
      const mode = activeZoneRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle emerald aura centered on the active zone
      if (mode === 'left' || mode === 'right') {
        const focus = mode === 'left' ? leftCenter : rightCenter;
        const glowR = Math.max(focus.width, focus.height) * 0.56;
        const grad = ctx.createRadialGradient(focus.cx, focus.cy, 0, focus.cx, focus.cy, glowR);
        grad.addColorStop(0, mode === 'left' ? 'rgba(16, 185, 129, 0.075)' : 'rgba(52, 211, 153, 0.08)');
        grad.addColorStop(0.55, 'rgba(6, 78, 59, 0.04)');
        grad.addColorStop(1, 'rgba(6, 17, 14, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      const activeTargets =
        mode === 'left' ? braceTargets : mode === 'right' ? ringTargets : null;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let tx: number;
        let ty: number;

        const isAmbientScatter = i % 9 === 0;

        if (activeTargets && !isAmbientScatter) {
          const target = activeTargets[i];
          tx = target.x + Math.sin(time * 1.35 + p.phase) * 1.4;
          ty = target.y + Math.cos(time * 1.15 + p.phase) * 1.4;
        } else {
          tx = p.homeX + Math.sin(time * 0.42 + p.phase) * 16;
          ty = p.homeY + Math.cos(time * 0.36 + p.phase * 1.3) * 12;
        }

        if (prefersReduced) {
          p.x = tx;
          p.y = ty;
        } else {
          const spring = activeTargets && !isAmbientScatter ? 0.1 : 0.032;
          const damp = activeTargets && !isAmbientScatter ? 0.77 : 0.86;
          p.vx = (p.vx + (tx - p.x) * spring) * damp;
          p.vy = (p.vy + (ty - p.y) * spring) * damp;
          p.x += p.vx;
          p.y += p.vy;
        }

        const isFormed = Boolean(activeTargets && !isAmbientScatter);
        const alpha = isFormed ? Math.min(0.95, p.baseAlpha + 0.38) : p.baseAlpha * 0.44;

        if (mode === 'left' && isFormed) {
          ctx.fillStyle = p.isAccent
            ? `rgba(16, 185, 129, ${alpha.toFixed(2)})`
            : `rgba(248, 250, 252, ${(alpha * 0.82).toFixed(2)})`;
        } else if (mode === 'right' && isFormed) {
          ctx.fillStyle = p.isAccent
            ? `rgba(52, 211, 153, ${alpha.toFixed(2)})`
            : `rgba(209, 250, 229, ${(alpha * 0.74).toFixed(2)})`;
        } else {
          ctx.fillStyle = p.isAccent
            ? `rgba(16, 185, 129, ${(alpha * 0.52).toFixed(2)})`
            : `rgba(148, 171, 164, ${(alpha * 0.52).toFixed(2)})`;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, isFormed ? p.size : p.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('resize', rebuildTargets);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="collaboration-pathways"
      data-testid="dual-particle-morph-section"
      data-active-zone={activeZone}
      onMouseLeave={() => updateZone('idle')}
      className="relative w-full bg-[#06110E] border-y border-[#10B981]/18 overflow-hidden"
    >
      {/* Full-bleed dark spring particle morphogenesis canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      <div className="relative z-10 max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-2 min-h-[580px] md:min-h-[640px]">
        {/* Left Zone: Engineering Curly Braces { } */}
        <div
          ref={leftZoneRef}
          data-testid="morph-zone-left"
          onMouseEnter={() => updateZone('left')}
          onFocus={() => updateZone('left')}
          className="flex flex-col items-center justify-center text-center px-10 py-24 md:py-28"
        >
          <ScrollDepthReveal variant="panel" columnIndex={0}>
            <div className="relative flex flex-col items-center rounded-full px-8 py-7 bg-[radial-gradient(ellipse_at_center,rgba(6,17,14,0.82)_0%,rgba(6,17,14,0.42)_62%,transparent_100%)]">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#10B981] mb-4">
                {PORTFOLIO_PROFILE.collaborationPillars.left.kicker}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.55rem] font-normal tracking-[-0.025em] leading-[1.14] text-[#F8FAFC] max-w-[14ch]">
                {PORTFOLIO_PROFILE.collaborationPillars.left.title}
              </h2>
              <p className="mt-4 text-sm text-[#94ABA4] max-w-[30ch] leading-relaxed">
                {PORTFOLIO_PROFILE.collaborationPillars.left.description}
              </p>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="btn-kinetic px-7 py-3 bg-[#F8FAFC] text-[#040B09] whitespace-nowrap cursor-pointer"
                >
                  <span>{PORTFOLIO_PROFILE.collaborationPillars.left.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </ScrollDepthReveal>
        </div>

        {/* Right Zone: Creative Direction 6-Circle Orbital Constellation */}
        <div
          ref={rightZoneRef}
          data-testid="morph-zone-right"
          onMouseEnter={() => updateZone('right')}
          onFocus={() => updateZone('right')}
          className="flex flex-col items-center justify-center text-center px-10 py-24 md:py-28 border-t md:border-t-0 md:border-l border-[#10B981]/18"
        >
          <ScrollDepthReveal variant="panel" columnIndex={1}>
            <div className="relative flex flex-col items-center rounded-full px-8 py-7 bg-[radial-gradient(ellipse_at_center,rgba(6,17,14,0.86)_0%,rgba(6,17,14,0.52)_64%,transparent_100%)]">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#34D399] mb-4">
                {PORTFOLIO_PROFILE.collaborationPillars.right.kicker}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.55rem] font-normal tracking-[-0.025em] leading-[1.14] text-[#F8FAFC] max-w-[15ch]">
                {PORTFOLIO_PROFILE.collaborationPillars.right.title}
              </h2>
              <p className="mt-4 text-sm text-[#94ABA4] max-w-[30ch] leading-relaxed">
                {PORTFOLIO_PROFILE.collaborationPillars.right.description}
              </p>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="btn-kinetic px-7 py-3 bg-[#064E3B]/55 border border-[#10B981]/40 text-[#F8FAFC] whitespace-nowrap cursor-pointer"
                >
                  <span>{PORTFOLIO_PROFILE.collaborationPillars.right.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </ScrollDepthReveal>
        </div>
      </div>
    </section>
  );
}
