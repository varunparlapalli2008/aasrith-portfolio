import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolioData';
import { usePortfolio } from '../data/portfolioStore';
import {
  clamp,
  computeHandoffCharge,
  dampValue,
  easeInOutQuart,
} from '../utils/portfolioLogic';

interface CaseStudyViewProps {
  project: PortfolioProject;
  nextProject: PortfolioProject;
  onBack: () => void;
  onOpenProject: (slug: string, seamless?: boolean) => void;
}

type TransitionStage = 'idle' | 'primed' | 'entering' | 'holding' | 'revealing';

/**
 * Horizontal-scrolling color-themed case study experience with silky inertial wheel
 * glide, GPU-driven scroll-through handoff, and a 4-stage choreographed liquid
 * editorial transition between consecutive projects.
 */
export function CaseStudyView({
  project,
  nextProject,
  onBack,
  onOpenProject,
}: CaseStudyViewProps) {
  const { resolveAssetUrl } = usePortfolio();
  const railRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLElement>(null);
  const chargeBarRef = useRef<HTMLDivElement>(null);
  const chargePctRef = useRef<HTMLSpanElement>(null);
  const chargeLabelRef = useRef<HTMLSpanElement>(null);
  const railProgressBarRef = useRef<HTMLDivElement>(null);

  const [transitionStage, setTransitionStage] = useState<TransitionStage>('idle');
  const [enteringProject, setEnteringProject] = useState<PortfolioProject | null>(null);

  const stageRef = useRef<TransitionStage>('idle');
  const handoffTargetRef = useRef(0);
  const handoffVisualRef = useRef(0);
  const pullStartRef = useRef(0);
  const targetScrollRef = useRef(0);
  const smoothScrollRef = useRef(0);
  const wheelDrivenRef = useRef(false);
  const advancingRef = useRef(false);
  const timerIdsRef = useRef<number[]>([]);
  const rafSwapIdsRef = useRef<number[]>([]);

  const setStage = useCallback((stage: TransitionStage) => {
    stageRef.current = stage;
    setTransitionStage(stage);
  }, []);

  const clearScheduled = useCallback(() => {
    for (const id of timerIdsRef.current) {
      window.clearTimeout(id);
    }
    timerIdsRef.current = [];
    for (const id of rafSwapIdsRef.current) {
      window.cancelAnimationFrame(id);
    }
    rafSwapIdsRef.current = [];
  }, []);

  const syncChargeDom = useCallback(
    (visualCharge: number, nextTitle: string, accent: string, muted: string) => {
      const eased = easeInOutQuart(visualCharge);

      if (chargeBarRef.current) {
        const scale = Math.max(0.03, eased);
        chargeBarRef.current.style.transform = `scaleX(${scale.toFixed(4)})`;
      }
      if (chargePctRef.current) {
        chargePctRef.current.textContent = `${Math.round(eased * 100)}%`;
      }
      if (chargeLabelRef.current) {
        const isCharging = visualCharge > 0.04;
        chargeLabelRef.current.textContent = isCharging
          ? `Opening ${nextTitle}...`
          : 'Next Project';
        chargeLabelRef.current.style.color = isCharging ? accent : muted;
      }

      // Gentle magnetic pull on the rail & subtle lift on the portal while charging
      if (stageRef.current === 'idle') {
        if (railRef.current) {
          const pullPx = eased * 34;
          const pullScale = 1 - eased * 0.012;
          railRef.current.style.transform =
            pullPx > 0.05
              ? `translate3d(${-pullPx.toFixed(2)}px, 0, 0) scale(${pullScale.toFixed(4)})`
              : 'translate3d(0px, 0, 0) scale(1)';
        }
        if (portalRef.current) {
          const liftPx = eased * 14;
          portalRef.current.style.transform =
            liftPx > 0.05 ? `translate3d(${-liftPx.toFixed(2)}px, 0, 0)` : 'translate3d(0px, 0, 0)';
        }
      }
    },
    []
  );

  const triggerSeamlessNext = useCallback(
    (target: PortfolioProject) => {
      if (advancingRef.current) return;
      advancingRef.current = true;
      pullStartRef.current = easeInOutQuart(handoffVisualRef.current);
      handoffTargetRef.current = 1;
      handoffVisualRef.current = 1;
      wheelDrivenRef.current = false;

      if (chargeBarRef.current) {
        chargeBarRef.current.style.transform = 'scaleX(1)';
      }
      if (chargePctRef.current) {
        chargePctRef.current.textContent = '100%';
      }

      // Stage 1: Prime veil at translate3d(104%, 0, 0) with transition disabled so the
      // very first animated frame starts smoothly from offscreen right with zero jump.
      setEnteringProject(target);
      setStage('primed');

      const raf1 = window.requestAnimationFrame(() => {
        const raf2 = window.requestAnimationFrame(() => {
          // Stage 2: Smooth liquid sweep across viewport (560ms)
          setStage('entering');

          const holdTimer = window.setTimeout(() => {
            // Stage 3: Veil is now fully covering screen -> swap underlying project cleanly
            // while holding the calm editorial title card for a gentle 210ms breath.
            onOpenProject(target.slug, true);
            setStage('holding');

            if (railRef.current) {
              railRef.current.scrollLeft = 0;
            }
            targetScrollRef.current = 0;
            smoothScrollRef.current = 0;
            handoffTargetRef.current = 0;
            handoffVisualRef.current = 0;
            pullStartRef.current = 0;

            const revealTimer = window.setTimeout(() => {
              // Stage 4: Veil glides off left while new project glides gracefully in from right (720ms)
              setStage('revealing');

              const doneTimer = window.setTimeout(() => {
                setStage('idle');
                setEnteringProject(null);
                advancingRef.current = false;
              }, 740);
              timerIdsRef.current.push(doneTimer);
            }, 210);
            timerIdsRef.current.push(revealTimer);
          }, 560);
          timerIdsRef.current.push(holdTimer);
        });
        rafSwapIdsRef.current.push(raf2);
      });
      rafSwapIdsRef.current.push(raf1);
    },
    [onOpenProject, setStage]
  );

  useEffect(() => {
    return () => clearScheduled();
  }, [clearScheduled]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    rail.scrollLeft = 0;
    targetScrollRef.current = 0;
    smoothScrollRef.current = 0;
    wheelDrivenRef.current = false;
    handoffTargetRef.current = 0;
    handoffVisualRef.current = 0;

    if (railProgressBarRef.current) {
      railProgressBarRef.current.style.transform = 'scaleX(0.08)';
    }
    syncChargeDom(0, nextProject.title, project.theme.accent, project.theme.muted);

    let rafId = 0;
    let lastTs = performance.now();

    const updateRailProgressBar = (scrollLeft: number, maxScroll: number) => {
      if (!railProgressBarRef.current) return;
      const ratio = maxScroll > 0 ? clamp(scrollLeft / maxScroll, 0, 1) : 0;
      railProgressBarRef.current.style.transform = `scaleX(${Math.max(0.08, ratio).toFixed(4)})`;
    };

    const onWheel = (e: WheelEvent) => {
      if (advancingRef.current) {
        e.preventDefault();
        return;
      }

      if (window.innerWidth < 1024) {
        const doc = document.documentElement;
        const atBottom = window.scrollY + window.innerHeight >= doc.scrollHeight - 18;
        if (atBottom && e.deltaY > 0) {
          handoffTargetRef.current = computeHandoffCharge(
            handoffTargetRef.current,
            e.deltaY,
            240
          );
        } else if (e.deltaY < 0 && handoffTargetRef.current > 0) {
          handoffTargetRef.current = 0;
        }
        return;
      }

      const maxScroll = rail.scrollWidth - rail.clientWidth;
      if (maxScroll <= 0) return;

      const useVertical = Math.abs(e.deltaY) >= Math.abs(e.deltaX);
      const primaryDelta = useVertical ? e.deltaY : e.deltaX;

      if (useVertical) {
        e.preventDefault();
      }

      // Sync target if user scrolled manually via scrollbar or touch before wheeling
      if (!wheelDrivenRef.current) {
        targetScrollRef.current = rail.scrollLeft;
        smoothScrollRef.current = rail.scrollLeft;
      }
      wheelDrivenRef.current = true;

      if (useVertical) {
        targetScrollRef.current = clamp(
          targetScrollRef.current + e.deltaY * 1.15,
          0,
          maxScroll
        );
      } else {
        targetScrollRef.current = clamp(rail.scrollLeft + e.deltaX, 0, maxScroll);
      }

      const atEnd =
        targetScrollRef.current >= maxScroll - 8 && rail.scrollLeft >= maxScroll - 24;
      if (atEnd && primaryDelta > 0) {
        handoffTargetRef.current = computeHandoffCharge(
          handoffTargetRef.current,
          primaryDelta,
          260
        );
      } else if (primaryDelta < 0 && handoffTargetRef.current > 0) {
        handoffTargetRef.current = 0;
      }
    };

    const onScroll = () => {
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      updateRailProgressBar(rail.scrollLeft, maxScroll);

      // If scroll moved externally (e.g. keyboard smooth scroll, scrollbar drag, programmatic scroll)
      if (Math.abs(rail.scrollLeft - smoothScrollRef.current) > 4) {
        wheelDrivenRef.current = false;
        targetScrollRef.current = rail.scrollLeft;
        smoothScrollRef.current = rail.scrollLeft;
      }

      if (maxScroll > 0 && rail.scrollLeft < maxScroll - 40 && handoffTargetRef.current > 0) {
        handoffTargetRef.current = 0;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (advancingRef.current) return;
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      if (e.key === 'ArrowRight') {
        if (rail.scrollLeft >= maxScroll - 16) {
          triggerSeamlessNext(nextProject);
        } else {
          wheelDrivenRef.current = true;
          targetScrollRef.current = clamp(targetScrollRef.current + 560, 0, maxScroll);
        }
      } else if (e.key === 'ArrowLeft') {
        handoffTargetRef.current = 0;
        wheelDrivenRef.current = true;
        targetScrollRef.current = clamp(targetScrollRef.current - 560, 0, maxScroll);
      } else if (e.key === 'Escape') {
        onBack();
      }
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      if (advancingRef.current) return;

      const isDesktop = window.innerWidth >= 1024;
      const maxScroll = rail.scrollWidth - rail.clientWidth;

      // 1. Silky frame-rate-independent inertial wheel scroll on desktop
      if (isDesktop && wheelDrivenRef.current && maxScroll > 0) {
        const nextSmooth = dampValue(
          smoothScrollRef.current,
          targetScrollRef.current,
          10.5,
          dt
        );
        smoothScrollRef.current = nextSmooth;
        rail.scrollLeft = nextSmooth;
        updateRailProgressBar(nextSmooth, maxScroll);
        if (Math.abs(targetScrollRef.current - nextSmooth) < 0.35) {
          rail.scrollLeft = targetScrollRef.current;
          smoothScrollRef.current = targetScrollRef.current;
          wheelDrivenRef.current = false;
        }
      }

      // 2. Smooth automatic handoff glide once visitor reaches the end of the case study
      const atEnd = isDesktop
        ? maxScroll > 0 && rail.scrollLeft >= maxScroll - 10
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 10;

      if (atEnd) {
        // Gentle ~1.1s smooth build-up so the transition feels intentional & effortless
        handoffTargetRef.current = Math.min(1, handoffTargetRef.current + dt * 0.92);
      } else if (handoffTargetRef.current > 0) {
        handoffTargetRef.current = Math.max(0, handoffTargetRef.current - dt * 2.8);
      }

      const nextVisual = dampValue(
        handoffVisualRef.current,
        handoffTargetRef.current,
        11,
        dt
      );

      if (Math.abs(nextVisual - handoffVisualRef.current) > 0.0004 || nextVisual > 0) {
        handoffVisualRef.current = nextVisual;
        syncChargeDom(
          nextVisual,
          nextProject.title,
          project.theme.accent,
          project.theme.muted
        );
      }

      if (handoffVisualRef.current >= 0.985 && !advancingRef.current) {
        triggerSeamlessNext(nextProject);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    rail.addEventListener('wheel', onWheel, { passive: false });
    rail.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      rail.removeEventListener('wheel', onWheel);
      rail.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    project.slug,
    project.theme.accent,
    project.theme.muted,
    nextProject,
    onBack,
    syncChargeDom,
    triggerSeamlessNext,
  ]);

  const { theme } = project;
  const borderClass = theme.isLight ? 'border-black/12' : 'border-white/12';
  const veilProject = enteringProject ?? nextProject;

  const primedPullPx = pullStartRef.current * 34;
  const primedScale = 1 - pullStartRef.current * 0.012;

  // Choreographed GPU rail styles (NO CSS transition during 'idle' so rAF pull is 60fps silky)
  const railStyle: React.CSSProperties =
    transitionStage === 'primed'
      ? {
          transform: `translate3d(${-primedPullPx.toFixed(2)}px, 0, 0) scale(${primedScale.toFixed(4)})`,
          opacity: 1,
          transition: 'none',
          willChange: 'transform, opacity',
        }
      : transitionStage === 'entering'
        ? {
            transform: 'translate3d(-72px, 0, 0) scale(0.972)',
            opacity: 0.22,
            transition:
              'transform 560ms cubic-bezier(0.76, 0, 0.24, 1), opacity 480ms cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'transform, opacity',
          }
        : transitionStage === 'holding'
          ? {
              // Instant hidden pre-entry pose behind the opaque veil for the new project
              transform: 'translate3d(68px, 0, 0) scale(0.982)',
              opacity: 0,
              transition: 'none',
              willChange: 'transform, opacity',
            }
          : transitionStage === 'revealing'
            ? {
                // Silky choreographed glide-in synced with veil sweeping away left
                transform: 'translate3d(0px, 0, 0) scale(1)',
                opacity: 1,
                transition:
                  'transform 720ms cubic-bezier(0.22, 1, 0.36, 1) 70ms, opacity 580ms cubic-bezier(0.22, 1, 0.36, 1) 70ms',
                willChange: 'transform, opacity',
              }
            : {
                transform: 'translate3d(0px, 0, 0) scale(1)',
                opacity: 1,
                transition: 'none',
                willChange: 'transform',
              };

  // Choreographed GPU liquid editorial veil styles — zero reset jump on idle!
  const veilStyle: React.CSSProperties =
    transitionStage === 'idle'
      ? {
          backgroundColor: veilProject.theme.bg,
          color: veilProject.theme.text,
          transform: 'translate3d(104%, 0, 0)',
          visibility: 'hidden',
          transition: 'none',
        }
      : transitionStage === 'primed'
        ? {
            backgroundColor: veilProject.theme.bg,
            color: veilProject.theme.text,
            transform: 'translate3d(104%, 0, 0)',
            visibility: 'visible',
            transition: 'none',
            willChange: 'transform',
          }
        : transitionStage === 'entering' || transitionStage === 'holding'
          ? {
              backgroundColor: veilProject.theme.bg,
              color: veilProject.theme.text,
              transform: 'translate3d(0%, 0, 0)',
              visibility: 'visible',
              boxShadow: '-36px 0 96px rgba(0, 0, 0, 0.38)',
              transition: 'transform 560ms cubic-bezier(0.76, 0, 0.24, 1)',
              willChange: 'transform',
            }
          : {
              // revealing: sweeps smoothly off to the left
              backgroundColor: veilProject.theme.bg,
              color: veilProject.theme.text,
              transform: 'translate3d(-104%, 0, 0)',
              visibility: 'visible',
              boxShadow: '36px 0 96px rgba(0, 0, 0, 0.28)',
              transition: 'transform 680ms cubic-bezier(0.76, 0, 0.24, 1)',
              willChange: 'transform',
            };

  const veilTextStyle: React.CSSProperties =
    transitionStage === 'entering' || transitionStage === 'holding'
      ? {
          opacity: 1,
          transform: 'translate3d(0px, 0px, 0)',
          transition:
            'transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 140ms, opacity 400ms ease-out 140ms',
        }
      : transitionStage === 'revealing'
        ? {
            opacity: 0,
            transform: 'translate3d(-28px, 0px, 0)',
            transition: 'transform 260ms ease-in, opacity 220ms ease-in',
          }
        : {
            opacity: 0,
            transform: 'translate3d(26px, 14px, 0)',
            transition: 'none',
          };

  const veilAccentLineStyle: React.CSSProperties =
    transitionStage === 'entering' || transitionStage === 'holding'
      ? {
          backgroundColor: veilProject.theme.accent,
          transform: 'scaleX(1)',
          transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1) 190ms',
        }
      : {
          backgroundColor: veilProject.theme.accent,
          transform: 'scaleX(0)',
          transition: 'none',
        };

  return (
    <div
      data-testid="case-study-view"
      data-project-slug={project.slug}
      data-transition-stage={transitionStage}
      style={{ backgroundColor: theme.bg, color: theme.text }}
      className="relative min-h-screen w-full pt-24 pb-16 lg:pb-10 lg:h-screen lg:overflow-hidden flex flex-col"
    >
      {/* Horizontal Scroll Rail on Desktop, Stacked Editorial Flow on Mobile */}
      <div
        ref={railRef}
        data-testid="case-study-rail"
        style={railStyle}
        className="flex-1 flex flex-col lg:flex-row lg:items-stretch gap-8 lg:gap-10 px-5 sm:px-10 lg:px-14 lg:overflow-x-auto lg:overflow-y-hidden no-scrollbar"
      >
        {/* Intro Editorial Metadata Column */}
        <section className="lg:w-[440px] xl:w-[480px] shrink-0 flex flex-col justify-between py-4 lg:py-8">
          <div>
            <p
              style={{ color: theme.accent }}
              className="font-mono text-[11px] uppercase tracking-[0.18em]"
            >
              {project.category} · {project.year}
            </p>
            <h1 className="mt-3 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-normal tracking-[-0.025em] leading-[1.04]">
              {project.title}
            </h1>
            <p
              style={{ color: theme.muted }}
              className="mt-4 text-[15px] leading-relaxed"
            >
              {project.summary}
            </p>

            <div className="mt-6 space-y-3.5 text-sm leading-relaxed opacity-90">
              {project.story.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className={`mt-8 pt-6 border-t ${borderClass} space-y-5`}>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p
                  style={{ color: theme.muted }}
                  className="font-mono text-[10px] uppercase tracking-[0.18em] mb-2"
                >
                  Disciplines
                </p>
                <p className="text-xs leading-relaxed">
                  {project.services.join(' · ')}
                </p>
              </div>
              <div>
                <p
                  style={{ color: theme.muted }}
                  className="font-mono text-[10px] uppercase tracking-[0.18em] mb-2"
                >
                  Stack
                </p>
                <p className="font-mono text-[11px] leading-relaxed">
                  {project.techStack.join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onBack}
                className={`btn-kinetic px-5 py-2.5 border ${borderClass} cursor-pointer`}
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All Work</span>
              </button>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`btn-kinetic px-5 py-2.5 border ${borderClass}`}
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
              <a
                href={project.liveUrl}
                target={project.liveUrl.startsWith('http') ? '_blank' : undefined}
                rel={project.liveUrl.startsWith('http') ? 'noreferrer' : undefined}
                style={{
                  backgroundColor: theme.isLight ? '#040B09' : '#F8FAFC',
                  color: theme.isLight ? '#F8FAFC' : '#040B09',
                }}
                className="btn-kinetic px-5 py-2.5"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Visual & Technical Story Slides */}
        {project.slides.map((slide, idx) => (
          <article
            key={slide.id}
            style={{ backgroundColor: theme.surface }}
            className={`lg:w-[680px] xl:w-[760px] shrink-0 rounded-[26px] border ${borderClass} overflow-hidden flex flex-col justify-between my-auto lg:h-[78vh] max-h-[680px]`}
          >
            <div className="px-6 sm:px-8 pt-6 flex items-center justify-between">
              <span
                style={{ color: theme.accent }}
                className="font-mono text-[11px] uppercase tracking-[0.18em]"
              >
                0{idx + 1} · {slide.title}
              </span>
              <span style={{ color: theme.muted }} className="font-mono text-[11px]">
                {project.slug}
              </span>
            </div>

            {slide.kind === 'image' && slide.image && (
              <div className="flex-1 mx-6 sm:mx-8 my-5 rounded-[18px] overflow-hidden bg-black/15">
                <img
                  src={resolveAssetUrl(slide.image)}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {slide.kind === 'typography-sheet' && slide.palette && (
              <div className="flex-1 px-6 sm:px-8 py-6 flex flex-col justify-center gap-6">
                <p className="font-editorial text-3xl sm:text-4xl leading-[1.15]">
                  Visual Language &amp; Chromatic Rhythm
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {slide.palette.map((swatch) => (
                    <div
                      key={swatch.hex}
                      className={`rounded-2xl overflow-hidden border ${borderClass}`}
                    >
                      <div className="h-28 w-full" style={{ backgroundColor: swatch.hex }} />
                      <div className="p-3">
                        <p className="text-xs font-medium">{swatch.name}</p>
                        <p style={{ color: theme.muted }} className="font-mono text-[10.5px] mt-0.5">
                          {swatch.hex}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {slide.kind === 'architecture' && slide.bullets && (
              <div className="flex-1 px-6 sm:px-8 py-6 flex flex-col justify-center gap-5">
                <p className="font-editorial text-3xl sm:text-4xl leading-[1.15]">
                  Engineering Notes
                </p>
                <ul className="space-y-4">
                  {slide.bullets.map((item, bIdx) => (
                    <li
                      key={bIdx}
                      className={`flex items-baseline gap-4 pb-4 border-b ${borderClass} last:border-b-0`}
                    >
                      <span
                        style={{ color: theme.accent }}
                        className="font-mono text-xs shrink-0"
                      >
                        0{bIdx + 1}
                      </span>
                      <span className="text-sm sm:text-base leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {slide.kind === 'metrics' && slide.metrics && (
              <div className="flex-1 px-6 sm:px-8 py-6 flex flex-col justify-center gap-6">
                <p className="font-editorial text-3xl sm:text-4xl leading-[1.15]">
                  Measured Impact
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {slide.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className={`p-5 rounded-2xl border ${borderClass}`}
                    >
                      <p
                        style={{ color: theme.accent }}
                        className="font-display text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums"
                      >
                        {metric.value}
                      </p>
                      <p style={{ color: theme.muted }} className="mt-2 text-xs leading-snug">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={`px-6 sm:px-8 py-5 border-t ${borderClass}`}>
              <p style={{ color: theme.muted }} className="text-xs sm:text-sm leading-relaxed">
                {slide.caption}
              </p>
            </div>
          </article>
        ))}

        {/* Seamless Auto-Advancing Next Case Study Portal */}
        <section
          ref={portalRef}
          data-testid="next-project-portal"
          style={{ willChange: 'transform' }}
          className="lg:w-[460px] shrink-0 flex flex-col justify-center my-auto py-8 lg:pr-10"
        >
          <p
            style={{ color: theme.accent }}
            className="font-mono text-[11px] uppercase tracking-[0.18em]"
          >
            Up Next · {nextProject.category}
          </p>
          <h2 className="mt-3 font-editorial text-4xl sm:text-5xl leading-[1.06]">
            {nextProject.title}
          </h2>
          <p style={{ color: theme.muted }} className="mt-3 text-sm leading-relaxed">
            {nextProject.summary}
          </p>

          {/* GPU-Composited Scroll-Through Auto-Open Progress Bar */}
          <div className="mt-7 space-y-3">
            <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.16em]">
              <span ref={chargeLabelRef} style={{ color: theme.muted }}>
                Next Project
              </span>
              <span
                ref={chargePctRef}
                style={{ color: theme.muted }}
                className="tabular-nums"
              >
                0%
              </span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-current/15 overflow-hidden">
              <div
                ref={chargeBarRef}
                data-testid="next-project-charge-bar"
                style={{
                  transform: 'scaleX(0.03)',
                  transformOrigin: 'left center',
                  backgroundColor: theme.accent,
                  willChange: 'transform',
                }}
                className="w-full h-full rounded-full"
              />
            </div>

            <button
              type="button"
              onClick={() => triggerSeamlessNext(nextProject)}
              data-testid="next-project-btn"
              style={{
                borderColor: theme.isLight ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.16)',
                color: theme.text,
              }}
              className="mt-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] px-4 py-2 rounded-full border hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span>Open Now</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Desktop Progress Bar */}
      <div className="hidden lg:flex items-center justify-end px-14 pt-4">
        <div className="w-48 h-1 rounded-full bg-current/15 overflow-hidden">
          <div
            ref={railProgressBarRef}
            style={{
              transform: 'scaleX(0.08)',
              transformOrigin: 'left center',
              backgroundColor: theme.accent,
              willChange: 'transform',
            }}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Silky Color-Matched Editorial Transition Veil */}
      <div
        aria-hidden="true"
        data-testid="case-study-transition-veil"
        style={veilStyle}
        className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-center px-6 text-center overflow-hidden"
      >
        {/* Subtle radial atmospheric depth glow matching incoming project accent */}
        <div
          style={{
            background: `radial-gradient(circle at 50% 50%, ${veilProject.theme.accent}22 0%, transparent 62%)`,
          }}
          className="absolute inset-0 pointer-events-none"
        />

        <div style={veilTextStyle} className="relative z-10 flex flex-col items-center">
          <p
            style={{ color: veilProject.theme.accent }}
            className="font-mono text-[11px] uppercase tracking-[0.24em]"
          >
            {veilProject.category} · {veilProject.year}
          </p>
          <p className="mt-3 font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] tracking-[-0.03em] leading-[1.04]">
            {veilProject.title}
          </p>
          <div
            style={veilAccentLineStyle}
            className="mt-6 w-16 h-[2px] origin-center"
          />
        </div>
      </div>
    </div>
  );
}

