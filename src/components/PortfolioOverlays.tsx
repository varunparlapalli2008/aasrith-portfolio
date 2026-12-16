import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Mail,
  Menu,
  MessageCircle,
  Printer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePortfolio } from '../data/portfolioStore';
import {
  buildWhatsAppUrl,
  validateContactForm,
  type ContactFormValues,
} from '../utils/portfolioLogic';

interface PortfolioHeaderProps {
  view: 'home' | 'archive' | 'case-study';
  scrollProgress: number;
  isLightHeader: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: string) => void;
  onNavigateArchive: () => void;
  onOpenContact: () => void;
  onOpenMenu: () => void;
  onBackFromCase: () => void;
}

export function PortfolioHeader({
  view,
  scrollProgress,
  isLightHeader,
  soundEnabled,
  onToggleSound,
  onNavigateHome,
  onNavigateSection,
  onNavigateArchive,
  onOpenContact,
  onOpenMenu,
  onBackFromCase,
}: PortfolioHeaderProps) {
  const capsuleSurface = isLightHeader
    ? 'bg-[#F8FAFC]/90 text-[#061310] border-[#064E3B]/18 shadow-[0_10px_32px_rgba(6,19,16,0.10)]'
    : 'bg-[#07110E]/88 text-[#F8FAFC] border-[#10B981]/20 shadow-[0_14px_40px_rgba(4,11,9,0.62)]';

  const navLinkClass = isLightHeader
    ? 'text-[#3B524C] hover:text-[#061310]'
    : 'text-[#9EB5AE] hover:text-[#F8FAFC]';

  const iconBorderClass = isLightHeader
    ? 'border-[#064E3B]/18 text-[#061310] hover:border-[#059669]'
    : 'border-[#10B981]/20 text-[#9EB5AE] hover:text-[#F8FAFC] hover:border-[#10B981]/55';

  const { content } = usePortfolio();
  const profile = content.profile;
  const nav = content.sections.nav;
  const hasServices = content.services.length > 0;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
      {/* Ultra-fine scroll-linked hairline indicator at very top edge */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 h-[2px] bg-[#10B981] origin-left transition-transform duration-75"
        style={{ width: '100%', transform: `scaleX(${scrollProgress})` }}
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-3.5 sm:pt-4 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark inside harmonized frosted pill */}
        <button
          type="button"
          onClick={onNavigateHome}
          className={`pointer-events-auto h-11 px-4 sm:px-5 rounded-full border backdrop-blur-md font-display text-base sm:text-lg font-semibold tracking-[-0.03em] flex items-center gap-0.5 cursor-pointer shrink-0 transition-colors duration-300 ${capsuleSurface}`}
        >
          <span>{profile.brandMark}</span>
          <span className="text-[#10B981]">.</span>
        </button>

        {/* Zone 2: Reference-Styled Centered Floating Navigation Capsule */}
        <div
          className={`hidden lg:flex pointer-events-auto h-12 px-7 xl:px-8 rounded-full border backdrop-blur-md items-center transition-colors duration-300 ${capsuleSurface}`}
        >
          {view === 'case-study' ? (
            <nav aria-label="Case study navigation" className="flex items-center gap-7">
              <button
                type="button"
                onClick={onBackFromCase}
                className={`inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${navLinkClass}`}
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{nav.backToWork}</span>
              </button>
              <button
                type="button"
                onClick={onNavigateArchive}
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${navLinkClass}`}
              >
                {nav.archive}
              </button>
              <button
                type="button"
                onClick={onOpenContact}
                data-testid="header-talk-btn"
                className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isLightHeader
                    ? 'text-[#061310] hover:text-[#059669]'
                    : 'text-[#D7E6E1] hover:text-[#10B981]'
                }`}
              >
                <span>{nav.contact}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </nav>
          ) : (
            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-6 xl:gap-8"
            >
              <button
                type="button"
                onClick={() => onNavigateSection('about-me')}
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${navLinkClass}`}
              >
                {nav.about}
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('selected-work')}
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${navLinkClass}`}
              >
                {nav.work}
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('capabilities-lab')}
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${navLinkClass}`}
              >
                {nav.skills}
              </button>
              {hasServices && (
                <button
                  type="button"
                  onClick={() => onNavigateSection('freelance-services')}
                  className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${navLinkClass}`}
                >
                  {nav.services}
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigateSection('experience-journal')}
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${navLinkClass}`}
              >
                {nav.experience}
              </button>
              <button
                type="button"
                onClick={onNavigateArchive}
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  view === 'archive' ? 'text-[#10B981]' : navLinkClass
                }`}
              >
                {nav.archive}
              </button>
              <button
                type="button"
                onClick={onOpenContact}
                data-testid="header-talk-btn"
                className={`inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isLightHeader
                    ? 'text-[#061310] hover:text-[#059669]'
                    : 'text-[#E2ECE8] hover:text-[#10B981]'
                }`}
              >
                <span>{nav.contact}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>

        {/* Zone 3: Harmonized Compact Sound + Menu Capsule Controls (with Contact on <lg) */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute subtle ambient sound' : 'Enable subtle ambient sound'}
            aria-pressed={soundEnabled}
            className={`hidden sm:flex w-11 h-11 rounded-full border backdrop-blur-md items-center justify-center transition-colors cursor-pointer ${capsuleSurface} ${iconBorderClass}`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            className={`lg:hidden inline-flex items-center gap-1 h-11 px-4 rounded-full border backdrop-blur-md font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] whitespace-nowrap transition-colors cursor-pointer ${capsuleSurface}`}
          >
            <span>{nav.contact}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            data-testid="header-menu-btn"
            aria-label="Open navigation menu"
            className={`inline-flex items-center gap-2 h-11 px-4 rounded-full border backdrop-blur-md font-mono text-[11px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap ${capsuleSurface}`}
          >
            <Menu className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
            <span>{nav.menu}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: string) => void;
  onNavigateArchive: () => void;
  onOpenResume: () => void;
  onOpenContact: () => void;
}

export function MenuOverlay({
  open,
  onClose,
  onNavigateHome,
  onNavigateSection,
  onNavigateArchive,
  onOpenResume,
  onOpenContact,
}: MenuOverlayProps) {
  const { content } = usePortfolio();
  const profile = content.profile;
  const sections = content.sections;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const links = [
    { label: 'Overview', action: () => { onClose(); onNavigateHome(); } },
    { label: sections.about.eyebrow, action: () => { onClose(); onNavigateSection('about-me'); } },
    { label: sections.selectedWorks.heading, action: () => { onClose(); onNavigateSection('selected-work'); } },
    { label: sections.skills.eyebrow, action: () => { onClose(); onNavigateSection('capabilities-lab'); } },
    { label: sections.experience.eyebrow, action: () => { onClose(); onNavigateSection('experience-journal'); } },
    { label: sections.archive.heading, action: () => { onClose(); onNavigateArchive(); } },
    { label: sections.hero.resumeFallbackLabel, action: () => { onClose(); onOpenResume(); } },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      className="fixed inset-0 z-50 bg-[#040B09]/96 text-[#F8FAFC] flex flex-col justify-between p-6 sm:p-12 overflow-y-auto"
    >
      <div className="max-w-[1360px] w-full mx-auto flex items-center justify-between">
        <span className="font-display text-xl font-semibold tracking-[-0.03em]">
          {profile.brandMark}
          <span className="text-[#10B981]">.</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#10B981]/25 text-xs font-medium hover:border-[#10B981] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          Close
        </button>
      </div>

      <div className="max-w-[1360px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 my-auto py-10">
        <nav className="lg:col-span-7 flex flex-col gap-3">
          {links.map((item, idx) => (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              onClick={item.action}
              className="group flex items-baseline gap-5 py-2 text-left cursor-pointer"
            >
              <span className="font-mono text-xs text-[#10B981]">0{idx + 1}</span>
              <span className="font-editorial text-3xl sm:text-5xl text-[#F8FAFC] group-hover:text-[#10B981] transition-colors">
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="lg:col-span-5 flex flex-col justify-end gap-8 border-t lg:border-t-0 lg:border-l border-[#10B981]/18 pt-8 lg:pt-0 lg:pl-12">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#84A198]">
              Direct Inquiry
            </p>
            <p className="mt-2 font-display text-2xl text-[#F8FAFC]">
              {profile.email}
            </p>
            <p className="mt-1 text-sm text-[#94ABA4]">{profile.location}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContact();
                }}
                className="btn-kinetic px-6 py-3 bg-[#F8FAFC] text-[#040B09] cursor-pointer"
              >
                <span>{sections.footer.primaryCta}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              {profile.whatsappNumber && (
                <a
                  href={buildWhatsAppUrl(
                    profile.whatsappNumber,
                    profile.whatsappMessage
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#064E3B]/55 border border-[#10B981]/35 text-xs font-medium text-[#34D399] hover:bg-[#059669]/40 hover:text-[#F8FAFC] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-4 border-t border-[#10B981]/18">
            {profile.socials.map((s) => (
              <a
                key={`${s.label}-${s.url}`}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs uppercase tracking-[0.14em] text-[#94ABA4] hover:text-[#10B981] transition-colors"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] w-full mx-auto font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E7870]">
        {profile.fullName} · {profile.role}
      </div>
    </div>
  );
}

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
  initialProjectType?: string;
}

export function ContactDrawer({ open, onClose, initialProjectType }: ContactDrawerProps) {
  const { content } = usePortfolio();
  const profile = content.profile;
  const contactCopy = content.sections.contact;
  const scopes = contactCopy.scopes.length > 0 ? contactCopy.scopes : ['General Inquiry'];
  const budgets = contactCopy.budgets.length > 0 ? contactCopy.budgets : ['Flexible'];

  const [form, setForm] = useState<ContactFormValues>({
    name: '',
    email: '',
    projectType: initialProjectType || scopes[0],
    budget: budgets[Math.min(2, budgets.length - 1)] ?? budgets[0],
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [entered, setEntered] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm((prev) => ({
      ...prev,
      projectType: initialProjectType || (scopes.includes(prev.projectType) ? prev.projectType : scopes[0]),
      budget: budgets.includes(prev.budget)
        ? prev.budget
        : (budgets[Math.min(2, budgets.length - 1)] ?? budgets[0]),
    }));
  }, [open, initialProjectType, scopes, budgets]);

  useEffect(() => {
    if (!open) {
      setEntered(false);
      return;
    }
    const raf = window.requestAnimationFrame(() => setEntered(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = validateContactForm(form);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(profile.email).catch(() => {});
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  const whatsappUrl = profile.whatsappNumber
    ? buildWhatsAppUrl(profile.whatsappNumber, profile.whatsappMessage)
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Start a project inquiry"
      data-testid="contact-drawer"
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 lg:p-10 bg-[#040B09]/82 backdrop-blur-md transition-opacity duration-200 ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-[1060px] max-h-[92vh] overflow-y-auto rounded-[28px] bg-[#071310] text-[#F8FAFC] border border-[#10B981]/22 shadow-[0_36px_120px_rgba(0,0,0,0.78)] transition-all duration-300 ease-out ${
          entered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-[0.985] opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Architectural Column: Editorial Anchor + Always-Visible Direct Channels */}
          <div className="order-2 lg:order-1 lg:col-span-5 bg-[#040B09]/70 border-t lg:border-t-0 lg:border-r border-[#10B981]/16 p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-8">
            <div className="hidden lg:block">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
                {contactCopy.drawerEyebrow}
              </p>

              <h2 className="mt-4 font-editorial text-4xl sm:text-[2.8rem] font-normal tracking-[-0.03em] leading-[1.05] text-[#F8FAFC]">
                {contactCopy.drawerTitlePrefix}{' '}
                <span className="italic text-[#10B981]">{contactCopy.drawerTitleAccent}</span>
              </h2>

              <p className="mt-4 text-sm text-[#9EB5AE] leading-relaxed max-w-[34ch]">
                {contactCopy.drawerDescription}
              </p>
            </div>

            {/* Direct Channels & Socials directly visible without scrolling */}
            <div className="space-y-5 lg:pt-6 lg:border-t border-[#10B981]/15">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#6B857D]">
                {contactCopy.directChannelsLabel}
              </p>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#0A1613] border border-[#10B981]/18 px-4 py-3">
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] text-[#F8FAFC] hover:text-[#10B981] transition-colors truncate"
                  >
                    <Mail className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
                    <span className="truncate">{profile.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#9EB5AE] hover:text-[#10B981] shrink-0 cursor-pointer"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                        <span className="text-[#34D399]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-testid="contact-whatsapp-link"
                    className="flex items-center justify-between rounded-2xl bg-[#064E3B]/38 border border-[#10B981]/28 px-4 py-3 text-xs sm:text-[13px] font-medium text-[#D7E6E1] hover:bg-[#059669]/35 hover:text-[#F8FAFC] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <MessageCircle className="w-4 h-4 text-[#34D399]" aria-hidden="true" />
                      <span>WhatsApp Chat</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#34D399]" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  {profile.socials.map((s) => (
                    <a
                      key={`${s.label}-${s.url}`}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#84A198] hover:text-[#10B981] transition-colors"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
                <span className="font-mono text-[10.5px] text-[#5E7870]">
                  {profile.location.split('·')[0].trim()}
                </span>
              </div>
            </div>
          </div>

          {/* Right Workspace Column: Tactile Segmented Scope + Minimalist Underline Form */}
          <div className="order-1 lg:order-2 lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#10B981]/14">
              <div>
                <p className="lg:hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#10B981] mb-1">
                  Project Inquiry
                </p>
                <span className="font-editorial text-2xl lg:font-mono lg:text-[11px] lg:uppercase lg:tracking-[0.18em] text-[#F8FAFC] lg:text-[#84A198]">
                  <span className="lg:hidden">{contactCopy.briefHeaderMobile}</span>
                  <span className="hidden lg:inline">{contactCopy.briefHeaderDesktop}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close contact drawer"
                className="w-9 h-9 rounded-full border border-[#10B981]/25 flex items-center justify-center text-[#9EB5AE] hover:text-[#F8FAFC] hover:border-[#10B981] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div data-testid="contact-confirmation" className="my-auto py-8 space-y-5">
                <div className="w-12 h-12 rounded-full bg-[#064E3B] text-[#10B981] flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-editorial text-3xl sm:text-4xl text-[#F8FAFC]">
                  Brief received, {form.name}.
                </h3>
                <p className="text-sm text-[#9EB5AE] leading-relaxed max-w-[46ch]">
                  Thank you for reaching out about{' '}
                  <span className="text-[#F8FAFC] font-medium">{form.projectType}</span> (
                  <span className="text-[#34D399]">{form.budget}</span>). I typically reply within
                  24 hours with scope notes and next steps.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: '',
                        email: '',
                        projectType: scopes[0],
                        budget: budgets[Math.min(2, budgets.length - 1)] ?? budgets[0],
                        message: '',
                      });
                      onClose();
                    }}
                    className="btn-kinetic px-7 py-3.5 bg-[#F8FAFC] text-[#040B09] cursor-pointer"
                  >
                    <span>Return to Portfolio</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Tactile Scope Selector */}
                <div>
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#84A198] mb-2.5">
                    01 · What are we building?
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Engagement scope"
                    className="flex flex-wrap gap-2"
                  >
                    {scopes.map((scope) => {
                      const active = form.projectType === scope;
                      return (
                        <button
                          key={scope}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setForm((prev) => ({ ...prev, projectType: scope }))}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#10B981]/16 border-[#10B981] text-[#F8FAFC]'
                              : 'bg-[#040B09]/55 border-[#064E3B]/70 text-[#9EB5AE] hover:text-[#F8FAFC] hover:border-[#10B981]/45'
                          }`}
                        >
                          {scope}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Budget / Engagement Tier Selector */}
                <div>
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#84A198] mb-2.5">
                    02 · Scope / Budget Range
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Budget range"
                    className="flex flex-wrap gap-2"
                  >
                    {budgets.map((tier) => {
                      const active = form.budget === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setForm((prev) => ({ ...prev, budget: tier }))}
                          className={`px-3.5 py-2 rounded-xl border font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#10B981]/16 border-[#10B981] text-[#34D399]'
                              : 'bg-[#040B09]/55 border-[#064E3B]/70 text-[#84A198] hover:text-[#F8FAFC] hover:border-[#10B981]/45'
                          }`}
                        >
                          {tier}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Two-Column Minimalist Underline Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#84A198] mb-1.5"
                    >
                      03 · Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Rohan Kulkarni"
                      className="w-full bg-transparent border-b border-[#064E3B] py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#4D6960] focus:outline-none focus:border-[#10B981] transition-colors"
                    />
                    {errors.name && <p className="mt-1.5 text-xs text-[#34D399]">{errors.name}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#84A198] mb-1.5"
                    >
                      04 · Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="rohan@studio.io"
                      className="w-full bg-transparent border-b border-[#064E3B] py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#4D6960] focus:outline-none focus:border-[#10B981] transition-colors"
                    />
                    {errors.email && <p className="mt-1.5 text-xs text-[#34D399]">{errors.email}</p>}
                  </div>
                </div>

                {/* Minimalist Architectural Message Box */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#84A198] mb-2"
                  >
                    05 · Project Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell me about the product, goals, and target launch window..."
                    className="w-full rounded-2xl bg-[#040B09]/65 border border-[#064E3B] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#4D6960] focus:outline-none focus:border-[#10B981] resize-none transition-colors"
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-[#34D399]">{errors.message}</p>
                  )}
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    data-testid="contact-submit-btn"
                    className="w-full sm:w-auto btn-kinetic px-8 py-3.5 bg-[#10B981] text-[#040B09] font-semibold cursor-pointer"
                  >
                    <span>{contactCopy.submitCta}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#6B857D]">
                    {contactCopy.responseTimeNote}
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  const { content, resolveAssetUrl } = usePortfolio();
  const profile = content.profile;
  const experience = content.experience;
  const skills = content.skills;
  const achievements = content.achievements;
  const resolvedResumeUrl = resolveAssetUrl(profile.resumePdfUrl);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(profile.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Curriculum Vitae and Resume"
      data-testid="resume-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040B09]/88 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] rounded-[28px] bg-[#F8FAFC] text-[#061310] overflow-hidden flex flex-col shadow-2xl border border-[#064E3B]/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 sm:px-9 py-5 border-b border-[#064E3B]/12 flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#059669]">
              Curriculum Vitae
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl">{profile.fullName}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#064E3B]/20 text-xs font-medium hover:border-[#059669] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Email'}</span>
            </button>
            {resolvedResumeUrl ? (
              <a
                href={resolvedResumeUrl}
                download={profile.resumeFileName}
                data-testid="resume-download-pdf-btn"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#064E3B] text-[#F8FAFC] text-xs font-medium hover:bg-[#059669] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download PDF</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => window.print()}
                data-testid="resume-download-pdf-btn"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#064E3B] text-[#F8FAFC] text-xs font-medium hover:bg-[#059669] transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save / Print PDF</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="w-9 h-9 rounded-full border border-[#064E3B]/20 flex items-center justify-center hover:border-[#064E3B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-9 overflow-y-auto space-y-8">
          <div>
            <p className="text-sm font-medium text-[#061310]">{profile.role}</p>
            <p className="font-mono text-xs text-[#4C665E] mt-0.5">
              {profile.location} · {profile.email}
            </p>
            <p className="mt-3 text-sm text-[#334842] leading-relaxed">
              {profile.approachSummary}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#059669] mb-4">
              Experience
            </h3>
            <div className="space-y-5">
              {experience.map((exp) => (
                <div key={exp.id} className="pb-5 border-b border-[#064E3B]/12 last:border-b-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-lg font-semibold">{exp.role}</p>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 rounded-full bg-[#ECF3F1] text-[#059669]">
                        {exp.type}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#4C665E]">{exp.period}</span>
                  </div>
                  <p className="text-xs font-medium text-[#4C665E] mt-0.5">
                    {exp.company} · {exp.location}
                  </p>
                  <p className="mt-2 text-sm text-[#2A3F39] leading-relaxed">{exp.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#059669] mb-3">
                Skills &amp; Stack
              </h3>
              <div className="space-y-2.5 text-xs text-[#2A3F39]">
                {skills.map((g) => (
                  <p key={g.id}>
                    <strong className="text-[#061310]">{g.title}:</strong> {g.items.join(', ')}
                  </p>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#059669] mb-3">
                Education &amp; Recognition
              </h3>
              {profile.education.map((edu) => (
                <div key={edu.id} className="mb-3 text-xs text-[#2A3F39]">
                  <p className="font-semibold text-[#061310]">{edu.degree}</p>
                  <p>
                    {edu.college} ({edu.years})
                    {edu.grade ? ` · ${edu.grade}` : ''}
                  </p>
                </div>
              ))}
              <ul className="space-y-1 text-xs text-[#2A3F39]">
                {achievements.map((item) => (
                  <li key={item.id}>
                    · [{item.category}] {item.title} ({item.year})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RouteTransitionCurtain({ active }: { active: boolean }) {
  const { content } = usePortfolio();
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none bg-[#040B09] flex items-center justify-center transition-opacity duration-300"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="font-editorial text-4xl text-[#F8FAFC] tracking-[-0.03em]">
          {content.profile.brandMark}
          <span className="text-[#10B981]">.</span>
        </span>
        <div className="w-16 h-[2px] bg-[#10B981]" />
      </div>
    </div>
  );
}
