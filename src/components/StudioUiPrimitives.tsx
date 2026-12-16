import { useRef, useState, type ReactNode } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FileText,
  GitBranch,
  Github,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  testGitHubConnection,
  type GitHubConnectionResult,
  type GitHubPublishConfig,
} from '../services/githubPublish';

export function reorderArrayItem<T>(arr: T[], index: number, dir: -1 | 1): T[] {
  const nextIdx = index + dir;
  if (nextIdx < 0 || nextIdx >= arr.length) return arr;
  const copy = [...arr];
  const [moved] = copy.splice(index, 1);
  copy.splice(nextIdx, 0, moved);
  return copy;
}

export function StudioSectionCard({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-[#071310] border border-[#10B981]/18 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#10B981]/14">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">{title}</h3>
          {description && (
            <p className="mt-1 text-xs sm:text-sm text-[#8EA8A0] leading-relaxed">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

export function StudioField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB5AE]">
          {label}
        </span>
        {hint && <span className="text-[11px] text-[#5E7870]">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export const STUDIO_INPUT_CLASS =
  'w-full rounded-xl bg-[#040B09] border border-[#064E3B] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#4D6960] focus:outline-none focus:border-[#10B981] transition-colors';

export function StudioTextInput({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
}) {
  return (
    <StudioField label={label} hint={hint}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={STUDIO_INPUT_CLASS}
      />
    </StudioField>
  );
}

export function StudioTextArea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <StudioField label={label} hint={hint}>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${STUDIO_INPUT_CLASS} resize-y`}
      />
    </StudioField>
  );
}

export function StudioColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const safeHex = /^#[0-9A-Fa-f]{6}$/.test(value) ? value : '#10B981';
  return (
    <StudioField label={label}>
      <div className="flex items-center gap-2 rounded-xl bg-[#040B09] border border-[#064E3B] px-2.5 py-1.5">
        <input
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-7 rounded-md bg-transparent border-0 cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent font-mono text-xs text-[#F8FAFC] focus:outline-none"
        />
      </div>
    </StudioField>
  );
}

export function StudioStringListEditor({
  label,
  items,
  onChange,
  placeholder = 'Add item...',
  addLabel = 'Add',
  multiline = false,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  multiline?: boolean;
}) {
  const updateItem = (idx: number, val: string) => {
    const next = [...items];
    next[idx] = val;
    onChange(next);
  };

  const removeItem = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const addItem = () => {
    onChange([...items, '']);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB5AE]">
          {label} ({items.length})
        </span>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#064E3B]/50 border border-[#10B981]/30 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#34D399] hover:bg-[#059669]/40 cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          <span>{addLabel}</span>
        </button>
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            {multiline ? (
              <textarea
                rows={2}
                value={item}
                onChange={(e) => updateItem(idx, e.target.value)}
                placeholder={placeholder}
                className={`${STUDIO_INPUT_CLASS} resize-y`}
              />
            ) : (
              <input
                type="text"
                value={item}
                onChange={(e) => updateItem(idx, e.target.value)}
                placeholder={placeholder}
                className={STUDIO_INPUT_CLASS}
              />
            )}
            <button
              type="button"
              onClick={() => removeItem(idx)}
              aria-label={`Remove ${label} item ${idx + 1}`}
              className="p-2.5 rounded-xl bg-[#040B09] border border-[#064E3B] text-[#8EA8A0] hover:text-rose-400 hover:border-rose-400/50 transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-xs text-[#5E7870] italic">No items yet. Click {addLabel} to create one.</p>
        )}
      </div>
    </div>
  );
}

export function StudioMediaUploadField({
  label,
  value,
  resolvedPreviewUrl,
  accept,
  kind,
  onChangeUrl,
  onUploadFile,
  hint,
}: {
  label: string;
  value: string;
  resolvedPreviewUrl: string;
  accept: string;
  kind: 'image' | 'pdf';
  onChangeUrl: (nextUrl: string) => void;
  onUploadFile: (file: File) => Promise<string>;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setUploadError(null);
    setSizeWarning(
      file.size > 3 * 1024 * 1024
        ? `File is ${(file.size / (1024 * 1024)).toFixed(1)} MB; Vercel serverless publish limit is ~4.5 MB total.`
        : null
    );
    setUploading(true);
    try {
      const publicUrl = await onUploadFile(file);
      onChangeUrl(publicUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB5AE]">
          {label}
        </span>
        {hint && <span className="text-[11px] text-[#5E7870]">{hint}</span>}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        {kind === 'image' ? (
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#040B09] border border-[#064E3B] shrink-0 flex items-center justify-center">
            {resolvedPreviewUrl ? (
              <img
                src={resolvedPreviewUrl}
                alt={label}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-mono text-[10px] text-[#5E7870]">No image</span>
            )}
          </div>
        ) : (
          <div className="w-16 h-16 rounded-xl bg-[#040B09] border border-[#064E3B] shrink-0 flex flex-col items-center justify-center gap-1 text-[#10B981]">
            <FileText className="w-5 h-5" />
            <span className="font-mono text-[9px] uppercase">PDF</span>
          </div>
        )}

        <div className="flex-1 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChangeUrl(e.target.value)}
            placeholder={kind === 'image' ? '/src/assets/images/... or https://...' : '/uploads/resume.pdf or https://...'}
            className={STUDIO_INPUT_CLASS}
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              onChange={(e) => {
                const file = e.target.files?.[0];
                void handleFile(file);
                e.target.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#064E3B]/55 border border-[#10B981]/35 text-xs font-medium text-[#34D399] hover:bg-[#059669]/40 transition-colors cursor-pointer disabled:opacity-50"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{kind === 'image' ? 'Upload Image' : 'Upload PDF'}</span>
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChangeUrl('')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#064E3B] text-xs text-[#8EA8A0] hover:text-rose-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
          {sizeWarning && <p className="text-xs text-amber-300">{sizeWarning}</p>}
          {uploadError && <p className="text-xs text-rose-400">{uploadError}</p>}
        </div>
      </div>
    </div>
  );
}

export function StudioItemReorderControls({
  index,
  total,
  onMove,
  onDelete,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(-1)}
        aria-label="Move up"
        className="p-1.5 rounded-lg border border-[#064E3B] text-[#8EA8A0] hover:text-[#F8FAFC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronUp className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        disabled={index >= total - 1}
        onClick={() => onMove(1)}
        aria-label="Move down"
        className="p-1.5 rounded-lg border border-[#064E3B] text-[#8EA8A0] hover:text-[#F8FAFC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete item"
        className="p-1.5 rounded-lg border border-[#064E3B] text-[#8EA8A0] hover:text-rose-400 hover:border-rose-400/40 cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function GitHubPublishModal({
  open,
  config,
  isPublishing,
  stagedUploadCount,
  onClose,
  onSaveConfig,
  onPublishGitHub,
  onPublishLocal,
}: {
  open: boolean;
  config: GitHubPublishConfig;
  isPublishing: boolean;
  stagedUploadCount: number;
  onClose: () => void;
  onSaveConfig: (next: GitHubPublishConfig) => void;
  onPublishGitHub: (commitMessage: string) => Promise<void>;
  onPublishLocal: () => Promise<void>;
}) {
  const [localConfig, setLocalConfig] = useState<GitHubPublishConfig>(config);
  const [showToken, setShowToken] = useState(false);
  const [commitMessage, setCommitMessage] = useState('Update portfolio content via Studio');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<GitHubConnectionResult | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  if (!open) return null;

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    setPublishError(null);
    onSaveConfig(localConfig);
    const res = await testGitHubConnection(localConfig);
    setTestResult(res);
    if (res.ok && res.resolvedBranch && !localConfig.branch.trim()) {
      const updated = { ...localConfig, branch: res.resolvedBranch };
      setLocalConfig(updated);
      onSaveConfig(updated);
    }
    setTesting(false);
  };

  const handlePublishGit = async () => {
    setPublishError(null);
    onSaveConfig(localConfig);
    try {
      await onPublishGitHub(commitMessage);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'GitHub publish failed.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="GitHub Publish Settings"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B09]/86 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-[26px] bg-[#071310] border border-[#10B981]/28 text-[#F8FAFC] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#10B981]/16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#064E3B]/60 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
              <Github className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Publish directly to GitHub</h2>
              <p className="text-xs text-[#8EA8A0]">
                Commits <code className="text-[#34D399]">src/data/portfolioContent.json</code>
                {stagedUploadCount > 0 ? ` + ${stagedUploadCount} uploaded file(s)` : ''} to your repo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full border border-[#10B981]/20 flex items-center justify-center text-[#9EB5AE] hover:text-[#F8FAFC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="rounded-xl px-4 py-3 text-xs bg-[#064E3B]/25 border border-[#10B981]/25 text-[#9EB5AE] leading-relaxed">
            Tip: Set <code className="text-[#34D399]">GITHUB_TOKEN</code> &amp;{' '}
            <code className="text-[#34D399]">GITHUB_REPO</code> in local{' '}
            <code className="text-[#34D399]">.env</code> and Vercel Environment Variables so any phone or browser can publish in one tap without entering a token here.
          </div>

          <StudioTextInput
            label="GitHub Repository Link (or owner/repo)"
            value={localConfig.repoInput}
            onChange={(repoInput) => setLocalConfig({ ...localConfig, repoInput })}
            placeholder="https://github.com/username/portfolio"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StudioField label="Branch">
              <div className="relative">
                <GitBranch className="w-4 h-4 text-[#5E7870] absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={localConfig.branch}
                  onChange={(e) => setLocalConfig({ ...localConfig, branch: e.target.value })}
                  placeholder="main"
                  className={`${STUDIO_INPUT_CLASS} pl-10`}
                />
              </div>
            </StudioField>

            <StudioField label="GitHub Token (PAT)" hint="Stored only in this browser">
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  value={localConfig.token}
                  onChange={(e) => setLocalConfig({ ...localConfig, token: e.target.value })}
                  placeholder="ghp_... or github_pat_..."
                  className={`${STUDIO_INPUT_CLASS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowToken((prev) => !prev)}
                  aria-label={showToken ? 'Hide token' : 'Show token'}
                  className="absolute right-3 top-2.5 text-[#8EA8A0] hover:text-[#F8FAFC] cursor-pointer"
                >
                  {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </StudioField>
          </div>

          <StudioTextInput
            label="Commit Message"
            value={commitMessage}
            onChange={setCommitMessage}
            placeholder="Update portfolio content via Studio"
          />

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={testing}
              onClick={handleTest}
              className="px-4 py-2 rounded-xl border border-[#10B981]/35 bg-[#064E3B]/35 text-xs font-medium text-[#D7E6E1] hover:border-[#10B981] cursor-pointer disabled:opacity-50"
            >
              {testing ? 'Testing Connection...' : 'Save & Test GitHub Connection'}
            </button>
            {localConfig.token && (
              <button
                type="button"
                onClick={() => {
                  const cleared = { repoInput: localConfig.repoInput, branch: localConfig.branch, token: '' };
                  setLocalConfig(cleared);
                  onSaveConfig(cleared);
                  setTestResult(null);
                }}
                className="text-xs text-[#8EA8A0] hover:text-rose-300 cursor-pointer"
              >
                Clear Token
              </button>
            )}
          </div>

          {testResult && (
            <div
              className={`rounded-xl px-4 py-3 text-xs border ${
                testResult.ok
                  ? 'bg-[#064E3B]/35 border-[#10B981]/40 text-[#34D399]'
                  : 'bg-rose-950/40 border-rose-500/35 text-rose-300'
              }`}
            >
              {testResult.ok ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Connected to <strong>{testResult.fullName}</strong> (branch{' '}
                    <code>{testResult.resolvedBranch}</code>
                    {testResult.canPush ? ', push access verified' : ', read-only check'}).
                  </span>
                </div>
              ) : (
                <span>{testResult.error}</span>
              )}
            </div>
          )}

          {publishError && (
            <div className="rounded-xl px-4 py-3 text-xs bg-rose-950/40 border border-rose-500/35 text-rose-300">
              {publishError}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#10B981]/16 bg-[#040B09]/60 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={isPublishing}
            onClick={() => void onPublishLocal()}
            className="px-4 py-2.5 rounded-xl border border-[#064E3B] text-xs font-medium text-[#9EB5AE] hover:text-[#F8FAFC] hover:border-[#10B981]/40 cursor-pointer disabled:opacity-50"
          >
            Publish Locally Only (This Browser)
          </button>

          <button
            type="button"
            disabled={isPublishing || !localConfig.repoInput.trim() || !localConfig.token.trim()}
            onClick={() => void handlePublishGit()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#040B09] text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Github className="w-4 h-4" />}
            <span>{isPublishing ? 'Publishing...' : 'Publish to GitHub & Live'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
