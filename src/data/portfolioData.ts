import type { MonogramLetter } from '../components/HeroPebbleMonogram3D';
import defaultContentJson from './portfolioContent.json';

export type ProjectCategory = 'All' | 'Web & 3D' | 'Product Design' | 'AI & Systems' | 'Creative Code';
export type ExperienceType = 'Full-Time' | 'Internship' | 'Freelance';
export type AchievementFilter = 'All' | 'Certification' | 'Award' | 'Hackathon' | 'Workshop';

export interface CaseStudySlide {
  id: string;
  kind: 'image' | 'typography-sheet' | 'architecture' | 'metrics' | 'mockup';
  title: string;
  caption: string;
  image?: string;
  accentColor?: string;
  bgTone?: string;
  bullets?: string[];
  metrics?: Array<{ value: string; label: string }>;
  palette?: Array<{ name: string; hex: string }>;
}

export interface PortfolioProject {
  slug: string;
  title: string;
  year: string;
  category: Exclude<ProjectCategory, 'All'>;
  tags: string[];
  thumbnail?: string;
  proceduralArt?: 'monogram' | 'globe' | 'kinetic-grid';
  summary: string;
  story: string[];
  services: string[];
  techStack: string[];
  links: Array<{ label: string; url: string }>;
  githubUrl?: string;
  liveUrl: string;
  theme: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    isLight: boolean;
  };
  slides: CaseStudySlide[];
}

export interface EducationItem {
  id: string;
  college: string;
  degree: string;
  years: string;
  grade?: string;
  achievements: string[];
}

export interface ExperienceItem {
  id: string;
  type: ExperienceType;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  description: string;
  items: string[];
}

export interface AchievementItem {
  id: string;
  category: Exclude<AchievementFilter, 'All'>;
  title: string;
  issuer: string;
  year: string;
  detail?: string;
  url?: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  organization: string;
  outcome: string;
}

export interface CollaborationPillar {
  kicker: string;
  title: string;
  description: string;
  ctaLabel: string;
}

export interface PortfolioProfile {
  brandMark: string;
  fullName: string;
  monogram: MonogramLetter;
  role: string;
  location: string;
  profilePhoto: string;
  email: string;
  whatsappNumber: string;
  whatsappMessage: string;
  resumePdfUrl: string;
  resumeFileName: string;
  heroHeadline: {
    prefix: string;
    accent: string;
    suffix: string;
  };
  heroLead: string;
  boldHeadlineLine1: string;
  boldHeadlineLine2: string;
  approachSummary: string;
  aboutShortIntro: string;
  aboutHighlightWords: string[];
  aboutDetailedBackground: string[];
  aboutImage: string;
  collaborationPillars: {
    left: CollaborationPillar;
    right: CollaborationPillar;
  };
  skillsHeading: string;
  skillsSummary: string;
  experienceHeading: string;
  stats: Array<{ value: string; label: string }>;
  socials: Array<{ label: string; url: string }>;
  education: EducationItem[];
}

export interface PortfolioSectionCopy {
  seo: {
    pageTitle: string;
    pageDescription: string;
  };
  nav: {
    about: string;
    work: string;
    skills: string;
    services: string;
    experience: string;
    archive: string;
    contact: string;
    menu: string;
    backToWork: string;
  };
  hero: {
    exploreCtaLabel: string;
    resumeFallbackLabel: string;
    resumeDownloadLabel: string;
  };
  about: {
    eyebrow: string;
  };
  selectedWorks: {
    eyebrow: string;
    heading: string;
    footerPrompt: string;
    archiveCtaLabel: string;
  };
  skills: {
    eyebrow: string;
  };
  services: {
    eyebrow: string;
    heading: string;
    requestProposalCta: string;
    cardCta: string;
  };
  experience: {
    eyebrow: string;
    educationLabel: string;
    achievementsEyebrow: string;
    achievementsHeading: string;
    partnerNotesLabel: string;
  };
  archive: {
    backLabel: string;
    heading: string;
    description: string;
    returnHomeLabel: string;
  };
  contact: {
    drawerEyebrow: string;
    drawerTitlePrefix: string;
    drawerTitleAccent: string;
    drawerDescription: string;
    directChannelsLabel: string;
    briefHeaderDesktop: string;
    briefHeaderMobile: string;
    submitCta: string;
    responseTimeNote: string;
    scopes: string[];
    budgets: string[];
  };
  footer: {
    eyebrow: string;
    ctaLine1: string;
    ctaLine2: string;
    primaryCta: string;
    backToTopLabel: string;
  };
}

export interface PortfolioContent {
  meta: {
    updatedAt: string;
    version: number;
  };
  profile: PortfolioProfile;
  sections: PortfolioSectionCopy;
  projects: PortfolioProject[];
  experience: ExperienceItem[];
  skills: SkillGroup[];
  achievements: AchievementItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
}

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = defaultContentJson as PortfolioContent;

export function clonePortfolioContent(content: PortfolioContent): PortfolioContent {
  return JSON.parse(JSON.stringify(content)) as PortfolioContent;
}

/**
 * Merges partial or legacy content snapshots with defaults so every nested section
 * stays safely populated even if fields are missing.
 */
export function normalizePortfolioContent(raw: Partial<PortfolioContent> | null | undefined): PortfolioContent {
  const base = clonePortfolioContent(DEFAULT_PORTFOLIO_CONTENT);
  if (!raw || typeof raw !== 'object') return base;

  const rawProfile = (raw.profile ?? {}) as Partial<PortfolioProfile>;
  const rawSections = (raw.sections ?? {}) as Partial<PortfolioSectionCopy>;

  return {
    meta: {
      updatedAt: raw.meta?.updatedAt ?? base.meta.updatedAt,
      version: typeof raw.meta?.version === 'number' ? raw.meta.version : base.meta.version,
    },
    profile: {
      ...base.profile,
      ...rawProfile,
      heroHeadline: {
        ...base.profile.heroHeadline,
        ...(rawProfile.heroHeadline ?? {}),
      },
      collaborationPillars: {
        left: {
          ...base.profile.collaborationPillars.left,
          ...(rawProfile.collaborationPillars?.left ?? {}),
        },
        right: {
          ...base.profile.collaborationPillars.right,
          ...(rawProfile.collaborationPillars?.right ?? {}),
        },
      },
      aboutHighlightWords: Array.isArray(rawProfile.aboutHighlightWords)
        ? rawProfile.aboutHighlightWords
        : base.profile.aboutHighlightWords,
      aboutDetailedBackground: Array.isArray(rawProfile.aboutDetailedBackground)
        ? rawProfile.aboutDetailedBackground
        : base.profile.aboutDetailedBackground,
      stats: Array.isArray(rawProfile.stats) ? rawProfile.stats : base.profile.stats,
      socials: Array.isArray(rawProfile.socials) ? rawProfile.socials : base.profile.socials,
      education: Array.isArray(rawProfile.education) ? rawProfile.education : base.profile.education,
    },
    sections: {
      seo: { ...base.sections.seo, ...(rawSections.seo ?? {}) },
      nav: { ...base.sections.nav, ...(rawSections.nav ?? {}) },
      hero: { ...base.sections.hero, ...(rawSections.hero ?? {}) },
      about: { ...base.sections.about, ...(rawSections.about ?? {}) },
      selectedWorks: { ...base.sections.selectedWorks, ...(rawSections.selectedWorks ?? {}) },
      skills: { ...base.sections.skills, ...(rawSections.skills ?? {}) },
      services: { ...base.sections.services, ...(rawSections.services ?? {}) },
      experience: { ...base.sections.experience, ...(rawSections.experience ?? {}) },
      archive: { ...base.sections.archive, ...(rawSections.archive ?? {}) },
      contact: {
        ...base.sections.contact,
        ...(rawSections.contact ?? {}),
        scopes: Array.isArray(rawSections.contact?.scopes)
          ? rawSections.contact.scopes
          : base.sections.contact.scopes,
        budgets: Array.isArray(rawSections.contact?.budgets)
          ? rawSections.contact.budgets
          : base.sections.contact.budgets,
      },
      footer: { ...base.sections.footer, ...(rawSections.footer ?? {}) },
    },
    projects: Array.isArray(raw.projects) ? raw.projects : base.projects,
    experience: Array.isArray(raw.experience) ? raw.experience : base.experience,
    skills: Array.isArray(raw.skills) ? raw.skills : base.skills,
    achievements: Array.isArray(raw.achievements) ? raw.achievements : base.achievements,
    services: Array.isArray(raw.services) ? raw.services : base.services,
    testimonials: Array.isArray(raw.testimonials) ? raw.testimonials : base.testimonials,
  };
}

export const PORTFOLIO_PROFILE = DEFAULT_PORTFOLIO_CONTENT.profile;
export const PORTFOLIO_SECTIONS = DEFAULT_PORTFOLIO_CONTENT.sections;
export const PROJECTS: PortfolioProject[] = DEFAULT_PORTFOLIO_CONTENT.projects;
export const EXPERIENCE_TIMELINE: ExperienceItem[] = DEFAULT_PORTFOLIO_CONTENT.experience;
export const SKILL_GROUPS: SkillGroup[] = DEFAULT_PORTFOLIO_CONTENT.skills;
export const CERTIFICATIONS_AND_ACHIEVEMENTS: AchievementItem[] = DEFAULT_PORTFOLIO_CONTENT.achievements;
export const SERVICES: ServiceItem[] = DEFAULT_PORTFOLIO_CONTENT.services;
export const TESTIMONIALS: TestimonialItem[] = DEFAULT_PORTFOLIO_CONTENT.testimonials;
