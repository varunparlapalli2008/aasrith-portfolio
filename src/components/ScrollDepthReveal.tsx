import { useEffect, useRef, useState } from 'react';
import { clamp, computeCardScrollMotion, dampValue } from '../utils/portfolioLogic';

export type ScrollDepthVariant = 'card' | 'panel' | 'subtle';

const VARIANT_STRENGTH: Record<ScrollDepthVariant, number> = {
  card: 1.0,
  panel: 0.78,
  subtle: 0.48,
};

interface ScrollDepthRevealProps {
  children:
    | React.ReactNode
    | ((mediaRef: React.RefObject<HTMLDivElement | null>) => React.ReactNode);
  columnIndex?: number;
  variant?: ScrollDepthVariant;
  isDesktop?: boolean;
  resetKey?: string | number;
  className?: string;
  testId?: string;
}

/**
 * Shared scroll-choreographed 3D depth container used across the entire portfolio:
 * drives upward glide-in, scale zoom, dual-axis perspective swing (rotateX / rotateY),
 * differential column counter-parallax, and optional inner artwork scrub parallax at 60fps.
 */
export function ScrollDepthReveal({
  children,
  columnIndex = 0,
  variant = 'panel',
  isDesktop: isDesktopProp,
  resetKey,
  className = '',
  testId,
}: ScrollDepthRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [autoDesktop, setAutoDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncReduced = () => setPrefersReduced(mqReduced.matches);
    syncReduced();
    mqReduced.addEventListener('change', syncReduced);

    if (typeof isDesktopProp === 'undefined') {
      const mqDesktop = window.matchMedia('(min-width: 1024px)');
      const syncDesktop = () => setAutoDesktop(mqDesktop.matches);
      syncDesktop();
      mqDesktop.addEventListener('change', syncDesktop);
      return () => {
        mqReduced.removeEventListener('change', syncReduced);
        mqDesktop.removeEventListener('change', syncDesktop);
      };
    }

    return () => mqReduced.removeEventListener('change', syncReduced);
  }, [isDesktopProp]);

  const isDesktop = isDesktopProp ?? autoDesktop;
  const strength = VARIANT_STRENGTH[variant];

  useEffect(() => {
    const outer = outerRef.current;
    const media = mediaRef.current;
    if (!outer) return;

    if (prefersReduced) {
      outer.style.opacity = '1';
      outer.style.transform = '';
      if (media) media.style.transform = '';
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const measureProgress = (): number => {
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const startY = vh * 1.06;
      const endY = -Math.max(180, rect.height) * 0.72;
      return clamp((startY - rect.top) / Math.max(1, startY - endY), 0, 1);
    };

    let currentP = measureProgress();
    let targetP = currentP;

    const applyStyles = (p: number) => {
      const m = computeCardScrollMotion(p, columnIndex, isDesktop, strength);
      outer.style.opacity = m.opacity.toFixed(3);
      outer.style.transform = `perspective(950px) translate3d(0, ${m.translateY.toFixed(2)}px, 0) rotateX(${m.rotateX.toFixed(2)}deg) rotateY(${m.rotateY.toFixed(2)}deg) scale(${m.scale.toFixed(4)})`;
      if (media) {
        media.style.transform = `translate3d(0, ${m.mediaY.toFixed(2)}px, 0) scale(${m.mediaScale.toFixed(3)})`;
      }
    };

    applyStyles(currentP);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      targetP = measureProgress();
      currentP = dampValue(currentP, targetP, 11.5, dt);
      applyStyles(currentP);

      if (Math.abs(targetP - currentP) > 0.0008) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
    };
  }, [columnIndex, isDesktop, prefersReduced, strength, resetKey]);

  return (
    <div
      ref={outerRef}
      data-testid={testId}
      className={`will-change-transform ${className}`}
    >
      {typeof children === 'function' ? children(mediaRef) : children}
    </div>
  );
}
