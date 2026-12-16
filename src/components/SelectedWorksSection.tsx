import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { PortfolioProject, ProjectCategory } from '../data/portfolioData';
import { usePortfolio } from '../data/portfolioStore';
import { ProjectCard } from './ProjectCard';
import { ScrollDepthReveal } from './ScrollDepthReveal';

interface SelectedWorksSectionProps {
  projects: PortfolioProject[];
  totalProjectsCount: number;
  categories: ProjectCategory[];
  selectedCategory: ProjectCategory;
  isDesktop: boolean;
  onSelectCategory: (category: ProjectCategory) => void;
  onSelectProject: (slug: string) => void;
  onNavigateArchive: () => void;
}

export function SelectedWorksSection({
  projects,
  totalProjectsCount,
  categories,
  selectedCategory,
  isDesktop,
  onSelectCategory,
  onSelectProject,
  onNavigateArchive,
}: SelectedWorksSectionProps) {
  const { content } = usePortfolio();
  const copy = content.sections.selectedWorks;
  const sectionRef = useRef<HTMLElement>(null);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [headerRevealed, setHeaderRevealed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPrefersReduced(mq.matches);
      if (mq.matches) setHeaderRevealed(true);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReduced || typeof IntersectionObserver === 'undefined') {
      setHeaderRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHeaderRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="selected-work"
      className="relative py-24 sm:py-32 px-5 sm:px-10 max-w-[1360px] mx-auto"
    >
      {/* Expanding Emerald Horizon Top Divider */}
      <div
        aria-hidden="true"
        style={{
          transitionProperty: 'transform, opacity',
          transitionDuration: prefersReduced ? '0ms' : '900ms',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          transform: headerRevealed ? 'scaleX(1)' : 'scaleX(0)',
          opacity: headerRevealed ? 1 : 0,
        }}
        className="absolute top-0 left-5 right-5 sm:left-10 sm:right-10 h-px bg-gradient-to-r from-[#10B981]/55 via-[#34D399]/30 to-transparent origin-left"
      />

      {/* Animated Header + Category Tabs */}
      <div
        style={{
          transitionProperty: 'opacity, transform',
          transitionDuration: prefersReduced ? '0ms' : '640ms',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          opacity: headerRevealed ? 1 : 0,
          transform: headerRevealed ? 'translate3d(0, 0, 0)' : 'translate3d(0, 24px, 0)',
        }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14"
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
            {copy.eyebrow}
          </p>
          <h2 className="mt-3 font-editorial text-4xl sm:text-5xl lg:text-[3.6rem] font-normal tracking-[-0.025em] leading-[1.06] text-[#F8FAFC]">
            {copy.heading}
          </h2>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter featured projects"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(category)}
                className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#10B981] text-[#040B09] font-semibold'
                    : 'bg-[#0A1613] text-[#94ABA4] border border-[#064E3B]/70 hover:text-[#F8FAFC] hover:border-[#10B981]/50'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Staggered Asymmetric 12-Col Rhythm (7/5 then 5/7) with Scroll Counter-Parallax */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-16 lg:gap-y-20">
        {projects.map((project, idx) => {
          const pairIndex = Math.floor(idx / 2);
          const isFirstInPair = idx % 2 === 0;
          const isWide = pairIndex % 2 === 0 ? isFirstInPair : !isFirstInPair;
          const colSpan = isWide ? 'lg:col-span-7' : 'lg:col-span-5 lg:mt-14';
          const aspect = isWide ? 'aspect-[16/10]' : 'aspect-[4/3]';

          return (
            <div key={project.slug} className={colSpan}>
              <ScrollDepthReveal
                variant="card"
                columnIndex={idx % 2}
                isDesktop={isDesktop}
                resetKey={selectedCategory}
                testId={`scroll-project-card-${project.slug}`}
              >
                {(mediaRef) => (
                  <ProjectCard
                    project={project}
                    indexLabel={`0${idx + 1}`}
                    aspectClass={aspect}
                    mediaParallaxRef={mediaRef}
                    onSelect={onSelectProject}
                  />
                )}
              </ScrollDepthReveal>
            </div>
          );
        })}
      </div>

      <ScrollDepthReveal variant="subtle" columnIndex={0} isDesktop={isDesktop}>
        <div className="mt-16 pt-10 border-t border-[#10B981]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <p className="text-sm text-[#94ABA4] max-w-[48ch]">
            {copy.footerPrompt}
          </p>
          <button
            type="button"
            onClick={onNavigateArchive}
            data-testid="view-archive-btn"
            className="btn-kinetic px-7 py-3.5 bg-[#064E3B]/30 border border-[#10B981]/35 text-[#F8FAFC] cursor-pointer self-start sm:self-auto"
          >
            <span>{copy.archiveCtaLabel} ({totalProjectsCount})</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </ScrollDepthReveal>
    </section>
  );
}
