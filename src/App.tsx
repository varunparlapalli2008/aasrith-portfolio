import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  MessageCircle,
} from 'lucide-react';
import type {
  AchievementFilter,
  ProjectCategory,
} from './data/portfolioData';
import {
  isStudioRouteLocation,
  usePortfolio,
} from './data/portfolioStore';
import { StudioView } from './components/StudioView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IntroSequence } from './components/IntroSequence';
import {
  buildWhatsAppUrl,
  filterAchievements,
  filterProjects,
  getNextProject,
} from './utils/portfolioLogic';
import { ambientSound } from './utils/ambientSound';
import { HeroPebbleMonogram3D } from './components/HeroPebbleMonogram3D';
import { ScrollRibbon, ScrollRevealStatement } from './components/ScrollRibbon';
import { SelectedWorksSection } from './components/SelectedWorksSection';
import { DualParticleMorphSection } from './components/DualParticleMorphSection';
import { InteractiveMonogramLab } from './components/InteractiveMonogramLab';
import { CaseStudyView } from './components/CaseStudyView';
import { ProjectsArchiveView } from './components/ProjectsArchiveView';
import { FooterPhysicsPile } from './components/FooterPhysicsPile';
import { FreelanceServicesSection } from './components/FreelanceServicesSection';
import { ScrollDepthReveal } from './components/ScrollDepthReveal';
import { AnimatedMetricValue } from './components/AnimatedMetricValue';
import { ScrollEdgeIndicator } from './components/ScrollEdgeIndicator';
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

const ACHIEVEMENT_FILTERS: AchievementFilter[] = [
  'All',
  'Certification',
  'Award',
  'Hackathon',
  'Workshop',
];

export default function App() {
  const { content, resolveAssetUrl } = usePortfolio();
  const profile = content.profile;
  const sections = content.sections;
  const projects = content.projects;
  const experienceTimeline = content.experience;
  const achievements = content.achievements;
  const services = content.services;
  const testimonials = content.testimonials;

  const [isStudioRoute, setIsStudioRoute] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isStudioRouteLocation(window.location.pathname, window.location.hash)
      : false
  );
  const [view, setView] = useState<RouteView>('home');
  const [activeSlug, setActiveSlug] = useState<string>(projects[0]?.slug ?? '');
  const [selectedHomeCategory, setSelectedHomeCategory] = useState<ProjectCategory>('All');
  const [selectedAchievementFilter, setSelectedAchievementFilter] =
    useState<AchievementFilter>('All');
  const [transitioning, setTransitioning] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState<string | undefined>(undefined);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [emailCopied, setEmailCopied] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const syncRoute = () => {
      setIsStudioRoute(isStudioRouteLocation(window.location.pathname, window.location.hash));
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (sections.seo.pageTitle) {
      document.title = sections.seo.pageTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && sections.seo.pageDescription) {
      metaDesc.setAttribute('content', sections.seo.pageDescription);
    }
  }, [sections.seo.pageTitle, sections.seo.pageDescription]);

  const handleExitStudio = useCallback(() => {
    if (typeof window !== 'undefined') {
      const cleanUrl = window.location.pathname.replace(/\/studio\/?$/, '') || '/';
      window.history.pushState({}, '', cleanUrl);
    }
    setIsStudioRoute(false);
    setView('home');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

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
    () => projects.find((p) => p.slug === activeSlug) ?? projects[0],
    [projects, activeSlug]
  );

  const nextProject = useMemo(
    () => (activeProject ? getNextProject(projects, activeProject.slug) ?? projects[0] : undefined),
    [projects, activeProject]
  );

  const featuredProjects = useMemo(
    () => filterProjects(projects, selectedHomeCategory).slice(0, 6),
    [projects, selectedHomeCategory]
  );

  const visibleAchievements = useMemo(
    () => filterAchievements(achievements, selectedAchievementFilter),
    [achievements, selectedAchievementFilter]
  );

  const whatsappHref = useMemo(
    () =>
      buildWhatsAppUrl(
        profile.whatsappNumber,
        profile.whatsappMessage
      ),
    [profile.whatsappNumber, profile.whatsappMessage]
  );

  const resolvedAboutImage = resolveAssetUrl(profile.aboutImage);
  const resolvedResumeUrl = resolveAssetUrl(profile.resumePdfUrl);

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
    navigator.clipboard?.writeText(profile.email).catch(() => {});
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2200);
  };

  if (isStudioRoute) {
    return (
      <ErrorBoundary fallbackTitle="Studio encountered an error">
        <StudioView onExitStudio={handleExitStudio} />
      </ErrorBoundary>
    );
  }

  const isLightHeader = view === 'case-study' && Boolean(activeProject?.theme.isLight);

  return (
    <div className="min-h-screen bg-[#040B09] text-[#F8FAFC] selection:bg-[#10B981] selection:text-[#040B09]">
      <IntroSequence />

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

      {view !== 'case-study' && <ScrollEdgeIndicator progress={scrollProgress} />}

      {view === 'case-study' && activeProject && nextProject && (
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
                  letter={profile.monogram}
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
                  <div>
                    <p className="font-display text-sm font-medium text-[#F8FAFC] leading-tight">
                      {profile.fullName}
                    </p>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#10B981] mt-0.5">
                      {profile.role}
                    </p>
                  </div>

                  <h1 className="mt-5 font-editorial text-[2.85rem] sm:text-[4.15rem] lg:text-[4.65rem] font-normal tracking-[-0.03em] leading-[1.03] text-[#F8FAFC]">
                    {profile.heroHeadline.prefix}{' '}
                    <span className="italic text-[#10B981]">
                      {profile.heroHeadline.accent}
                    </span>{' '}
                    {profile.heroHeadline.suffix}
                  </h1>

                  <p className="mt-6 text-base sm:text-[17px] text-[#9EB5AE] leading-relaxed max-w-[46ch]">
                    {profile.heroLead}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleNavigateSection('selected-work')}
                      className="btn-kinetic px-7 py-3.5 bg-[#F8FAFC] text-[#040B09] cursor-pointer"
                    >
                      <span>{sections.hero.exploreCtaLabel}</span>
                      <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    {resolvedResumeUrl ? (
                      <a
                        href={resolvedResumeUrl}
                        download={profile.resumeFileName}
                        data-testid="hero-resume-download-link"
                        className="btn-kinetic px-6 py-3.5 bg-[#064E3B]/30 border border-[#10B981]/35 text-[#F8FAFC] cursor-pointer"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span>{sections.hero.resumeDownloadLabel}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setResumeOpen(true)}
                        data-testid="hero-resume-btn"
                        className="btn-kinetic px-6 py-3.5 bg-[#064E3B]/30 border border-[#10B981]/35 text-[#F8FAFC] cursor-pointer"
                      >
                        <FileText className="w-4 h-4" aria-hidden="true" />
                        <span>{sections.hero.resumeFallbackLabel}</span>
                      </button>
                    )}
                  </div>

                  <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B857D]">
                    {profile.location}
                  </p>
                </div>

                {/* Right column: borderless mobile 3D stage (desktop 3D stage renders full-bleed behind) */}
                {!isDesktop && (
                  <div className="lg:col-span-6">
                    <div className="relative w-full h-[380px] sm:h-[450px] pointer-events-auto">
                      <HeroPebbleMonogram3D
                        letter={profile.monogram}
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Architectural Metric Strip (Real-Time Animated Count-Up) */}
              <div className="mt-10 pt-7 border-t border-[#10B981]/18 grid grid-cols-2 lg:grid-cols-4 gap-8 pointer-events-auto">
                {profile.stats.map((stat, idx) => (
                  <AnimatedMetricValue
                    key={`${stat.label}-${idx}`}
                    value={stat.value}
                    label={stat.label}
                    index={idx}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* 2. ABOUT ME: SHORT INTRO + DETAILED BACKGROUND + EDITORIAL PHOTO */}
          <section
            id="about-me"
            ref={manifestoSectionRef}
            className="relative py-24 sm:py-32 border-t border-[#10B981]/15 overflow-hidden"
          >
            <ScrollRibbon variant="vermilion" containerRef={manifestoSectionRef} />

            <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                <div className="lg:col-span-7">
                  <ScrollDepthReveal variant="panel" columnIndex={0} isDesktop={isDesktop}>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10B981] mb-6">
                      {sections.about.eyebrow}
                    </p>
                    <ScrollRevealStatement
                      text={profile.aboutShortIntro}
                      highlightWords={profile.aboutHighlightWords}
                    />
                    <div className="mt-7 space-y-4">
                      {profile.aboutDetailedBackground.map((paragraph, idx) => (
                        <p
                          key={idx}
                          className="text-sm sm:text-base text-[#94ABA4] leading-relaxed max-w-[56ch]"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </ScrollDepthReveal>
                </div>

                <div className="lg:col-span-5">
                  <ScrollDepthReveal variant="panel" columnIndex={1} isDesktop={isDesktop}>
                    {(mediaRef) => (
                      <div className="group relative w-full max-w-[460px] lg:ml-auto aspect-[4/5] rounded-[26px] overflow-hidden border border-[#10B981]/22 bg-[#0A1613] shadow-[0_28px_70px_rgba(4,11,9,0.65)]">
                        <div ref={mediaRef} className="w-full h-full will-change-transform">
                          <img
                            src={resolvedAboutImage}
                            alt={`${profile.fullName} — creative engineering studio workspace`}
                            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040B09]/55 via-transparent to-[#040B09]/10"
                        />
                      </div>
                    )}
                  </ScrollDepthReveal>
                </div>
              </div>
            </div>
          </section>

          {/* 3. ASYMMETRIC EDITORIAL SHOWCASE (SELECTED WORK WITH SCROLL DEPTH & PARALLAX) */}
          <SelectedWorksSection
            projects={featuredProjects}
            totalProjectsCount={projects.length}
            categories={HOME_FILTER_CATEGORIES}
            selectedCategory={selectedHomeCategory}
            isDesktop={isDesktop}
            onSelectCategory={setSelectedHomeCategory}
            onSelectProject={handleOpenProject}
            onNavigateArchive={handleNavigateArchive}
          />

          {/* 4. DUAL-ZONE PARTICLE MORPHOGENESIS */}
          <DualParticleMorphSection
            onOpenResume={() => setResumeOpen(true)}
            onOpenContact={() => setContactOpen(true)}
          />

          {/* 5. SKILLS & STACK */}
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

          {/* 5B. CONDITIONAL FREELANCE SERVICES (Renders only when services.length > 0) */}
          <FreelanceServicesSection
            services={services}
            onRequestProposal={(serviceTitle) => {
              setContactTopic(serviceTitle);
              setContactOpen(true);
            }}
          />

          {/* 6. CRISP ICE-SLATE (#F8FAFC) EDITORIAL CONTRAST BAND: EDUCATION, EXPERIENCE & CERTIFICATIONS */}
          <section
            id="experience-journal"
            className="bg-[#F8FAFC] text-[#061310] py-24 sm:py-32"
          >
            <div className="max-w-[1360px] mx-auto px-5 sm:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                {/* Left Column: Experience Heading + Detailed Education */}
                <div className="lg:col-span-5">
                  <ScrollDepthReveal
                    variant="panel"
                    columnIndex={0}
                    isDesktop={isDesktop}
                    className="flex flex-col justify-between gap-12 h-full"
                  >
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#059669]">
                        {sections.experience.eyebrow}
                      </p>
                      <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.06] text-[#061310]">
                        {profile.experienceHeading}
                      </h2>
                      <p className="mt-4 text-sm sm:text-[15px] text-[#3B524C] leading-relaxed max-w-[42ch]">
                        {profile.approachSummary}
                      </p>
                    </div>

                    <div className="space-y-6 pt-8 border-t border-[#064E3B]/15">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#4C665E]">
                        {sections.experience.educationLabel}
                      </p>
                      <div className="space-y-6">
                        {profile.education.map((edu) => (
                          <div key={edu.id}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="font-display text-lg font-semibold text-[#061310]">
                                {edu.degree}
                              </p>
                              <span className="font-mono text-xs text-[#4C665E]">{edu.years}</span>
                            </div>
                            <p className="text-sm text-[#3B524C] mt-0.5">
                              {edu.college}
                              {edu.grade ? ` · ${edu.grade}` : ''}
                            </p>
                            {edu.achievements.length > 0 && (
                              <ul className="mt-2.5 space-y-1.5 text-xs sm:text-[13px] text-[#1E332D]">
                                {edu.achievements.map((ach, aIdx) => (
                                  <li key={`${ach}-${aIdx}`} className="flex items-baseline gap-2">
                                    <span className="text-[#059669] font-mono">—</span>
                                    <span>{ach}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </ScrollDepthReveal>
                </div>

                {/* Right Column: Experience Timeline (Jobs, Internships & Freelance) */}
                <div className="lg:col-span-7 divide-y divide-[#064E3B]/15 border-t border-b border-[#064E3B]/15">
                  {experienceTimeline.map((item) => (
                    <ScrollDepthReveal
                      key={item.id}
                      variant="subtle"
                      columnIndex={1}
                      isDesktop={isDesktop}
                    >
                      <article className="py-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#061310]">
                              {item.role}
                            </h3>
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-[#ECF3F1] text-[#059669] border border-[#064E3B]/12">
                              {item.type}
                            </span>
                          </div>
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
                          {item.highlights.map((hl, hIdx) => (
                            <li key={`${hl}-${hIdx}`} className="flex items-baseline gap-2.5">
                              <span className="text-[#059669] font-mono text-xs">·</span>
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </article>
                    </ScrollDepthReveal>
                  ))}
                </div>
              </div>

              {/* Certifications, Awards, Hackathons & Workshops */}
              {achievements.length > 0 && (
                <div className="mt-20 pt-16 border-t border-[#064E3B]/15">
                  <ScrollDepthReveal variant="subtle" columnIndex={0} isDesktop={isDesktop}>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#059669]">
                          {sections.experience.achievementsEyebrow}
                        </p>
                        <h3 className="mt-2 font-editorial text-3xl sm:text-4xl font-normal tracking-[-0.025em] text-[#061310]">
                          {sections.experience.achievementsHeading}
                        </h3>
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-2"
                        role="tablist"
                        aria-label="Filter certifications and achievements"
                      >
                        {ACHIEVEMENT_FILTERS.map((cat) => {
                          const active = selectedAchievementFilter === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setSelectedAchievementFilter(cat)}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#064E3B] text-[#F8FAFC]'
                                  : 'bg-[#ECF3F1] text-[#3B524C] hover:text-[#061310]'
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </ScrollDepthReveal>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {visibleAchievements.map((item, idx) => (
                      <ScrollDepthReveal
                        key={item.id}
                        variant="card"
                        columnIndex={idx % 2}
                        isDesktop={isDesktop}
                        resetKey={selectedAchievementFilter}
                        className="flex"
                      >
                        <article className="w-full p-6 sm:p-7 rounded-[20px] bg-[#ECF3F1] border border-[#064E3B]/12 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#059669]">
                                {item.category}
                              </span>
                              <span className="font-mono text-xs text-[#4C665E]">{item.year}</span>
                            </div>
                            <h4 className="mt-2 font-display text-lg font-semibold text-[#061310]">
                              {item.title}
                            </h4>
                            <p className="text-xs font-medium text-[#3B524C] mt-0.5">{item.issuer}</p>
                            {item.detail && (
                              <p className="mt-2.5 text-sm text-[#2A3F39] leading-relaxed">
                                {item.detail}
                              </p>
                            )}
                          </div>
                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#064E3B] hover:text-[#059669] self-start"
                            >
                              <span>View Credential</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </article>
                      </ScrollDepthReveal>
                    ))}
                  </div>
                </div>
              )}

              {/* Client & Collaborator Endorsements */}
              {testimonials.length > 0 && (
                <div className="mt-20 pt-16 border-t border-[#064E3B]/15">
                  <ScrollDepthReveal variant="subtle" columnIndex={0} isDesktop={isDesktop}>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#059669] mb-8">
                      {sections.experience.partnerNotesLabel}
                    </p>
                  </ScrollDepthReveal>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                    {testimonials.map((t, idx) => (
                      <ScrollDepthReveal
                        key={t.id}
                        variant="card"
                        columnIndex={idx % 2}
                        isDesktop={isDesktop}
                        className="flex"
                      >
                        <blockquote className="w-full p-7 sm:p-9 rounded-[24px] bg-[#ECF3F1] border border-[#064E3B]/12 flex flex-col justify-between gap-6">
                          <p className="font-editorial text-xl sm:text-2xl leading-[1.35] text-[#061310]">
                            &ldquo;{t.quote}&rdquo;
                          </p>
                          <footer className="pt-5 border-t border-[#064E3B]/12 flex flex-wrap items-end justify-between gap-4">
                            <div>
                              <p className="font-display font-semibold text-base text-[#061310]">
                                {t.name}
                              </p>
                              <p className="text-xs text-[#4C665E]">
                                {t.role}, {t.organization}
                              </p>
                            </div>
                            <span className="font-mono text-[11px] font-medium text-[#059669]">
                              {t.outcome}
                            </span>
                          </footer>
                        </blockquote>
                      </ScrollDepthReveal>
                    ))}
                  </div>
                </div>
              )}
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
                  {sections.footer.eyebrow}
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
                      <span>Copied {profile.email}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{profile.email}</span>
                    </>
                  )}
                </button>
                {whatsappHref && (
                  <>
                    <span className="text-white/20" aria-hidden="true">
                      ·
                    </span>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#34D399] hover:text-[#F8FAFC] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-5 pointer-events-auto">
                {profile.socials.map((s) => (
                  <a
                    key={`${s.label}-${s.url}`}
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
                  © {new Date().getFullYear()} {profile.fullName}
                </p>
              </div>
            </div>

            {/* Monumental Centered Interactive Headline matching Emerald Tech typography */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-start pt-5 sm:pt-7 pb-20 sm:pb-24 px-5 text-center pointer-events-none">
              <ScrollDepthReveal
                variant="panel"
                columnIndex={0}
                isDesktop={isDesktop}
                className="pointer-events-auto"
              >
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  data-testid="footer-cta-headline"
                  aria-label="Let's work together — open project inquiry drawer"
                  className="group cursor-pointer text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] rounded-xl px-4 py-2"
                >
                  <span className="block font-editorial text-[3.5rem] sm:text-[5.25rem] lg:text-[6.5rem] font-normal tracking-[-0.035em] leading-[0.98] text-[#F8FAFC] drop-shadow-[0_10px_28px_rgba(4,11,9,0.88)]">
                    <span className="relative inline-block">
                      {sections.footer.ctaLine1}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-1 h-[3px] sm:h-[4px] bg-[#F8FAFC] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                      />
                    </span>
                  </span>
                  <span className="block font-editorial italic text-[3.5rem] sm:text-[5.25rem] lg:text-[6.5rem] font-normal tracking-[-0.03em] leading-[0.98] text-[#10B981] drop-shadow-[0_10px_28px_rgba(4,11,9,0.88)]">
                    <span className="relative inline-block">
                      {sections.footer.ctaLine2}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-1 h-[3px] sm:h-[4px] bg-[#10B981] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 delay-75 ease-out"
                      />
                    </span>
                  </span>
                </button>
              </ScrollDepthReveal>
            </div>

            {/* Floating Centered Action Pills matched to Emerald Tech theme */}
            <div className="relative z-10 pb-6 sm:pb-7 px-5 flex items-center justify-center gap-3 pointer-events-none">
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="pointer-events-auto inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#10B981] hover:bg-[#34D399] text-[#040B09] shadow-[0_12px_32px_rgba(4,11,9,0.55)] font-mono text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <span>{sections.footer.primaryCta}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                data-testid="footer-back-to-top"
                className="pointer-events-auto inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#064E3B]/90 hover:bg-[#059669] text-[#F8FAFC] border border-[#10B981]/30 shadow-[0_12px_32px_rgba(4,11,9,0.55)] font-mono text-[11px] uppercase tracking-[0.16em] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <span aria-hidden="true">↑</span>
                <span>{sections.footer.backToTopLabel}</span>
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
      <ContactDrawer
        open={contactOpen}
        onClose={() => {
          setContactOpen(false);
          setContactTopic(undefined);
        }}
        initialProjectType={contactTopic}
      />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      <RouteTransitionCurtain active={transitioning} />
    </div>
  );
}
