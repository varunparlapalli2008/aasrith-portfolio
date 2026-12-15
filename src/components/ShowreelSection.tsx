import { useEffect, useRef, useState } from 'react';
import { Play, X, ArrowUpRight } from 'lucide-react';
import { computeScrollProgress } from '../utils/portfolioLogic';

interface ShowreelSectionProps {
  onOpenProject: (slug: string) => void;
}

const REEL_CHAPTERS = [
  {
    id: '01',
    title: 'Velora AI — Tactile Hardware Launch',
    duration: '0:00 — 0:24',
    slug: 'velora-ai',
    image: '/src/assets/images/project_velora_ai_1797326636988.jpg',
    note: 'Scroll-synchronized lighting shifts, editorial desk cinematography, and zero-CLS asset staging.',
  },
  {
    id: '02',
    title: 'Kinetix Motion — Autonomy Showcase',
    duration: '0:24 — 0:46',
    slug: 'kinetix-motion',
    image: '/src/assets/images/project_kinetix_motion_1797326634101.jpg',
    note: 'Atmospheric WebGL skylines paired with horizontal storyboards and schematic overlays.',
  },
  {
    id: '03',
    title: 'Prism: Dream Machine — Kinetic Shards',
    duration: '0:46 — 1:10',
    slug: 'prism-kinetic',
    image: '/src/assets/images/project_prism_kinetic_1797326639126.jpg',
    note: 'Refractive glass particle dispersion timed to exhibition-grade 60fps curves.',
  },
];

/**
 * Scroll-expanding interactive craft reel stage inspired by ref3's expanding
 * media showcase, redesigned in an architectural Nocturne Editorial frame.
 */
export function ShowreelSection({ onOpenProject }: ShowreelSectionProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.95);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setScale(1);
      return;
    }

    let ticking = false;
    const update = () => {
      ticking = false;
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = computeScrollProgress(rect.top, vh * 0.92, vh * 0.16);
      setScale(0.935 + progress * 0.065);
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

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const currentChapter = REEL_CHAPTERS[activeChapter];

  return (
    <div ref={wrapperRef} className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-10 pt-10">
      <div
        style={{
          transform: `scale(${scale.toFixed(4)})`,
          transition: 'transform 100ms linear',
        }}
        className="relative w-full aspect-[16/9] sm:aspect-[21/10] rounded-[28px] overflow-hidden border border-[#10B981]/20 bg-[#0A1613] group cursor-pointer"
        onClick={() => setModalOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setModalOpen(true);
          }
        }}
        aria-label="Open 2026 Interactive Craft Reel"
      >
        <img
          src="/src/assets/images/project_kinetix_motion_1797326634101.jpg"
          alt="Interactive 2026 Craft Reel preview frame"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-85 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#040B09]/92 via-[#040B09]/25 to-[#040B09]/45"
        />

        {/* Top hairline metadata */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between text-[#F8FAFC]/80 font-mono text-[11px] uppercase tracking-[0.16em]">
          <span>Interactive Motion Anthology</span>
          <span>2024 — 2026 · 01:10</span>
        </div>

        {/* Center Play Action */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="btn-kinetic px-7 py-3.5 bg-[#F8FAFC] text-[#040B09] shadow-2xl">
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span className="font-semibold tracking-[0.06em] uppercase text-xs">
              Play Craft Reel
            </span>
          </div>
        </div>

        {/* Bottom Editorial Caption */}
        <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
          <p className="font-editorial text-xl sm:text-2xl text-[#F8FAFC] max-w-[34ch]">
            WebGL scenes, tactile typography, and kinetic product narratives.
          </p>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#10B981]">
            3 Chapters · Inspect Breakdown
          </span>
        </div>
      </div>

      {/* Showreel Chapter Breakdown Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="2026 Craft Reel Chapter Breakdown"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040B09]/92 p-4 sm:p-8"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl rounded-[28px] bg-[#0A1613] border border-[#10B981]/22 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#10B981]/15">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#94ABA4]">
                Craft Reel Breakdown · Chapter {currentChapter.id} of 0{REEL_CHAPTERS.length}
              </span>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close craft reel modal"
                className="w-9 h-9 rounded-full bg-[#064E3B]/40 hover:bg-[#059669]/50 flex items-center justify-center text-[#F8FAFC] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-[16/9] bg-[#040B09] overflow-hidden">
              <img
                src={currentChapter.image}
                alt={currentChapter.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#040B09]/92 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#10B981]">
                    {currentChapter.duration}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl sm:text-3xl text-[#F8FAFC]">
                    {currentChapter.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#B5C9C2] max-w-[52ch]">
                    {currentChapter.note}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    onOpenProject(currentChapter.slug);
                  }}
                  className="btn-kinetic px-5 py-2.5 bg-[#F8FAFC] text-[#040B09] shrink-0 cursor-pointer"
                >
                  <span>Open Case Study</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#10B981]/15">
              {REEL_CHAPTERS.map((chap, idx) => (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => setActiveChapter(idx)}
                  className={`p-4 text-left transition-colors cursor-pointer ${
                    idx === activeChapter ? 'bg-[#064E3B]/45' : 'hover:bg-[#064E3B]/20'
                  }`}
                >
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#10B981]">
                    {chap.id} · {chap.duration}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#F8FAFC] truncate">
                    {chap.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
