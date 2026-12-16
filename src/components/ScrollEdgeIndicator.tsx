import { useCallback, useRef, useState } from 'react';
import { clamp } from '../utils/portfolioLogic';

interface ScrollEdgeIndicatorProps {
  progress: number;
}

const TRACK_HEIGHT = 180;
const THUMB_HEIGHT = 38;

/**
 * Sleek floating Emerald Tech vertical scroll rail replacing the dated OS scrollbar.
 * Supports click-to-jump, smooth pointer drag scrubbing, and keyboard navigation.
 */
export function ScrollEdgeIndicator({ progress }: ScrollEdgeIndicatorProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const clamped = clamp(progress, 0, 1);
  const travel = TRACK_HEIGHT - THUMB_HEIGHT;
  const thumbOffset = clamped * travel;

  const scrollToClientY = useCallback((clientY: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const usableTop = rect.top + THUMB_HEIGHT * 0.5;
    const usableSpan = Math.max(1, rect.height - THUMB_HEIGHT);
    const ratio = clamp((clientY - usableTop) / usableSpan, 0, 1);
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    window.scrollTo({ top: ratio * maxScroll, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    scrollToClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    scrollToClientY(e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = window.innerHeight * 0.65;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      window.scrollBy({ top: step, behavior: 'smooth' });
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      window.scrollBy({ top: -step, behavior: 'smooth' });
    }
  };

  const percent = Math.round(clamped * 100);

  return (
    <div
      data-testid="custom-scroll-rail"
      className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center gap-2.5 select-none pointer-events-none"
    >
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Page scroll position"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        style={{ height: `${TRACK_HEIGHT}px` }}
        className="group pointer-events-auto relative w-6 flex justify-center cursor-grab active:cursor-grabbing focus:outline-none"
      >
        {/* Subtle dark glass track pill so rail reads clearly over both dark and light sections */}
        <div
          aria-hidden="true"
          className="h-full w-[5px] rounded-full bg-[#064E3B]/32 border border-[#10B981]/18 backdrop-blur-sm transition-all duration-200 group-hover:w-[6px] group-hover:bg-[#064E3B]/45"
        />

        {/* Luminous Emerald Draggable Thumb */}
        <div
          aria-hidden="true"
          style={{
            height: `${THUMB_HEIGHT}px`,
            transform: `translate3d(-50%, ${thumbOffset.toFixed(1)}px, 0)`,
          }}
          className={`absolute top-0 left-1/2 w-[5px] rounded-full transition-colors duration-150 ${
            dragging
              ? 'w-[6px] bg-[#34D399] shadow-[0_0_16px_rgba(52,211,153,0.75)]'
              : 'bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.5)] group-hover:w-[6px] group-hover:bg-[#34D399]'
          }`}
        />

        {/* Quiet percentage indicator revealed on hover or drag */}
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(0, ${(thumbOffset + THUMB_HEIGHT * 0.5 - 11).toFixed(1)}px, 0)`,
          }}
          className={`absolute right-7 top-0 px-2 py-0.5 rounded-full bg-[#07110E]/92 border border-[#10B981]/25 font-mono text-[10px] text-[#34D399] tabular-nums shadow-md transition-opacity duration-150 pointer-events-none ${
            dragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {percent}%
        </span>
      </div>
    </div>
  );
}
