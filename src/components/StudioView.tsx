import { useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Github,
  Layers,
  Loader2,
  Lock,
  Mail,
  Plus,
  RotateCcw,
  Sparkles,
  Upload,
  User,
  Wrench,
} from 'lucide-react';
import {
  MONOGRAM_LETTER_OPTIONS,
  type MonogramLetter,
} from './HeroPebbleMonogram3D';
import type {
  AchievementItem,
  EducationItem,
  ExperienceItem,
  ExperienceType,
  ServiceItem,
  SkillGroup,
  TestimonialItem,
} from '../data/portfolioData';
import { usePortfolio } from '../data/portfolioStore';
import { StudioProjectsEditor } from './StudioProjectsEditor';
import {
  GitHubPublishModal,
  STUDIO_INPUT_CLASS,
  StudioField,
  StudioItemReorderControls,
  StudioMediaUploadField,
  StudioSectionCard,
  StudioStringListEditor,
  StudioTextArea,
  StudioTextInput,
  reorderArrayItem,
} from './StudioUiPrimitives';

type StudioTab =
  | 'identity'
  | 'about'
  | 'projects'
  | 'skills-services'
  | 'experience-edu'
  | 'achievements-testimonials'
  | 'contact-footer';

const STUDIO_TABS: Array<{ id: StudioTab; label: string; icon: typeof User }> = [
  { id: 'identity', label: 'Identity, Nav & Hero', icon: Sparkles },
  { id: 'about', label: 'About & Media', icon: User },
  { id: 'projects', label: 'Projects & Slides', icon: FolderKanban },
  { id: 'skills-services', label: 'Skills & Services', icon: Wrench },
  { id: 'experience-edu', label: 'Experience & Edu', icon: Briefcase },
  { id: 'achievements-testimonials', label: 'Awards & Notes', icon: Award },
  { id: 'contact-footer', label: 'Contact, Resume & Footer', icon: Mail },
];

export function StudioView({ onExitStudio }: { onExitStudio: () => void }) {
  const {
    content,
    draft,
    setDraft,
    hasUnsavedChanges,
    stagedAssets,
    stageAssetFile,
    resolveAssetUrl,
    githubConfig,
    setGithubConfig,
    isGitHubConfigured,
    serverStatus,
    isPublishing,
    lastPublishInfo,
    publishChanges,
    discardDraft,
    resetDraftToBundled,
    importDraftJson,
    studioUnlocked,
    unlockStudio,
    lockStudio,
  } = usePortfolio();

  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>('identity');
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [jsonStatus, setJsonStatus] = useState<string | null>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    setUnlocking(true);
    setAuthError('');
    try {
      const res = await unlockStudio(passwordInput);
      if (res.ok) {
        setPasswordInput('');
      } else {
        setAuthError(res.error ?? 'Incorrect password. Please try again.');
      }
    } finally {
      setUnlocking(false);
    }
  };

  if (!studioUnlocked) {
    return (
      <div
        key="studio-password-gate"
        data-testid="studio-password-gate"
        className="min-h-screen bg-[#040B09] text-[#F8FAFC] flex flex-col items-center justify-center p-5 relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14)_0%,transparent_68%)]"
        />

        <div className="relative z-10 w-full max-w-md rounded-[28px] bg-[#071310] border border-[#10B981]/25 p-7 sm:p-9 shadow-[0_32px_100px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between mb-6">
            <span className="font-display text-lg font-semibold tracking-[-0.03em]">
              {content.profile.brandMark}
              <span className="text-[#10B981]">.</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#064E3B]/50 border border-[#10B981]/30 font-mono text-[10px] uppercase tracking-[0.16em] text-[#34D399]">
              <Lock className="w-3 h-3" />
              <span>Studio Gate</span>
            </span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-[-0.025em] text-[#F8FAFC]">
            Enter Studio Password
          </h1>
          <p className="mt-2 text-sm text-[#94ABA4] leading-relaxed">
            Unlock the portfolio editor to modify any text, image, project, resume, or section and publish directly to your live site.
          </p>

          <form onSubmit={(e) => void handleUnlock(e)} className="mt-6 space-y-4">
            <StudioField label="Password">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  data-testid="studio-password-input"
                  placeholder="Enter password"
                  className={`${STUDIO_INPUT_CLASS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-[#8EA8A0] hover:text-[#F8FAFC] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </StudioField>

            {authError && (
              <p
                data-testid="studio-password-error"
                className="text-xs text-rose-400 font-medium"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={unlocking}
              data-testid="studio-unlock-btn"
              className="w-full py-3 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#040B09] font-display font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {unlocking ? 'Checking Password...' : 'Open Studio'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#10B981]/15 flex items-center justify-between">
            <button
              type="button"
              onClick={onExitStudio}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8EA8A0] hover:text-[#10B981] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </button>
            <span className="font-mono text-[10.5px] text-[#5E7870]">/studio</span>
          </div>
        </div>
      </div>
    );
  }

  const stagedUploadCount = Object.keys(stagedAssets).length;

  const handleTopPublishClick = async () => {
    if (serverStatus.serverConfigured) {
      await publishChanges({ mode: 'server' });
      return;
    }
    if (!isGitHubConfigured) {
      setPublishModalOpen(true);
      return;
    }
    await publishChanges({ mode: 'github' });
  };

  const handleExportJson = () => {
    const blob = new Blob([`${JSON.stringify(draft, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolioContent.json';
    a.click();
    URL.revokeObjectURL(url);
    setJsonStatus('Exported portfolioContent.json');
  };

  const handleImportJsonFile = async (file?: File) => {
    if (!file) return;
    const text = await file.text();
    const res = importDraftJson(text);
    setJsonStatus(res.ok ? `Loaded draft from ${file.name}` : res.error ?? 'Failed to import JSON');
  };

  return (
    <div
      key="studio-editor"
      data-testid="studio-editor"
      className="min-h-screen bg-[#040B09] text-[#F8FAFC] flex flex-col"
    >
      {/* Top Sticky Studio Toolbar with Primary Publish CTA */}
      <header className="sticky top-0 z-40 bg-[#040B09]/95 backdrop-blur-md border-b border-[#10B981]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onExitStudio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#071310] border border-[#10B981]/25 text-xs text-[#D7E6E1] hover:border-[#10B981] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#10B981]" />
              <span>View Live Site</span>
            </button>

            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#10B981]" />
              <span className="font-display font-semibold text-sm sm:text-base">
                Portfolio Studio
              </span>
            </div>

            <span
              className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] border ${
                hasUnsavedChanges
                  ? 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                  : 'bg-[#064E3B]/50 border-[#10B981]/35 text-[#34D399]'
              }`}
            >
              {hasUnsavedChanges ? 'Unpublished edits' : 'Published'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {serverStatus.serverConfigured ? (
              <span
                data-testid="studio-env-connected-badge"
                title={
                  serverStatus.repoSlug
                    ? `Connected via environment variables to ${serverStatus.repoSlug} (${serverStatus.branch ?? 'main'})`
                    : 'Connected via server environment variables'
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border bg-[#064E3B]/35 border-[#10B981]/40 text-[#34D399] text-xs font-medium"
              >
                <Github className="w-3.5 h-3.5" />
                <span>
                  GitHub Ready
                  {serverStatus.branch ? ` · ${serverStatus.branch}` : ''}
                </span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setPublishModalOpen(true)}
                data-testid="studio-github-config-btn"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  isGitHubConfigured
                    ? 'bg-[#064E3B]/35 border-[#10B981]/40 text-[#34D399]'
                    : 'bg-[#071310] border-[#064E3B] text-[#9EB5AE] hover:text-[#F8FAFC]'
                }`}
              >
                <Github className="w-3.5 h-3.5" />
                <span>{isGitHubConfigured ? 'GitHub Connected' : 'Connect GitHub'}</span>
              </button>
            )}

            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={discardDraft}
                className="px-3 py-2 rounded-xl border border-[#064E3B] text-xs text-[#9EB5AE] hover:text-[#F8FAFC] cursor-pointer"
              >
                Discard
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleTopPublishClick()}
              disabled={isPublishing}
              data-testid="studio-publish-btn"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#040B09] font-display font-semibold text-xs sm:text-sm shadow-[0_6px_24px_rgba(16,185,129,0.28)] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isPublishing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowUpRight className="w-4 h-4" />
              )}
              <span>{isPublishing ? 'Publishing...' : 'Publish'}</span>
            </button>

            <button
              type="button"
              onClick={lockStudio}
              aria-label="Lock studio"
              title="Lock Studio"
              className="p-2 rounded-xl border border-[#064E3B] text-[#8EA8A0] hover:text-[#F8FAFC] cursor-pointer"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Publish Result Banner */}
        {lastPublishInfo && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-3">
            <div
              className={`rounded-xl px-4 py-2.5 text-xs border flex flex-wrap items-center justify-between gap-3 ${
                lastPublishInfo.ok
                  ? 'bg-[#064E3B]/40 border-[#10B981]/40 text-[#D7E6E1]'
                  : 'bg-rose-950/40 border-rose-500/35 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {lastPublishInfo.ok && <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />}
                <span>
                  {lastPublishInfo.ok
                    ? lastPublishInfo.mode === 'server' || lastPublishInfo.mode === 'github'
                      ? `Published to live portfolio & committed to GitHub (${lastPublishInfo.branch ?? 'main'}${
                          lastPublishInfo.uploadedFiles?.length
                            ? `, ${lastPublishInfo.uploadedFiles.length} file(s)`
                            : ''
                        }). Redeploying live site automatically.`
                      : 'Published to live portfolio in this browser. Connect GitHub anytime to commit directly to your repo.'
                    : `Publish error: ${lastPublishInfo.error}`}
                </span>
                {lastPublishInfo.warning && (
                  <span className="text-amber-300">({lastPublishInfo.warning})</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {lastPublishInfo.commitUrl && (
                  <a
                    href={lastPublishInfo.commitUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#34D399] hover:underline"
                  >
                    <span>Commit {lastPublishInfo.commitSha?.slice(0, 7)}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {lastPublishInfo.ok && (
                  <button
                    type="button"
                    onClick={onExitStudio}
                    className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F8FAFC] underline hover:text-[#34D399] cursor-pointer"
                  >
                    Open Live Portfolio →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Studio Workspace */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-4">
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
            {STUDIO_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#064E3B]/65 border border-[#10B981]/45 text-[#F8FAFC]'
                      : 'bg-[#071310] border border-[#10B981]/12 text-[#8EA8A0] hover:text-[#F8FAFC] hover:border-[#10B981]/30'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#10B981]' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Backup & Tools Card */}
          <div className="rounded-2xl bg-[#071310] border border-[#10B981]/16 p-4 space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#84A198]">
              Backup &amp; Utilities
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#064E3B] text-xs text-[#D7E6E1] hover:border-[#10B981] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <input
                ref={jsonInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => {
                  void handleImportJsonFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#064E3B] text-xs text-[#D7E6E1] hover:border-[#10B981] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDraftToBundled();
                  setJsonStatus('Draft reset to bundled defaults (click Publish to apply).');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#064E3B] text-xs text-[#8EA8A0] hover:text-amber-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
            </div>
            {jsonStatus && <p className="text-[11px] text-[#34D399]">{jsonStatus}</p>}
          </div>
        </aside>

        {/* Active Section Editor */}
        <main className="lg:col-span-9 space-y-6 pb-12">
          {activeTab === 'identity' && (
            <>
              <StudioSectionCard
                title="Brand Identity & 3D Hero Stage"
                description="Controls the top-left wordmark, your name, role, location, and the interactive 3D pebble monogram letter."
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioTextInput
                    label="Brand Mark (Header)"
                    value={draft.profile.brandMark}
                    onChange={(brandMark) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, brandMark },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Full Name"
                    value={draft.profile.fullName}
                    onChange={(fullName) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, fullName },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Role / Title"
                    value={draft.profile.role}
                    onChange={(role) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, role },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Location / Availability"
                    value={draft.profile.location}
                    onChange={(location) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, location },
                      }))
                    }
                  />
                </div>

                <div>
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB5AE] mb-2">
                    3D Hero Pebble Monogram Letter
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {MONOGRAM_LETTER_OPTIONS.map((letter) => {
                      const active = draft.profile.monogram === letter;
                      return (
                        <button
                          key={letter}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, monogram: letter as MonogramLetter },
                            }))
                          }
                          className={`w-12 h-12 rounded-xl border font-display text-lg font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#10B981] border-[#10B981] text-[#040B09]'
                              : 'bg-[#040B09] border-[#064E3B] text-[#9EB5AE] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </StudioSectionCard>

              <StudioSectionCard
                title="Hero Headline & Action Buttons"
                description="Edit the large editorial H1 headline, lead paragraph, and Hero CTA labels."
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <StudioTextInput
                    label="Headline Prefix"
                    value={draft.profile.heroHeadline.prefix}
                    onChange={(prefix) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          heroHeadline: { ...prev.profile.heroHeadline, prefix },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Italic Emerald Word"
                    value={draft.profile.heroHeadline.accent}
                    onChange={(accent) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          heroHeadline: { ...prev.profile.heroHeadline, accent },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Headline Suffix"
                    value={draft.profile.heroHeadline.suffix}
                    onChange={(suffix) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          heroHeadline: { ...prev.profile.heroHeadline, suffix },
                        },
                      }))
                    }
                  />
                </div>

                <StudioTextArea
                  label="Hero Lead Paragraph"
                  rows={2}
                  value={draft.profile.heroLead}
                  onChange={(heroLead) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, heroLead },
                    }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <StudioTextInput
                    label="Primary Button Label"
                    value={draft.sections.hero.exploreCtaLabel}
                    onChange={(exploreCtaLabel) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          hero: { ...prev.sections.hero, exploreCtaLabel },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Resume Button (Modal)"
                    value={draft.sections.hero.resumeFallbackLabel}
                    onChange={(resumeFallbackLabel) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          hero: { ...prev.sections.hero, resumeFallbackLabel },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Resume Button (Direct PDF)"
                    value={draft.sections.hero.resumeDownloadLabel}
                    onChange={(resumeDownloadLabel) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          hero: { ...prev.sections.hero, resumeDownloadLabel },
                        },
                      }))
                    }
                  />
                </div>
              </StudioSectionCard>

              <StudioSectionCard
                title={`Hero Metric Strip (${draft.profile.stats.length})`}
                actions={
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          stats: [...prev.profile.stats, { value: '10+', label: 'New Metric' }],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Stat</span>
                  </button>
                }
              >
                <div className="space-y-3">
                  {draft.profile.stats.map((stat, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end rounded-xl bg-[#040B09] border border-[#064E3B] p-3"
                    >
                      <div className="sm:col-span-4">
                        <StudioTextInput
                          label="Value"
                          value={stat.value}
                          onChange={(value) => {
                            const next = [...draft.profile.stats];
                            next[idx] = { ...next[idx], value };
                            setDraft((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, stats: next },
                            }));
                          }}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <StudioTextInput
                          label="Label"
                          value={stat.label}
                          onChange={(label) => {
                            const next = [...draft.profile.stats];
                            next[idx] = { ...next[idx], label };
                            setDraft((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, stats: next },
                            }));
                          }}
                        />
                      </div>
                      <div className="sm:col-span-2 flex justify-end">
                        <StudioItemReorderControls
                          index={idx}
                          total={draft.profile.stats.length}
                          onMove={(dir) =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: {
                                ...prev.profile,
                                stats: reorderArrayItem(prev.profile.stats, idx, dir),
                              },
                            }))
                          }
                          onDelete={() =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: {
                                ...prev.profile,
                                stats: prev.profile.stats.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </StudioSectionCard>

              <StudioSectionCard
                title="Top Navigation Bar & Page SEO"
                description="Customize the header capsule link labels and browser tab metadata."
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {(
                    [
                      ['about', 'About Link'],
                      ['work', 'Work Link'],
                      ['skills', 'Skills Link'],
                      ['services', 'Services Link'],
                      ['experience', 'Experience Link'],
                      ['archive', 'Archive Link'],
                      ['contact', 'Contact Link'],
                      ['menu', 'Menu Button'],
                      ['backToWork', 'Case Study Back'],
                    ] as const
                  ).map(([key, label]) => (
                    <StudioTextInput
                      key={key}
                      label={label}
                      value={draft.sections.nav[key]}
                      onChange={(val) =>
                        setDraft((prev) => ({
                          ...prev,
                          sections: {
                            ...prev.sections,
                            nav: { ...prev.sections.nav, [key]: val },
                          },
                        }))
                      }
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-4 pt-3 border-t border-[#10B981]/14">
                  <StudioTextInput
                    label="Browser Tab Title"
                    value={draft.sections.seo.pageTitle}
                    onChange={(pageTitle) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          seo: { ...prev.sections.seo, pageTitle },
                        },
                      }))
                    }
                  />
                  <StudioTextArea
                    label="Meta Description"
                    rows={2}
                    value={draft.sections.seo.pageDescription}
                    onChange={(pageDescription) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          seo: { ...prev.sections.seo, pageDescription },
                        },
                      }))
                    }
                  />
                </div>
              </StudioSectionCard>
            </>
          )}

          {activeTab === 'about' && (
            <>
              <StudioSectionCard
                title="About Me Section & Images"
                description="Edit the scroll-reveal statement, highlighted words, detailed background paragraphs, and upload photos."
              >
                <StudioTextInput
                  label="Section Eyebrow"
                  value={draft.sections.about.eyebrow}
                  onChange={(eyebrow) =>
                    setDraft((prev) => ({
                      ...prev,
                      sections: {
                        ...prev.sections,
                        about: { ...prev.sections.about, eyebrow },
                      },
                    }))
                  }
                />

                <StudioTextArea
                  label="Scroll-Reveal Short Intro"
                  rows={3}
                  value={draft.profile.aboutShortIntro}
                  onChange={(aboutShortIntro) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, aboutShortIntro },
                    }))
                  }
                />

                <StudioStringListEditor
                  label="Emerald Highlight Words (exact word matches)"
                  items={draft.profile.aboutHighlightWords}
                  addLabel="Word"
                  onChange={(aboutHighlightWords) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, aboutHighlightWords },
                    }))
                  }
                />

                <StudioStringListEditor
                  label="Detailed Background Paragraphs"
                  items={draft.profile.aboutDetailedBackground}
                  multiline
                  addLabel="Paragraph"
                  onChange={(aboutDetailedBackground) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, aboutDetailedBackground },
                    }))
                  }
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-[#10B981]/14">
                  <StudioMediaUploadField
                    label="About Studio Portrait"
                    value={draft.profile.aboutImage}
                    resolvedPreviewUrl={resolveAssetUrl(draft.profile.aboutImage)}
                    accept="image/*"
                    kind="image"
                    onChangeUrl={(aboutImage) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, aboutImage },
                      }))
                    }
                    onUploadFile={stageAssetFile}
                  />

                  <StudioMediaUploadField
                    label="Profile Avatar Photo"
                    value={draft.profile.profilePhoto}
                    resolvedPreviewUrl={resolveAssetUrl(draft.profile.profilePhoto)}
                    accept="image/*"
                    kind="image"
                    onChangeUrl={(profilePhoto) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, profilePhoto },
                      }))
                    }
                    onUploadFile={stageAssetFile}
                  />
                </div>
              </StudioSectionCard>

              <StudioSectionCard
                title="Dual-Zone Particle Morph Pillars"
                description="Edit the left (Engineering) and right (Interactive Direction) interactive particle zones."
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {(['left', 'right'] as const).map((side) => {
                    const pillar = draft.profile.collaborationPillars[side];
                    const updatePillar = (patch: Partial<typeof pillar>) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          collaborationPillars: {
                            ...prev.profile.collaborationPillars,
                            [side]: {
                              ...prev.profile.collaborationPillars[side],
                              ...patch,
                            },
                          },
                        },
                      }));
                    return (
                      <div
                        key={side}
                        className="rounded-xl bg-[#040B09] border border-[#064E3B] p-4 space-y-3"
                      >
                        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#10B981]">
                          {side === 'left' ? 'Left Zone (Resume CTA)' : 'Right Zone (Contact CTA)'}
                        </p>
                        <StudioTextInput
                          label="Kicker"
                          value={pillar.kicker}
                          onChange={(kicker) => updatePillar({ kicker })}
                        />
                        <StudioTextInput
                          label="Title"
                          value={pillar.title}
                          onChange={(title) => updatePillar({ title })}
                        />
                        <StudioTextArea
                          label="Description"
                          rows={2}
                          value={pillar.description}
                          onChange={(description) => updatePillar({ description })}
                        />
                        <StudioTextInput
                          label="Button Label"
                          value={pillar.ctaLabel}
                          onChange={(ctaLabel) => updatePillar({ ctaLabel })}
                        />
                      </div>
                    );
                  })}
                </div>
              </StudioSectionCard>
            </>
          )}

          {activeTab === 'projects' && (
            <StudioProjectsEditor
              draft={draft}
              setDraft={setDraft}
              resolveAssetUrl={resolveAssetUrl}
              stageAssetFile={stageAssetFile}
            />
          )}

          {activeTab === 'skills-services' && (
            <>
              <StudioSectionCard
                title="Skills & Stack Section"
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      const nextIndex = String(draft.skills.length + 1).padStart(2, '0');
                      const newGroup: SkillGroup = {
                        id: `skill-${Date.now()}`,
                        index: nextIndex,
                        title: 'New Skill Domain',
                        description: 'Describe your expertise in this domain.',
                        items: ['Skill 1', 'Skill 2'],
                      };
                      setDraft((prev) => ({
                        ...prev,
                        skills: [...prev.skills, newGroup],
                      }));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Skill Group</span>
                  </button>
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioTextInput
                    label="Skills Eyebrow"
                    value={draft.sections.skills.eyebrow}
                    onChange={(eyebrow) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          skills: { ...prev.sections.skills, eyebrow },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Skills Heading"
                    value={draft.profile.skillsHeading}
                    onChange={(skillsHeading) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, skillsHeading },
                      }))
                    }
                  />
                </div>
                <StudioTextArea
                  label="Skills Summary"
                  rows={2}
                  value={draft.profile.skillsSummary}
                  onChange={(skillsSummary) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, skillsSummary },
                    }))
                  }
                />

                <div className="space-y-4 pt-2">
                  {draft.skills.map((group, idx) => {
                    const updateGroup = (patch: Partial<SkillGroup>) => {
                      const next = [...draft.skills];
                      next[idx] = { ...next[idx], ...patch };
                      setDraft((prev) => ({ ...prev, skills: next }));
                    };
                    return (
                      <div
                        key={group.id}
                        className="rounded-xl bg-[#040B09] border border-[#064E3B] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#10B981]">
                            {group.index} · {group.title}
                          </span>
                          <StudioItemReorderControls
                            index={idx}
                            total={draft.skills.length}
                            onMove={(dir) =>
                              setDraft((prev) => ({
                                ...prev,
                                skills: reorderArrayItem(prev.skills, idx, dir),
                              }))
                            }
                            onDelete={() =>
                              setDraft((prev) => ({
                                ...prev,
                                skills: prev.skills.filter((_, i) => i !== idx),
                              }))
                            }
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <StudioTextInput
                            label="Index"
                            value={group.index}
                            onChange={(index) => updateGroup({ index })}
                          />
                          <div className="sm:col-span-3">
                            <StudioTextInput
                              label="Group Title"
                              value={group.title}
                              onChange={(title) => updateGroup({ title })}
                            />
                          </div>
                        </div>
                        <StudioTextArea
                          label="Description"
                          rows={2}
                          value={group.description}
                          onChange={(description) => updateGroup({ description })}
                        />
                        <StudioStringListEditor
                          label="Skills"
                          items={group.items}
                          addLabel="Skill"
                          onChange={(items) => updateGroup({ items })}
                        />
                      </div>
                    );
                  })}
                </div>
              </StudioSectionCard>

              <StudioSectionCard
                title={`Freelance Services (${draft.services.length})`}
                description="If you remove all services, the Freelance Services section hides automatically on the live site."
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      const nextIndex = String(draft.services.length + 1).padStart(2, '0');
                      const newSrv: ServiceItem = {
                        id: `srv-${Date.now()}`,
                        index: nextIndex,
                        title: 'New Service Offering',
                        description: 'What is included and who this service helps.',
                        deliverables: ['Deliverable 1', 'Deliverable 2'],
                      };
                      setDraft((prev) => ({
                        ...prev,
                        services: [...prev.services, newSrv],
                      }));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Service</span>
                  </button>
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioTextInput
                    label="Services Eyebrow"
                    value={draft.sections.services.eyebrow}
                    onChange={(eyebrow) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          services: { ...prev.sections.services, eyebrow },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Services Heading"
                    value={draft.sections.services.heading}
                    onChange={(heading) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          services: { ...prev.sections.services, heading },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Top CTA Button"
                    value={draft.sections.services.requestProposalCta}
                    onChange={(requestProposalCta) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          services: { ...prev.sections.services, requestProposalCta },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Card Action Label"
                    value={draft.sections.services.cardCta}
                    onChange={(cardCta) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          services: { ...prev.sections.services, cardCta },
                        },
                      }))
                    }
                  />
                </div>

                <div className="space-y-4 pt-2">
                  {draft.services.map((srv, idx) => {
                    const updateSrv = (patch: Partial<ServiceItem>) => {
                      const next = [...draft.services];
                      next[idx] = { ...next[idx], ...patch };
                      setDraft((prev) => ({ ...prev, services: next }));
                    };
                    return (
                      <div
                        key={srv.id}
                        className="rounded-xl bg-[#040B09] border border-[#064E3B] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#10B981]">
                            {srv.index} · {srv.title}
                          </span>
                          <StudioItemReorderControls
                            index={idx}
                            total={draft.services.length}
                            onMove={(dir) =>
                              setDraft((prev) => ({
                                ...prev,
                                services: reorderArrayItem(prev.services, idx, dir),
                              }))
                            }
                            onDelete={() =>
                              setDraft((prev) => ({
                                ...prev,
                                services: prev.services.filter((_, i) => i !== idx),
                              }))
                            }
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <StudioTextInput
                            label="Index"
                            value={srv.index}
                            onChange={(index) => updateSrv({ index })}
                          />
                          <div className="sm:col-span-3">
                            <StudioTextInput
                              label="Service Title"
                              value={srv.title}
                              onChange={(title) => updateSrv({ title })}
                            />
                          </div>
                        </div>
                        <StudioTextArea
                          label="Description"
                          rows={2}
                          value={srv.description}
                          onChange={(description) => updateSrv({ description })}
                        />
                        <StudioStringListEditor
                          label="Deliverables"
                          items={srv.deliverables}
                          addLabel="Deliverable"
                          onChange={(deliverables) => updateSrv({ deliverables })}
                        />
                      </div>
                    );
                  })}
                </div>
              </StudioSectionCard>
            </>
          )}

          {activeTab === 'experience-edu' && (
            <>
              <StudioSectionCard title="Experience & Education Headings">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioTextInput
                    label="Section Eyebrow"
                    value={draft.sections.experience.eyebrow}
                    onChange={(eyebrow) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          experience: { ...prev.sections.experience, eyebrow },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Education Sub-Label"
                    value={draft.sections.experience.educationLabel}
                    onChange={(educationLabel) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          experience: { ...prev.sections.experience, educationLabel },
                        },
                      }))
                    }
                  />
                </div>
                <StudioTextInput
                  label="Main Experience Heading"
                  value={draft.profile.experienceHeading}
                  onChange={(experienceHeading) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, experienceHeading },
                    }))
                  }
                />
                <StudioTextArea
                  label="Approach Summary"
                  rows={2}
                  value={draft.profile.approachSummary}
                  onChange={(approachSummary) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, approachSummary },
                    }))
                  }
                />
              </StudioSectionCard>

              <StudioSectionCard
                title={`Education (${draft.profile.education.length})`}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      const newEdu: EducationItem = {
                        id: `edu-${Date.now()}`,
                        college: 'University / Institute Name',
                        degree: 'Degree / Program',
                        years: '2022 — 2026',
                        grade: '',
                        achievements: [],
                      };
                      setDraft((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          education: [...prev.profile.education, newEdu],
                        },
                      }));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Education</span>
                  </button>
                }
              >
                <div className="space-y-4">
                  {draft.profile.education.map((edu, idx) => {
                    const updateEdu = (patch: Partial<EducationItem>) => {
                      const next = [...draft.profile.education];
                      next[idx] = { ...next[idx], ...patch };
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, education: next },
                      }));
                    };
                    return (
                      <div
                        key={edu.id}
                        className="rounded-xl bg-[#040B09] border border-[#064E3B] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#10B981]">
                            {edu.degree}
                          </span>
                          <StudioItemReorderControls
                            index={idx}
                            total={draft.profile.education.length}
                            onMove={(dir) =>
                              setDraft((prev) => ({
                                ...prev,
                                profile: {
                                  ...prev.profile,
                                  education: reorderArrayItem(prev.profile.education, idx, dir),
                                },
                              }))
                            }
                            onDelete={() =>
                              setDraft((prev) => ({
                                ...prev,
                                profile: {
                                  ...prev.profile,
                                  education: prev.profile.education.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <StudioTextInput
                            label="Degree"
                            value={edu.degree}
                            onChange={(degree) => updateEdu({ degree })}
                          />
                          <StudioTextInput
                            label="College / Institute"
                            value={edu.college}
                            onChange={(college) => updateEdu({ college })}
                          />
                          <StudioTextInput
                            label="Years"
                            value={edu.years}
                            onChange={(years) => updateEdu({ years })}
                          />
                          <StudioTextInput
                            label="Grade / CGPA (optional)"
                            value={edu.grade ?? ''}
                            onChange={(grade) => updateEdu({ grade: grade || undefined })}
                          />
                        </div>
                        <StudioStringListEditor
                          label="Academic Highlights"
                          items={edu.achievements}
                          addLabel="Highlight"
                          onChange={(achievements) => updateEdu({ achievements })}
                        />
                      </div>
                    );
                  })}
                </div>
              </StudioSectionCard>

              <StudioSectionCard
                title={`Experience Timeline (${draft.experience.length})`}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      const newExp: ExperienceItem = {
                        id: `exp-${Date.now()}`,
                        type: 'Full-Time',
                        period: '2026 — Present',
                        role: 'New Role',
                        company: 'Company Name',
                        location: 'Remote',
                        summary: 'Describe your role and core impact.',
                        highlights: ['Key achievement or project outcome'],
                      };
                      setDraft((prev) => ({
                        ...prev,
                        experience: [newExp, ...prev.experience],
                      }));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Experience</span>
                  </button>
                }
              >
                <div className="space-y-4">
                  {draft.experience.map((exp, idx) => {
                    const updateExp = (patch: Partial<ExperienceItem>) => {
                      const next = [...draft.experience];
                      next[idx] = { ...next[idx], ...patch };
                      setDraft((prev) => ({ ...prev, experience: next }));
                    };
                    return (
                      <div
                        key={exp.id}
                        className="rounded-xl bg-[#040B09] border border-[#064E3B] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#10B981]">
                            {exp.role} · {exp.company}
                          </span>
                          <StudioItemReorderControls
                            index={idx}
                            total={draft.experience.length}
                            onMove={(dir) =>
                              setDraft((prev) => ({
                                ...prev,
                                experience: reorderArrayItem(prev.experience, idx, dir),
                              }))
                            }
                            onDelete={() =>
                              setDraft((prev) => ({
                                ...prev,
                                experience: prev.experience.filter((_, i) => i !== idx),
                              }))
                            }
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <StudioTextInput
                            label="Role"
                            value={exp.role}
                            onChange={(role) => updateExp({ role })}
                          />
                          <StudioTextInput
                            label="Company"
                            value={exp.company}
                            onChange={(company) => updateExp({ company })}
                          />
                          <StudioField label="Type">
                            <select
                              value={exp.type}
                              onChange={(e) =>
                                updateExp({ type: e.target.value as ExperienceType })
                              }
                              className={STUDIO_INPUT_CLASS}
                            >
                              <option value="Full-Time">Full-Time</option>
                              <option value="Internship">Internship</option>
                              <option value="Freelance">Freelance</option>
                            </select>
                          </StudioField>
                          <StudioTextInput
                            label="Period"
                            value={exp.period}
                            onChange={(period) => updateExp({ period })}
                          />
                          <StudioTextInput
                            label="Location"
                            value={exp.location}
                            onChange={(location) => updateExp({ location })}
                          />
                        </div>
                        <StudioTextArea
                          label="Summary"
                          rows={2}
                          value={exp.summary}
                          onChange={(summary) => updateExp({ summary })}
                        />
                        <StudioStringListEditor
                          label="Highlights"
                          items={exp.highlights}
                          addLabel="Highlight"
                          onChange={(highlights) => updateExp({ highlights })}
                        />
                      </div>
                    );
                  })}
                </div>
              </StudioSectionCard>
            </>
          )}

          {activeTab === 'achievements-testimonials' && (
            <>
              <StudioSectionCard
                title={`Certifications, Awards & Hackathons (${draft.achievements.length})`}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      const newAch: AchievementItem = {
                        id: `ach-${Date.now()}`,
                        category: 'Certification',
                        title: 'New Certification or Award',
                        issuer: 'Issuing Organization',
                        year: String(new Date().getFullYear()),
                        detail: '',
                      };
                      setDraft((prev) => ({
                        ...prev,
                        achievements: [newAch, ...prev.achievements],
                      }));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioTextInput
                    label="Achievements Eyebrow"
                    value={draft.sections.experience.achievementsEyebrow}
                    onChange={(achievementsEyebrow) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          experience: { ...prev.sections.experience, achievementsEyebrow },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Achievements Heading"
                    value={draft.sections.experience.achievementsHeading}
                    onChange={(achievementsHeading) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          experience: { ...prev.sections.experience, achievementsHeading },
                        },
                      }))
                    }
                  />
                </div>

                <div className="space-y-4">
                  {draft.achievements.map((item, idx) => {
                    const updateItem = (patch: Partial<AchievementItem>) => {
                      const next = [...draft.achievements];
                      next[idx] = { ...next[idx], ...patch };
                      setDraft((prev) => ({ ...prev, achievements: next }));
                    };
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl bg-[#040B09] border border-[#064E3B] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#10B981]">
                            [{item.category}] {item.title}
                          </span>
                          <StudioItemReorderControls
                            index={idx}
                            total={draft.achievements.length}
                            onMove={(dir) =>
                              setDraft((prev) => ({
                                ...prev,
                                achievements: reorderArrayItem(prev.achievements, idx, dir),
                              }))
                            }
                            onDelete={() =>
                              setDraft((prev) => ({
                                ...prev,
                                achievements: prev.achievements.filter((_, i) => i !== idx),
                              }))
                            }
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <StudioField label="Category">
                            <select
                              value={item.category}
                              onChange={(e) =>
                                updateItem({
                                  category: e.target.value as AchievementItem['category'],
                                })
                              }
                              className={STUDIO_INPUT_CLASS}
                            >
                              <option value="Certification">Certification</option>
                              <option value="Award">Award</option>
                              <option value="Hackathon">Hackathon</option>
                              <option value="Workshop">Workshop</option>
                            </select>
                          </StudioField>
                          <div className="sm:col-span-2">
                            <StudioTextInput
                              label="Title"
                              value={item.title}
                              onChange={(title) => updateItem({ title })}
                            />
                          </div>
                          <StudioTextInput
                            label="Year"
                            value={item.year}
                            onChange={(year) => updateItem({ year })}
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <StudioTextInput
                            label="Issuer"
                            value={item.issuer}
                            onChange={(issuer) => updateItem({ issuer })}
                          />
                          <StudioTextInput
                            label="Credential URL (optional)"
                            value={item.url ?? ''}
                            onChange={(url) => updateItem({ url: url || undefined })}
                          />
                        </div>
                        <StudioTextArea
                          label="Details (optional)"
                          rows={2}
                          value={item.detail ?? ''}
                          onChange={(detail) => updateItem({ detail: detail || undefined })}
                        />
                      </div>
                    );
                  })}
                </div>
              </StudioSectionCard>

              <StudioSectionCard
                title={`Testimonials / Partner Notes (${draft.testimonials.length})`}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      const newTest: TestimonialItem = {
                        id: `test-${Date.now()}`,
                        quote: 'Share collaborator or client feedback here.',
                        name: 'Client Name',
                        role: 'Role',
                        organization: 'Company',
                        outcome: 'Measured outcome',
                      };
                      setDraft((prev) => ({
                        ...prev,
                        testimonials: [...prev.testimonials, newTest],
                      }));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Testimonial</span>
                  </button>
                }
              >
                <StudioTextInput
                  label="Partner Notes Eyebrow"
                  value={draft.sections.experience.partnerNotesLabel}
                  onChange={(partnerNotesLabel) =>
                    setDraft((prev) => ({
                      ...prev,
                      sections: {
                        ...prev.sections,
                        experience: { ...prev.sections.experience, partnerNotesLabel },
                      },
                    }))
                  }
                />

                <div className="space-y-4">
                  {draft.testimonials.map((t, idx) => {
                    const updateTest = (patch: Partial<TestimonialItem>) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...next[idx], ...patch };
                      setDraft((prev) => ({ ...prev, testimonials: next }));
                    };
                    return (
                      <div
                        key={t.id}
                        className="rounded-xl bg-[#040B09] border border-[#064E3B] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#10B981]">
                            {t.name} · {t.organization}
                          </span>
                          <StudioItemReorderControls
                            index={idx}
                            total={draft.testimonials.length}
                            onMove={(dir) =>
                              setDraft((prev) => ({
                                ...prev,
                                testimonials: reorderArrayItem(prev.testimonials, idx, dir),
                              }))
                            }
                            onDelete={() =>
                              setDraft((prev) => ({
                                ...prev,
                                testimonials: prev.testimonials.filter((_, i) => i !== idx),
                              }))
                            }
                          />
                        </div>
                        <StudioTextArea
                          label="Quote"
                          rows={2}
                          value={t.quote}
                          onChange={(quote) => updateTest({ quote })}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <StudioTextInput
                            label="Name"
                            value={t.name}
                            onChange={(name) => updateTest({ name })}
                          />
                          <StudioTextInput
                            label="Role"
                            value={t.role}
                            onChange={(role) => updateTest({ role })}
                          />
                          <StudioTextInput
                            label="Organization"
                            value={t.organization}
                            onChange={(organization) => updateTest({ organization })}
                          />
                          <StudioTextInput
                            label="Outcome Highlight"
                            value={t.outcome}
                            onChange={(outcome) => updateTest({ outcome })}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </StudioSectionCard>
            </>
          )}

          {activeTab === 'contact-footer' && (
            <>
              <StudioSectionCard
                title="Direct Contact, WhatsApp & Resume PDF"
                description="Update your email, WhatsApp chat details, Resume PDF file, and social links."
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioTextInput
                    label="Contact Email"
                    type="email"
                    value={draft.profile.email}
                    onChange={(email) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, email },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="WhatsApp Number"
                    value={draft.profile.whatsappNumber}
                    onChange={(whatsappNumber) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, whatsappNumber },
                      }))
                    }
                  />
                </div>

                <StudioTextArea
                  label="WhatsApp Pre-Filled Message"
                  rows={2}
                  value={draft.profile.whatsappMessage}
                  onChange={(whatsappMessage) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, whatsappMessage },
                    }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-2 border-t border-[#10B981]/14">
                  <div className="sm:col-span-2">
                    <StudioMediaUploadField
                      label="Resume PDF File"
                      value={draft.profile.resumePdfUrl}
                      resolvedPreviewUrl={resolveAssetUrl(draft.profile.resumePdfUrl)}
                      accept="application/pdf,.pdf"
                      kind="pdf"
                      hint="Leave blank to show Print / Save PDF modal"
                      onChangeUrl={(resumePdfUrl) =>
                        setDraft((prev) => ({
                          ...prev,
                          profile: { ...prev.profile, resumePdfUrl },
                        }))
                      }
                      onUploadFile={stageAssetFile}
                    />
                  </div>
                  <StudioTextInput
                    label="Download Filename"
                    value={draft.profile.resumeFileName}
                    onChange={(resumeFileName) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, resumeFileName },
                      }))
                    }
                  />
                </div>

                <div className="pt-3 border-t border-[#10B981]/14 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB5AE]">
                      Social Links ({draft.profile.socials.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          profile: {
                            ...prev.profile,
                            socials: [
                              ...prev.profile.socials,
                              { label: 'New Social', url: 'https://' },
                            ],
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#064E3B]/50 border border-[#10B981]/30 font-mono text-[10px] text-[#34D399] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Social</span>
                    </button>
                  </div>

                  {draft.profile.socials.map((soc, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                    >
                      <input
                        type="text"
                        value={soc.label}
                        placeholder="Label (e.g. GitHub)"
                        onChange={(e) => {
                          const next = [...draft.profile.socials];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setDraft((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, socials: next },
                          }));
                        }}
                        className={`${STUDIO_INPUT_CLASS} sm:col-span-4`}
                      />
                      <input
                        type="text"
                        value={soc.url}
                        placeholder="https://..."
                        onChange={(e) => {
                          const next = [...draft.profile.socials];
                          next[idx] = { ...next[idx], url: e.target.value };
                          setDraft((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, socials: next },
                          }));
                        }}
                        className={`${STUDIO_INPUT_CLASS} sm:col-span-6`}
                      />
                      <div className="sm:col-span-2 flex justify-end">
                        <StudioItemReorderControls
                          index={idx}
                          total={draft.profile.socials.length}
                          onMove={(dir) =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: {
                                ...prev.profile,
                                socials: reorderArrayItem(prev.profile.socials, idx, dir),
                              },
                            }))
                          }
                          onDelete={() =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: {
                                ...prev.profile,
                                socials: prev.profile.socials.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </StudioSectionCard>

              <StudioSectionCard title="Contact Drawer Copy & Options">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <StudioTextInput
                    label="Drawer Eyebrow"
                    value={draft.sections.contact.drawerEyebrow}
                    onChange={(drawerEyebrow) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          contact: { ...prev.sections.contact, drawerEyebrow },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Heading Prefix"
                    value={draft.sections.contact.drawerTitlePrefix}
                    onChange={(drawerTitlePrefix) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          contact: { ...prev.sections.contact, drawerTitlePrefix },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Heading Italic Accent"
                    value={draft.sections.contact.drawerTitleAccent}
                    onChange={(drawerTitleAccent) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          contact: { ...prev.sections.contact, drawerTitleAccent },
                        },
                      }))
                    }
                  />
                </div>
                <StudioTextArea
                  label="Drawer Description"
                  rows={2}
                  value={draft.sections.contact.drawerDescription}
                  onChange={(drawerDescription) =>
                    setDraft((prev) => ({
                      ...prev,
                      sections: {
                        ...prev.sections,
                        contact: { ...prev.sections.contact, drawerDescription },
                      },
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioTextInput
                    label="Submit Button Label"
                    value={draft.sections.contact.submitCta}
                    onChange={(submitCta) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          contact: { ...prev.sections.contact, submitCta },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Response Time Note"
                    value={draft.sections.contact.responseTimeNote}
                    onChange={(responseTimeNote) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          contact: { ...prev.sections.contact, responseTimeNote },
                        },
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <StudioStringListEditor
                    label="Engagement Scopes"
                    items={draft.sections.contact.scopes}
                    addLabel="Scope"
                    onChange={(scopes) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          contact: { ...prev.sections.contact, scopes },
                        },
                      }))
                    }
                  />
                  <StudioStringListEditor
                    label="Budget Ranges"
                    items={draft.sections.contact.budgets}
                    addLabel="Tier"
                    onChange={(budgets) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          contact: { ...prev.sections.contact, budgets },
                        },
                      }))
                    }
                  />
                </div>
              </StudioSectionCard>

              <StudioSectionCard title="Footer Headline & Buttons">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <StudioTextInput
                    label="Top Eyebrow"
                    value={draft.sections.footer.eyebrow}
                    onChange={(eyebrow) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          footer: { ...prev.sections.footer, eyebrow },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="CTA Headline Line 1"
                    value={draft.sections.footer.ctaLine1}
                    onChange={(ctaLine1) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          footer: { ...prev.sections.footer, ctaLine1 },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="CTA Headline Line 2 (Italic)"
                    value={draft.sections.footer.ctaLine2}
                    onChange={(ctaLine2) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          footer: { ...prev.sections.footer, ctaLine2 },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Primary Button Label"
                    value={draft.sections.footer.primaryCta}
                    onChange={(primaryCta) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          footer: { ...prev.sections.footer, primaryCta },
                        },
                      }))
                    }
                  />
                  <StudioTextInput
                    label="Back to Top Label"
                    value={draft.sections.footer.backToTopLabel}
                    onChange={(backToTopLabel) =>
                      setDraft((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          footer: { ...prev.sections.footer, backToTopLabel },
                        },
                      }))
                    }
                  />
                </div>
              </StudioSectionCard>
            </>
          )}
        </main>
      </div>

      {publishModalOpen && (
        <GitHubPublishModal
          open={publishModalOpen}
          config={githubConfig}
          isPublishing={isPublishing}
          stagedUploadCount={stagedUploadCount}
          onClose={() => setPublishModalOpen(false)}
          onSaveConfig={setGithubConfig}
          onPublishGitHub={async (commitMessage) => {
            const res = await publishChanges({ mode: 'github', commitMessage });
            if (!res.ok) {
              throw new Error(res.error ?? 'Failed to publish to GitHub.');
            }
            setPublishModalOpen(false);
          }}
          onPublishLocal={async () => {
            await publishChanges({ mode: 'local' });
            setPublishModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
