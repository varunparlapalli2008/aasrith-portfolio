import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  Printer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  EXPERIENCE_TIMELINE,
  PORTFOLIO_PROFILE,
  SKILL_GROUPS,
} from '../data/portfolioData';
import { validateContactForm, type ContactFormValues } from '../utils/portfolioLogic';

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
  const navSurface = isLightHeader
    ? 'bg-[#F8FAFC]/92 text-[#061310] border-[#064E3B]/12'
    : 'bg-[#040B09]/88 text-[#F8FAFC] border-[#10B981]/15';

  const mutedText = isLightHeader ? 'text-[#4C665E] hover:text-[#061310]' : 'text-[#94ABA4] hover:text-[#F8FAFC]';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 border-b transition-colors duration-300 ${navSurface}`}
    >
      {/* Scroll-linked hairline indicator */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 h-[2px] bg-[#10B981] origin-left transition-transform duration-75"
        style={{ width: '100%', transform: `scaleX(${scrollProgress})` }}
      />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-2">
        {/* Left: Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="font-display text-lg sm:text-xl font-semibold tracking-[-0.03em] flex items-center gap-0.5 cursor-pointer shrink-0"
        >
          <span>{PORTFOLIO_PROFILE.brandMark}</span>
          <span className="text-[#10B981]">.</span>
        </button>

        {/* Center: Clean Single-Row Navigation */}
        {view === 'case-study' ? (
          <button
            type="button"
            onClick={onBackFromCase}
            className={`hidden md:inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${mutedText}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Portfolio
          </button>
        ) : (
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() => onNavigateSection('selected-work')}
              className={`text-sm font-medium transition-colors cursor-pointer ${mutedText}`}
            >
              Work
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('capabilities-lab')}
              className={`text-sm font-medium transition-colors cursor-pointer ${mutedText}`}
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('experience-journal')}
              className={`text-sm font-medium transition-colors cursor-pointer ${mutedText}`}
            >
              Experience
            </button>
            <button
              type="button"
              onClick={onNavigateArchive}
              className={`text-sm font-medium transition-colors cursor-pointer ${
                view === 'archive' ? 'text-[#10B981]' : mutedText
              }`}
            >
              Archive
            </button>
          </nav>
        )}

        {/* Right: Audio toggle (sm+), Let's Talk CTA, and Menu trigger — tuned to fit 390px cleanly */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute subtle ambient sound' : 'Enable subtle ambient sound'}
            aria-pressed={soundEnabled}
            className={`hidden sm:flex w-9 h-9 rounded-full border items-center justify-center transition-colors cursor-pointer ${
              isLightHeader
                ? 'border-[#064E3B]/20 text-[#061310] hover:border-[#059669]'
                : 'border-[#10B981]/25 text-[#F8FAFC] hover:border-[#10B981]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            data-testid="header-talk-btn"
            className={`btn-kinetic px-4 sm:px-5 py-2 text-xs whitespace-nowrap cursor-pointer ${
              isLightHeader
                ? 'bg-[#064E3B] text-[#F8FAFC]'
                : 'bg-[#F8FAFC] text-[#040B09]'
            }`}
          >
            <span>Let&apos;s Talk</span>
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            data-testid="header-menu-btn"
            aria-label="Open navigation menu"
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isLightHeader
                ? 'border-[#064E3B]/20 text-[#061310] hover:border-[#064E3B]/50'
                : 'border-[#10B981]/25 text-[#F8FAFC] hover:border-[#10B981]/60'
            }`}
          >
            <Menu className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Menu</span>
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
    { label: 'Selected Work', action: () => { onClose(); onNavigateSection('selected-work'); } },
    { label: 'Capabilities & Lab', action: () => { onClose(); onNavigateSection('capabilities-lab'); } },
    { label: 'Experience & Notes', action: () => { onClose(); onNavigateSection('experience-journal'); } },
    { label: 'Complete Archive', action: () => { onClose(); onNavigateArchive(); } },
    { label: 'Resume / CV', action: () => { onClose(); onOpenResume(); } },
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
          {PORTFOLIO_PROFILE.brandMark}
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
              key={item.label}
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
              {PORTFOLIO_PROFILE.email}
            </p>
            <p className="mt-1 text-sm text-[#94ABA4]">{PORTFOLIO_PROFILE.location}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact();
              }}
              className="mt-6 btn-kinetic px-6 py-3 bg-[#F8FAFC] text-[#040B09] cursor-pointer"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap gap-5 pt-4 border-t border-[#10B981]/18">
            {PORTFOLIO_PROFILE.socials.map((s) => (
              <a
                key={s.label}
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
        {PORTFOLIO_PROFILE.fullName} · {PORTFOLIO_PROFILE.role}
      </div>
    </div>
  );
}

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  const [form, setForm] = useState<ContactFormValues>({
    name: '',
    email: '',
    projectType: 'WebGL & Interactive Launch',
    budget: '$10k — $25k',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Start a project inquiry"
      data-testid="contact-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-[#040B09]/78"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full bg-[#0A1613] text-[#F8FAFC] border-l border-[#10B981]/20 p-6 sm:p-10 overflow-y-auto flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-[#10B981]/18">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#10B981]">
                Project Inquiry
              </p>
              <h2 className="mt-1 font-editorial text-3xl">Let&apos;s collaborate</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close contact drawer"
              className="w-9 h-9 rounded-full border border-[#10B981]/25 flex items-center justify-center hover:border-[#10B981] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {submitted ? (
            <div data-testid="contact-confirmation" className="py-12 space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#064E3B] text-[#10B981] flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="font-editorial text-3xl">Brief received, {form.name}.</h3>
              <p className="text-sm text-[#94ABA4] leading-relaxed">
                Thank you for reaching out about <span className="text-[#F8FAFC]">{form.projectType}</span>. I typically respond within 24 hours with scope thoughts and availability.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({
                    name: '',
                    email: '',
                    projectType: 'WebGL & Interactive Launch',
                    budget: '$10k — $25k',
                    message: '',
                  });
                  onClose();
                }}
                className="mt-4 btn-kinetic px-6 py-3 bg-[#F8FAFC] text-[#040B09] cursor-pointer"
              >
                <span>Return to Portfolio</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div>
                <label htmlFor="contact-name" className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#94ABA4] mb-2">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Rohan Kulkarni"
                  className="w-full rounded-xl bg-[#040B09] border border-[#064E3B] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#557068] focus:outline-none focus:border-[#10B981]"
                />
                {errors.name && <p className="mt-1.5 text-xs text-[#34D399]">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="contact-email" className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#94ABA4] mb-2">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="rohan@studio.io"
                  className="w-full rounded-xl bg-[#040B09] border border-[#064E3B] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#557068] focus:outline-none focus:border-[#10B981]"
                />
                {errors.email && <p className="mt-1.5 text-xs text-[#34D399]">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="contact-type" className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#94ABA4] mb-2">
                  Engagement Scope
                </label>
                <select
                  id="contact-type"
                  value={form.projectType}
                  onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                  className="w-full rounded-xl bg-[#040B09] border border-[#064E3B] px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#10B981]"
                >
                  <option>WebGL &amp; Interactive Launch</option>
                  <option>Full-Stack Product Engineering</option>
                  <option>Design System &amp; Motion Craft</option>
                  <option>Full-Time / Advisory Role</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#94ABA4] mb-2">
                  Project Details
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell me about the product, goals, and timeline..."
                  className="w-full rounded-xl bg-[#040B09] border border-[#064E3B] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#557068] focus:outline-none focus:border-[#10B981] resize-none"
                />
                {errors.message && <p className="mt-1.5 text-xs text-[#34D399]">{errors.message}</p>}
              </div>

              <button
                type="submit"
                data-testid="contact-submit-btn"
                className="w-full btn-kinetic py-3.5 bg-[#10B981] text-[#040B09] font-semibold cursor-pointer"
              >
                <span>Send Project Inquiry</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>

        <div className="pt-8 mt-8 border-t border-[#10B981]/18 text-xs text-[#84A198]">
          Prefer email directly?{' '}
          <a href={`mailto:${PORTFOLIO_PROFILE.email}`} className="text-[#F8FAFC] underline underline-offset-4 hover:text-[#10B981]">
            {PORTFOLIO_PROFILE.email}
          </a>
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
    navigator.clipboard?.writeText(PORTFOLIO_PROFILE.email).catch(() => {});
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
              Curriculum Vitae · Editable Dummy Data
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl">{PORTFOLIO_PROFILE.fullName}</h2>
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
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#064E3B] text-[#F8FAFC] text-xs font-medium hover:bg-[#059669] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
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
            <p className="text-sm font-medium text-[#061310]">{PORTFOLIO_PROFILE.role}</p>
            <p className="font-mono text-xs text-[#4C665E] mt-0.5">
              {PORTFOLIO_PROFILE.location} · {PORTFOLIO_PROFILE.email}
            </p>
            <p className="mt-3 text-sm text-[#334842] leading-relaxed">
              {PORTFOLIO_PROFILE.approachSummary}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#059669] mb-4">
              Experience
            </h3>
            <div className="space-y-5">
              {EXPERIENCE_TIMELINE.map((exp) => (
                <div key={exp.id} className="pb-5 border-b border-[#064E3B]/12 last:border-b-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display text-lg font-semibold">{exp.role}</p>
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
                Core Capabilities
              </h3>
              <div className="space-y-2.5 text-xs text-[#2A3F39]">
                {SKILL_GROUPS.map((g) => (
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
              {PORTFOLIO_PROFILE.education.map((edu) => (
                <div key={edu.degree} className="mb-3 text-xs text-[#2A3F39]">
                  <p className="font-semibold text-[#061310]">{edu.degree}</p>
                  <p>{edu.institution} ({edu.period})</p>
                </div>
              ))}
              <ul className="space-y-1 text-xs text-[#2A3F39]">
                {PORTFOLIO_PROFILE.awards.map((award) => (
                  <li key={award}>· {award}</li>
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
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none bg-[#040B09] flex items-center justify-center transition-opacity duration-300"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="font-editorial text-4xl text-[#F8FAFC] tracking-[-0.03em]">
          Aarav<span className="text-[#10B981]">.</span>
        </span>
        <div className="w-16 h-[2px] bg-[#10B981]" />
      </div>
    </div>
  );
}
