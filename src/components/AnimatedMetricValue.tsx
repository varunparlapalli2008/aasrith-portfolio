import { useEffect, useMemo, useRef } from 'react';
import { clamp, parseStatValue } from '../utils/portfolioLogic';

interface AnimatedMetricValueProps {
  value: string;
  label: string;
  index?: number;
}

/**
 * 60fps DOM-ref driven metric counter that smoothly counts from 0 to the target
 * stat value on viewport entry with staggered cadence and subtle emerald sweep line.
 */
export function AnimatedMetricValue({ value, label, index = 0 }: AnimatedMetricValueProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const parsed = useMemo(() => parseStatValue(value), [value]);

  useEffect(() => {
    const container = containerRef.current;
    const numberEl = numberRef.current;
    const barEl = barRef.current;
    if (!container || !numberEl || !parsed.hasNumber) return;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const formatNum = (val: number, final: boolean) => {
      if (parsed.decimals > 0) {
        return (final ? parsed.target : val).toFixed(parsed.decimals);
      }
      return Math.round(final ? parsed.target : val).toString();
    };

    if (mqReduced.matches) {
      numberEl.textContent = formatNum(parsed.target, true);
      if (barEl) {
        barEl.style.transform = 'scaleX(1)';
        barEl.style.opacity = '0.28';
      }
      return;
    }

    let rafId = 0;
    let delayTimer = 0;
    let started = false;

    const runCountAnimation = () => {
      if (started) return;
      started = true;

      const durationMs = 1250 + index * 160;
      const staggerMs = 90 + index * 110;

      numberEl.textContent = formatNum(0, false);
      if (barEl) {
        barEl.style.transform = 'scaleX(0)';
        barEl.style.opacity = '0.9';
      }

      delayTimer = window.setTimeout(() => {
        const startTime = performance.now();

        const tick = (now: number) => {
          const rawT = clamp((now - startTime) / durationMs, 0, 1);
          // Cubic ease-out for crisp acceleration into a confident final landing
          const eased = 1 - Math.pow(1 - rawT, 3);
          const current = parsed.target * eased;
          const isFinal = rawT >= 1;

          numberEl.textContent = formatNum(current, isFinal);
          if (barEl) {
            barEl.style.transform = `scaleX(${eased.toFixed(4)})`;
            barEl.style.opacity = (isFinal ? 0.25 : 0.9 - rawT * 0.45).toFixed(3);
          }

          if (!isFinal) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            rafId = 0;
          }
        };

        rafId = window.requestAnimationFrame(tick);
      }, staggerMs);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runCountAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      if (delayTimer) window.clearTimeout(delayTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [index, parsed]);

  return (
    <div ref={containerRef} data-testid={`hero-stat-${index}`} className="group">
      <p
        aria-label={value}
        className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#F8FAFC] tabular-nums"
      >
        {parsed.hasNumber ? (
          <>
            {parsed.prefix}
            <span ref={numberRef}>{parsed.decimals > 0 ? (0).toFixed(parsed.decimals) : '0'}</span>
            {parsed.suffix}
          </>
        ) : (
          value
        )}
      </p>
      <div
        aria-hidden="true"
        className="mt-2 h-[1.5px] w-10 bg-[#10B981]/18 overflow-hidden rounded-full"
      >
        <div
          ref={barRef}
          style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
          className="h-full w-full bg-[#10B981] transition-opacity duration-300"
        />
      </div>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#86A199]">
        {label}
      </p>
    </div>
  );
}
