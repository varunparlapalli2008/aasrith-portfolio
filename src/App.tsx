import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import {
  EXPERIENCE_TIMELINE,
  PORTFOLIO_PROFILE,
  PROJECTS,
  TESTIMONIALS,
  type ProjectCategory,
} from './data/portfolioData';
import { filterProjects, getNextProject } from './utils/portfolioLogic';
import { ambientSound } from './utils/ambientSound';
import { HeroPebbleMonogram3D } from './components/HeroPebbleMonogram3D';
import { ScrollRibbon, ScrollRevealStatement } from './components/ScrollRibbon';
import { ProjectCard } from './components/ProjectCard';
import { DualParticleMorphSection } from './components/DualParticleMorphSection';
import { InteractiveMonogramLab } from './components/InteractiveMonogramLab';
import { CaseStudyView } from './components/CaseStudyView';
import { ProjectsArchiveView } from './components/ProjectsArchiveView';
import { FooterPhysicsPile } from './components/FooterPhysicsPile';
import {
  ContactDrawer,
  MenuOverlay,
  PortfolioHeader,
  ResumeModal,
  RouteTransitionCurtain,
} from './components/PortfolioOverlays';

type RouteView = 'home' | 'archive' | 'case-study';

const HOME_FILTER_CATEGORIES: ProjectCategory[] = [
  'All',
  'Web & 3D',
  'Product Design',
  'AI & Systems',
  'Creative Code',
];

export default function App() {
  const [view, setView] = useState<RouteView>('home');
  const [activeSlug, setActiveSlug] = useState<string>(PROJECTS[0].slug);
  const [selectedHomeCategory, setSelectedHomeCategory] = useState<ProjectCategory>('All');
  const [transitioning, setTransitioning] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [emailCopied, setEmailCopied] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const manifestoSectionRef = useRef<HTMLElement>(null);
  const capabilitiesSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [view]);

  const activeProject = useMemo(
    () => PROJECTS.find((p) => p.slug === activeSlug) ?? PROJECTS[0],
    [activeSlug]
  );

  const nextProject = useMemo(
    () => getNextProject(PROJECTS, activeProject.slug) ?? PROJECTS[0],
    [activeProject.slug]
  );

  const featuredProjects = useMemo(
    () => filterProjects(PROJECTS, selectedHomeCategory).slice(0, 6),
    [selectedHomeCategory]
  );

  const runTransition = useCallback((fn: () => void) => {
    ambientSound.playTick();
    setTransitioning(true);
    window.setTimeout(() => {
      fn();
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      window.setTimeout(() => setTransitioning(false), 210);
    }, 180);
  }, []);

  const handleOpenProject = useCallback(
    (slug: string, seamless = false) => {
      if (seamless) {
        ambientSound.playTick();
        setActiveSlug(slug);
        setView('case-study');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      runTransition(() => {
        setActiveSlug(slug);
        setView('case-study');
      });
    },
    [runTransition]
  );

  const handleNavigateArchive = useCallback(() => {
    if (view === 'archive') return;
    runTransition(() => setView('archive'));
  }, [view, runTransition]);

  const handleNavigateHome = useCallback(() => {
    if (view === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    runTransition(() => setView('home'));
  }, [view, runTransition]);

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      if (view !== 'home') {
        runTransition(() => {
          setView('home');
          window.setTimeout(() => {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
          }, 260);
        });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [view, runTransition]
  );

  const handleToggleSound = () => {
    const next = ambientSound.toggle();
    setSoundEnabled(next);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PORTFOLIO_PROFILE.email).catch(() => {});
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2200);
  };

  const isLightHeader = view === 'case-study' && activeProject.theme.isLight;

  return (
    <div className="min-h-screen bg-[#040B09] text-[#F8FAFC] selection:bg-[#10B981] selection:text-[#040B09]">
      <PortfolioHeader
        view={view}
        scrollProgress={scrollProgress}
        isLightHeader={isLightHeader}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onNavigateHome={handleNavigateHome}
        onNavigateSection={handleNavigateSection}
        onNavigateArchive={handleNavigateArchive}
        onOpenContact={() => setContactOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
        onBackFromCase={handleNavigateArchive}
      />

      {view === 'case-study' && (
        <main>
          <CaseStudyView
            project={activeProject}
            nextProject={nextProject}
            onBack={handleNavigateArchive}
            onOpenProject={handleOpenProject}
          />
        </main>
      )}

      {view === 'archive' && (
        <main>
          <ProjectsArchiveView
            onSelectProject={handleOpenProject}
            onBackHome={handleNavigateHome}
          />
        </main>
      )}

      {view === 'home' && (
        <main>
          {/* 1. HERO: Full-Bleed Seamless 3D Emerald Pebble Monogram Stage + Editorial Typography */}
          <section className="relative w-full overflow-hidden bg-[#040B09] pt-24 sm:pt-28 pb-14 sm:pb-20">
            {/* Full-bleed seamless 3D WebGL stage on desktop (zero box, zero border) */}
            {isDesktop && (
              <div className="absolute inset-0 z-0">
                <HeroPebbleMonogram3D
                  letter="D"
                  className="w-full h-full"
                />
                {/* Soft edge gradient on far-left so Hero typography retains crisp contrast with zero seam */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[46%] bg-gradient-to-r from-[#040B09] via-[#040B09]/72 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040B09] to-transparent"
                />
              </div>
            )}

            <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-10 pointer-events-none">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center lg:min-h-[545px]">
                <div className="lg:col-span-6 flex flex-col items-start pointer-events-auto">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
                    {PORTFOLIO_PROFILE.fullName} · {PORTFOLIO_PROFILE.role}
                  </p>

                  <h1 className="mt-5 font-editorial text-[2.85rem] sm:text-[4.15rem] lg:text-[4.65rem] font-normal tracking-[-0.03em] leading-[1.03] text-[#F8FAFC]">
                    Designing <span className="italic text-[#10B981]">tactile</span> software that moves with intent.
                  </h1>

                  <p className="mt-6 text-base sm:text-[17px] text-[#9EB5AE] leading-relaxed max-w-[46ch]">
                    {PORTFOLIO_PROFILE.heroLead}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => handleNavigateSection('selected-work')}
                      className="btn-kinetic px-7 py-3.5 bg-[#F8FAFC] text-[#040B09] cursor-pointer"
                    >
                      <span>Explore Selected Work</span>
                      <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setResumeOpen(true)}
                      data-testid="hero-resume-btn"
                      className="btn-kinetic px-6 py-3.5 bg-[#064E3B]/30 border border-[#10B981]/35 text-[#F8FAFC] cursor-pointer"
                    >
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      <span>Resume / CV</span>
                    </button>
                  </div>

                  <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B857D]">
                    {PORTFOLIO_PROFILE.location}
                  </p>
                </div>

                {/* Right column: borderless mobile 3D stage (desktop 3D stage renders full-bleed behind) */}
                {!isDesktop && (
                  <div className="lg:col-span-6">
                    <div className="relative w-full h-[380px] sm:h-[450px] pointer-events-auto">
                      <HeroPebbleMonogram3D
                        letter="D"
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Architectural Metric Strip */}
              <div className="mt-10 pt-7 border-t border-[#10B981]/18 grid grid-cols-2 lg:grid-cols-4 gap-8 pointer-events-auto">
                {PORTFOLIO_PROFILE.stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#F8FAFC] tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#86A199]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 2. SCROLL-CHOREOGRAPHED MANIFESTO + EDITORIAL STUDIO IMAGE */}
          <section
            ref={manifestoSectionRef}
            className="relative py-24 sm:py-32 border-t border-[#10B981]/15 overflow-hidden"
          >
            <ScrollRibbon variant="vermilion" containerRef={manifestoSectionRef} />

            <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                <div className="lg:col-span-7">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10B981] mb-6">
                    Engineering Philosophy
                  </p>
                  <ScrollRevealStatement
                    text="Every great digital product is remembered by how effortlessly it responds — pairing kinetic WebGL storytelling, crisp typography, and resilient engineering into one cohesive craft."
                    highlightWords={['kinetic', 'storytelling,', 'cohesive']}
                  />
                  <p className="mt-7 text-sm sm:text-base text-[#94ABA4] leading-relaxed max-w-[54ch]">
                    {PORTFOLIO_PROFILE.philosophyBody1}
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="group relative w-full max-w-[460px] lg:ml-auto aspect-[4/5] rounded-[26px] overflow-hidden border border-[#10B981]/22 bg-[#0A1613] shadow-[0_28px_70px_rgba(4,11,9,0.65)]">
                    <img
                      src={PORTFOLIO_PROFILE.philosophyImage}
                      alt={`${PORTFOLIO_PROFILE.fullName} — creative engineering studio workspace`}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040B09]/55 via-transparent to-[#040B09]/10"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. ASYMMETRIC EDITORIAL SHOWCASE (SELECTED WORK) */}
          <section
            id="selected-work"
            className="py-24 sm:py-32 px-5 sm:px-10 max-w-[1360px] mx-auto border-t border-[#10B981]/15"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
                  Selected Works · 2025 — 2026
                </p>
                <h2 className="mt-3 font-editorial text-4xl sm:text-5xl lg:text-[3.6rem] font-normal tracking-[-0.025em] leading-[1.06] text-[#F8FAFC]">
                  Products &amp; Spatial Builds
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter featured projects">
                {HOME_FILTER_CATEGORIES.map((category) => {
                  const active = selectedHomeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedHomeCategory(category)}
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

            {/* Staggered Asymmetric 12-Col Rhythm (7/5 then 5/7) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-14">
              {featuredProjects.map((project, idx) => {
                const pairIndex = Math.floor(idx / 2);
                const isFirstInPair = idx % 2 === 0;
                const isWide = pairIndex % 2 === 0 ? isFirstInPair : !isFirstInPair;
                const colSpan = isWide ? 'lg:col-span-7' : 'lg:col-span-5 lg:mt-14';
                const aspect = isWide ? 'aspect-[16/10]' : 'aspect-[4/3]';

                return (
                  <div key={project.slug} className={colSpan}>
                    <ProjectCard
                      project={project}
                      indexLabel={`0${idx + 1}`}
                      aspectClass={aspect}
                      onSelect={handleOpenProject}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-16 pt-10 border-t border-[#10B981]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <p className="text-sm text-[#94ABA4] max-w-[48ch]">
                Exploring more interactive studies, architectural breakdowns, and experimental WebGL builds?
              </p>
              <button
                type="button"
                onClick={handleNavigateArchive}
                data-testid="view-archive-btn"
                className="btn-kinetic px-7 py-3.5 bg-[#064E3B]/30 border border-[#10B981]/35 text-[#F8FAFC] cursor-pointer self-start sm:self-auto"
              >
                <span>Explore Full Archive ({PROJECTS.length})</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* 4. DUAL-ZONE PARTICLE MORPHOGENESIS */}
          <DualParticleMorphSection
            onOpenResume={() => setResumeOpen(true)}
            onOpenContact={() => setContactOpen(true)}
          />

          {/* 5. CAPABILITIES & CRAFT */}
          <section
            id="capabilities-lab"
            ref={capabilitiesSectionRef}
            className="relative py-24 sm:py-32 overflow-hidden"
          >
            <ScrollRibbon variant="cyan" containerRef={capabilitiesSectionRef} />
            <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-10">
              <InteractiveMonogramLab />
            </div>
          </section>

          {/* 6. CRISP ICE-SLATE (#F8FAFC) EDITORIAL CONTRAST BAND: EXPERIENCE, RECOGNITION & TESTIMONIALS */}
          <section
            id="experience-journal"
            className="bg-[#F8FAFC] text-[#061310] py-24 sm:py-32"
          >
            <div className="max-w-[1360px] mx-auto px-5 sm:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                {/* Left Column: Experience Heading + Education & Recognition */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-12">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#059669]">
                      Career &amp; Pedigree
                    </p>
                    <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.06] text-[#061310]">
                      Craft built across product teams &amp; studios.
                    </h2>
                    <p className="mt-4 text-sm sm:text-[15px] text-[#3B524C] leading-relaxed max-w-[42ch]">
                      {PORTFOLIO_PROFILE.philosophyBody2}
                    </p>
                  </div>

                  <div className="space-y-8 pt-8 border-t border-[#064E3B]/15">
                    <div>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#4C665E] mb-3">
                        Education
                      </p>
                      {PORTFOLIO_PROFILE.education.map((edu) => (
                        <div key={edu.degree}>
                          <p className="font-display text-lg font-semibold text-[#061310]">{edu.degree}</p>
                          <p className="text-sm text-[#3B524C] mt-0.5">
                            {edu.institution} · {edu.period}
                          </p>
                          <p className="font-mono text-[11px] text-[#064E3B] mt-1">{edu.honors}</p>
                        </div>
                      ))}
                    </div>

                    <div>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#4C665E] mb-3">
                        Recognition
                      </p>
                      <ul className="space-y-2 text-sm text-[#1E332D]">
                        {PORTFOLIO_PROFILE.awards.map((award) => (
                          <li key={award} className="flex items-baseline gap-2.5">
                            <span className="text-[#059669] font-mono text-xs">—</span>
                            <span>{award}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Right Column: Experience Timeline */}
                <div className="lg:col-span-7 divide-y divide-[#064E3B]/15 border-t border-b border-[#064E3B]/15">
                  {EXPERIENCE_TIMELINE.map((item) => (
                    <article key={item.id} className="py-8 first:pt-7">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#061310]">
                          {item.role}
                        </h3>
                        <span className="font-mono text-xs text-[#4C665E] tabular-nums">
                          {item.period}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11.5px] uppercase tracking-[0.12em] text-[#059669]">
                        {item.company} · {item.location}
                      </p>
                      <p className="mt-3 text-sm sm:text-[15px] text-[#334842] leading-relaxed">
                        {item.summary}
                      </p>
                      <ul className="mt-4 space-y-1.5 text-sm text-[#142621]">
                        {item.highlights.map((hl) => (
                          <li key={hl} className="flex items-baseline gap-2.5">
                            <span className="text-[#059669] font-mono text-xs">·</span>
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>

              {/* Client & Collaborator Endorsements */}
              <div className="mt-20 pt-16 border-t border-[#064E3B]/15">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#059669] mb-8">
                  Partner Notes
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                  {TESTIMONIALS.map((t) => (
                    <blockquote
                      key={t.id}
                      className="p-7 sm:p-9 rounded-[24px] bg-[#ECF3F1] border border-[#064E3B]/12 flex flex-col justify-between gap-6"
                    >
                      <p className="font-editorial text-xl sm:text-2xl leading-[1.35] text-[#061310]">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                      <footer className="pt-5 border-t border-[#064E3B]/12 flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <p className="font-display font-semibold text-base text-[#061310]">{t.name}</p>
                          <p className="text-xs text-[#4C665E]">
                            {t.role}, {t.organization}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] font-medium text-[#059669]">
                          {t.outcome}
                        </span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 7. EMERALD TECH INTERACTIVE BEAD & GEOMETRIC FOOTER PLAYGROUND */}
          <footer className="relative w-full min-h-[540px] sm:min-h-[600px] bg-[#040B09] text-[#F8FAFC] border-t border-[#10B981]/20 overflow-hidden flex flex-col justify-between">
            {/* Full-bleed interactive Emerald Tech bead sea & glowing liquid trail canvas */}
            <div className="absolute inset-0 z-0">
              <FooterPhysicsPile className="w-full h-full" />
            </div>

            {/* Top Editorial Utility Row */}
            <div className="relative z-10 w-full max-w-[1360px] mx-auto px-5 sm:px-10 pt-6 sm:pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pointer-events-none">
              <div className="flex flex-wrap items-center gap-4 pointer-events-auto">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
                  Next Chapter
                </p>
                <span className="text-white/20" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-testid="copy-email-btn"
                  className="inline-flex items-center gap-2 font-mono text-[11.5px] tracking-[0.04em] text-[#D7E6E1] hover:text-[#10B981] transition-colors cursor-pointer"
                >
                  {emailCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                      <span>Copied {PORTFOLIO_PROFILE.email}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{PORTFOLIO_PROFILE.email}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-5 pointer-events-auto">
                {PORTFOLIO_PROFILE.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#8EA8A0] hover:text-[#F8FAFC] transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
                <span className="hidden md:inline text-white/20" aria-hidden="true">
                  ·
                </span>
                <p className="hidden md:block font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B857D]">
                  © {new Date().getFullYear()} {PORTFOLIO_PROFILE.fullName}
                </p>
              </div>
            </div>

            {/* Monumental Centered Interactive Headline matching Emerald Tech typography */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-start pt-5 sm:pt-7 pb-20 sm:pb-24 px-5 text-center pointer-events-none">
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                data-testid="footer-cta-headline"
                aria-label="Let's work together — open project inquiry drawer"
                className="group pointer-events-auto cursor-pointer text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] rounded-xl px-4 py-2"
              >
                <span className="block font-editorial text-[3.5rem] sm:text-[5.25rem] lg:text-[6.5rem] font-normal tracking-[-0.035em] leading-[0.98] text-[#F8FAFC] drop-shadow-[0_10px_28px_rgba(4,11,9,0.88)]">
                  <span className="relative inline-block">
                    Let&apos;s work
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-1 h-[3px] sm:h-[4px] bg-[#F8FAFC] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                    />
                  </span>
                </span>
                <span className="block font-editorial italic text-[3.5rem] sm:text-[5.25rem] lg:text-[6.5rem] font-normal tracking-[-0.03em] leading-[0.98] text-[#10B981] drop-shadow-[0_10px_28px_rgba(4,11,9,0.88)]">
                  <span className="relative inline-block">
                    together!
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-1 h-[3px] sm:h-[4px] bg-[#10B981] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 delay-75 ease-out"
                    />
                  </span>
                </span>
              </button>
            </div>

            {/* Floating Centered Action Pills matched to Emerald Tech theme */}
            <div className="relative z-10 pb-6 sm:pb-7 px-5 flex items-center justify-center gap-3 pointer-events-none">
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="pointer-events-auto inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#10B981] hover:bg-[#34D399] text-[#040B09] shadow-[0_12px_32px_rgba(4,11,9,0.55)] font-mono text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                data-testid="footer-back-to-top"
                className="pointer-events-auto inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#064E3B]/90 hover:bg-[#059669] text-[#F8FAFC] border border-[#10B981]/30 shadow-[0_12px_32px_rgba(4,11,9,0.55)] font-mono text-[11px] uppercase tracking-[0.16em] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <span aria-hidden="true">↑</span>
                <span>Back to Top</span>
                <span aria-hidden="true">↑</span>
              </button>
            </div>
          </footer>
        </main>
      )}

      {/* Global Overlays */}
      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigateHome={handleNavigateHome}
        onNavigateSection={handleNavigateSection}
        onNavigateArchive={handleNavigateArchive}
        onOpenResume={() => setResumeOpen(true)}
        onOpenContact={() => setContactOpen(true)}
      />
      <ContactDrawer open={contactOpen} onClose={() => setContactOpen(false)} />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      <RouteTransitionCurtain active={transitioning} />
    </div>
  );
}
