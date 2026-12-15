import { useEffect, useRef, useState } from 'react';
import { computeScrollProgress } from '../utils/portfolioLogic';

interface ScrollRibbonProps {
  variant: 'vermilion' | 'cyan';
  containerRef: React.RefObject<HTMLElement | null>;
}

/**
 * Scroll-choreographed sweeping kinetic ribbon styled for the Nocturne Editorial theme.
 * Draws smoothly along its spline directly in sync with vertical scroll depth.
 */
export function ScrollRibbon({ variant, containerRef }: ScrollRibbonProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const [pathLength, setPathLength] = useState(2400);
  const [progress, setProgress] = useState(0.32);

  useEffect(() => {
    if (pathRef.current) {
      setPathLength(pathRef.current.getTotalLength());
    }
  }, [variant]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(1);
      return;
    }

    let ticking = false;
    const update = () => {
      ticking = false;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const p = computeScrollProgress(rect.top, vh * 0.98, -rect.height * 0.35);
      setProgress(p);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [containerRef]);

  const dashOffset = Math.max(0, pathLength * (1 - Math.max(0.14, progress)));

  if (variant === 'vermilion') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full z-0 overflow-visible opacity-85"
      >
        <defs>
          <linearGradient id="vermilionRibbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#059669" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#064E3B" stopOpacity="0.22" />
          </linearGradient>
        </defs>
        <path
          ref={pathRef}
          d="M -90 130 C 210 40, 420 260, 620 215 C 880 155, 1080 420, 1290 365 C 1410 335, 1490 470, 1540 590"
          stroke="url(#vermilionRibbonGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 70ms linear' }}
        />
        <path
          d="M -90 158 C 210 68, 420 288, 620 243 C 880 183, 1080 448, 1290 393 C 1410 363, 1490 498, 1540 618"
          stroke="#10B981"
          strokeOpacity="0.24"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 95ms linear' }}
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 680"
      fill="none"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 w-full h-full z-0 overflow-visible opacity-70"
    >
      <defs>
        <linearGradient id="cyanRibbonGrad" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.78" />
          <stop offset="60%" stopColor="#10B981" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0.26" />
        </linearGradient>
      </defs>
      <path
        ref={pathRef}
        d="M 1520 90 C 1180 40, 960 220, 740 190 C 480 155, 290 420, -90 540"
        stroke="url(#cyanRibbonGrad)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={pathLength}
        strokeDashoffset={dashOffset}
        style={{ transition: 'stroke-dashoffset 70ms linear' }}
      />
    </svg>
  );
}

interface ScrollRevealStatementProps {
  text: string;
  highlightWords?: string[];
}

/**
 * Scroll-linked editorial manifesto where each word progressively illuminates
 * from subtle deep-emerald charcoal into crisp slate-white as the user scrolls past.
 */
export function ScrollRevealStatement({
  text,
  highlightWords = [],
}: ScrollRevealStatementProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0.55);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(1);
      return;
    }

    let ticking = false;
    const update = () => {
      ticking = false;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const p = computeScrollProgress(rect.top, vh * 0.88, vh * 0.22);
      setProgress(p);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const words = text.split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <p
      ref={ref}
      className="font-editorial text-3xl sm:text-4xl lg:text-[3.35rem] leading-[1.22] tracking-[-0.02em] text-[#F8FAFC]"
    >
      {words.map((word, idx) => {
        const clean = word.replace(/[.,—]/g, '').toLowerCase();
        const isAccent = highlightSet.has(clean);
        const wordStart = (idx / words.length) * 0.82;
        const wordEnd = wordStart + 0.18;
        const local = Math.min(1, Math.max(0, (progress - wordStart) / (wordEnd - wordStart)));
        const opacity = 0.22 + local * 0.78;
        return (
          <span
            key={`${word}-${idx}`}
            style={{ opacity }}
            className={`inline-block mr-[0.26em] transition-opacity duration-150 ${
              isAccent ? 'italic text-[#10B981]' : ''
            }`}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}
