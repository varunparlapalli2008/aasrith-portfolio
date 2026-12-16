import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  clonePortfolioContent,
  DEFAULT_PORTFOLIO_CONTENT,
  normalizePortfolioContent,
  type PortfolioContent,
} from './portfolioData';
import {
  fetchServerStudioStatus,
  findReferencedStagedAssets,
  parseGitHubRepoUrl,
  publishPortfolioToGitHub,
  publishPortfolioViaServer,
  sanitizeUploadFilename,
  verifyServerStudioPassword,
  type GitHubPublishConfig,
  type ServerStudioStatus,
  type StagedAsset,
} from '../services/githubPublish';

export const STUDIO_PASSWORD = '12345';

const LIVE_STORAGE_KEY = 'portfolio_studio_live_v1';
const DRAFT_STORAGE_KEY = 'portfolio_studio_draft_v1';
const GITHUB_STORAGE_KEY = 'portfolio_studio_github_v1';
const AUTH_STORAGE_KEY = 'portfolio_studio_auth_v1';
const AUTH_PWD_STORAGE_KEY = 'portfolio_studio_pwd_v1';

export interface StoredLivePayload {
  content: PortfolioContent;
  publishedAt: string;
  assetOverrides?: Record<string, string>;
}

export interface PublishActionResult {
  ok: boolean;
  mode: 'server' | 'github' | 'local';
  commitSha?: string;
  commitUrl?: string;
  branch?: string;
  uploadedFiles?: string[];
  warning?: string;
  error?: string;
}

export function verifyStudioPassword(input: string): boolean {
  return input.trim() === STUDIO_PASSWORD;
}

export function isStudioRouteLocation(pathname: string, hash = ''): boolean {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const cleanHash = hash.replace(/\/+$/, '');
  return cleanPath === '/studio' || cleanPath.endsWith('/studio') || cleanHash === '#/studio';
}

export function resolveInitialLivePayload(
  defaultContent: PortfolioContent,
  stored: StoredLivePayload | null | undefined
): { content: PortfolioContent; assetOverrides: Record<string, string> } {
  if (!stored || !stored.content) {
    return {
      content: clonePortfolioContent(defaultContent),
      assetOverrides: {},
    };
  }

  const defaultTime = Date.parse(defaultContent.meta?.updatedAt ?? '') || 0;
  const storedTime = Date.parse(stored.publishedAt ?? stored.content.meta?.updatedAt ?? '') || 0;

  if (storedTime > defaultTime) {
    return {
      content: normalizePortfolioContent(stored.content),
      assetOverrides: stored.assetOverrides ?? {},
    };
  }

  return {
    content: clonePortfolioContent(defaultContent),
    assetOverrides: {},
  };
}

function readStoredJson<T>(storage: Storage | undefined, key: string): T | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeStorageSet(storage: Storage | undefined, key: string, value: string): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read uploaded file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

interface PortfolioContextValue {
  content: PortfolioContent;
  draft: PortfolioContent;
  setDraft: (
    next: PortfolioContent | ((prev: PortfolioContent) => PortfolioContent)
  ) => void;
  hasUnsavedChanges: boolean;
  stagedAssets: Record<string, StagedAsset>;
  stageAssetFile: (file: File) => Promise<string>;
  resolveAssetUrl: (url?: string) => string;
  githubConfig: GitHubPublishConfig;
  setGithubConfig: (config: GitHubPublishConfig) => void;
  isGitHubConfigured: boolean;
  serverStatus: ServerStudioStatus;
  isPublishing: boolean;
  lastPublishInfo: PublishActionResult | null;
  publishChanges: (options: {
    mode: 'server' | 'github' | 'local';
    commitMessage?: string;
  }) => Promise<PublishActionResult>;
  discardDraft: () => void;
  resetDraftToBundled: () => void;
  importDraftJson: (rawJson: string) => { ok: boolean; error?: string };
  studioUnlocked: boolean;
  unlockStudio: (password: string) => Promise<{ ok: boolean; error?: string }>;
  lockStudio: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const initialLive = useMemo(() => {
    const stored =
      typeof window !== 'undefined'
        ? readStoredJson<StoredLivePayload>(window.localStorage, LIVE_STORAGE_KEY)
        : null;
    return resolveInitialLivePayload(DEFAULT_PORTFOLIO_CONTENT, stored);
  }, []);

  const [liveContent, setLiveContent] = useState<PortfolioContent>(initialLive.content);
  const [liveAssetOverrides, setLiveAssetOverrides] = useState<Record<string, string>>(
    initialLive.assetOverrides
  );

  const [draft, setDraftState] = useState<PortfolioContent>(() => {
    if (typeof window !== 'undefined') {
      const savedDraft = readStoredJson<PortfolioContent>(
        window.localStorage,
        DRAFT_STORAGE_KEY
      );
      if (savedDraft) {
        return normalizePortfolioContent(savedDraft);
      }
    }
    return clonePortfolioContent(initialLive.content);
  });

  const [stagedAssets, setStagedAssets] = useState<Record<string, StagedAsset>>({});
  const [githubConfig, setGithubConfigState] = useState<GitHubPublishConfig>(() => {
    const saved =
      typeof window !== 'undefined'
        ? readStoredJson<GitHubPublishConfig>(window.localStorage, GITHUB_STORAGE_KEY)
        : null;
    return {
      repoInput: saved?.repoInput ?? '',
      branch: saved?.branch ?? 'main',
      token: saved?.token ?? '',
    };
  });

  const [serverStatus, setServerStatus] = useState<ServerStudioStatus>({
    checked: false,
    serverConfigured: false,
  });

  const [sessionPassword, setSessionPassword] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      return window.sessionStorage.getItem(AUTH_PWD_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const [studioUnlocked, setStudioUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(AUTH_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [isPublishing, setIsPublishing] = useState(false);
  const [lastPublishInfo, setLastPublishInfo] = useState<PublishActionResult | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let active = true;
    void fetchServerStudioStatus().then((status) => {
      if (active) setServerStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = readStoredJson<StoredLivePayload>(window.localStorage, LIVE_STORAGE_KEY);
    if (!stored) return;
    const defaultTime = Date.parse(DEFAULT_PORTFOLIO_CONTENT.meta?.updatedAt ?? '') || 0;
    const storedTime = Date.parse(stored.publishedAt ?? stored.content?.meta?.updatedAt ?? '') || 0;
    if (defaultTime >= storedTime) {
      try {
        window.localStorage.removeItem(LIVE_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== LIVE_STORAGE_KEY || !event.newValue) return;
      try {
        const payload = JSON.parse(event.newValue) as StoredLivePayload;
        const resolved = resolveInitialLivePayload(DEFAULT_PORTFOLIO_CONTENT, payload);
        setLiveContent(resolved.content);
        setLiveAssetOverrides(resolved.assetOverrides);
      } catch {
        // ignore invalid payload
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setDraft = useCallback(
    (next: PortfolioContent | ((prev: PortfolioContent) => PortfolioContent)) => {
      setDraftState((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        if (typeof window !== 'undefined') {
          safeStorageSet(window.localStorage, DRAFT_STORAGE_KEY, JSON.stringify(resolved));
        }
        return resolved;
      });
    },
    []
  );

  const setGithubConfig = useCallback((config: GitHubPublishConfig) => {
    setGithubConfigState(config);
    if (typeof window !== 'undefined') {
      safeStorageSet(window.localStorage, GITHUB_STORAGE_KEY, JSON.stringify(config));
    }
  }, []);

  const isGitHubConfigured = useMemo(() => {
    return (
      serverStatus.serverConfigured ||
      Boolean(parseGitHubRepoUrl(githubConfig.repoInput) && githubConfig.token.trim())
    );
  }, [serverStatus.serverConfigured, githubConfig]);

  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(liveContent);
  }, [draft, liveContent]);

  const stageAssetFile = useCallback(async (file: File): Promise<string> => {
    const dataUrl = await readFileAsDataUrl(file);
    const commaIdx = dataUrl.indexOf(',');
    const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    const safeName = sanitizeUploadFilename(file.name);
    const publicUrl = `/uploads/${Date.now()}-${safeName}`;
    const repoPath = `public${publicUrl}`;

    const asset: StagedAsset = {
      publicUrl,
      repoPath,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      dataUrl,
      base64,
      sizeBytes: file.size,
    };

    setStagedAssets((prev) => ({
      ...prev,
      [publicUrl]: asset,
    }));

    return publicUrl;
  }, []);

  const resolveAssetUrl = useCallback(
    (url?: string): string => {
      if (!url) return '';
      if (stagedAssets[url]?.dataUrl) return stagedAssets[url].dataUrl;
      if (liveAssetOverrides[url]) return liveAssetOverrides[url];
      return url;
    },
    [stagedAssets, liveAssetOverrides]
  );

  const persistLiveSnapshot = useCallback(
    (nextContent: PortfolioContent, mergedAssetOverrides: Record<string, string>): boolean => {
      if (typeof window === 'undefined') return true;
      const payload: StoredLivePayload = {
        content: nextContent,
        publishedAt: nextContent.meta.updatedAt,
        assetOverrides: mergedAssetOverrides,
      };
      const saved = safeStorageSet(
        window.localStorage,
        LIVE_STORAGE_KEY,
        JSON.stringify(payload)
      );
      if (!saved) {
        return safeStorageSet(
          window.localStorage,
          LIVE_STORAGE_KEY,
          JSON.stringify({
            content: nextContent,
            publishedAt: nextContent.meta.updatedAt,
          })
        );
      }
      return true;
    },
    []
  );

  const finalizeRemotePublish = useCallback(
    (
      mode: 'server' | 'github',
      ghResult: {
        commitSha: string;
        commitUrl: string;
        branch: string;
        uploadedFiles: string[];
        nextContent: PortfolioContent;
      },
      nextOverrides: Record<string, string>
    ): PublishActionResult => {
      const storedOk = persistLiveSnapshot(ghResult.nextContent, nextOverrides);
      setLiveContent(ghResult.nextContent);
      setLiveAssetOverrides(nextOverrides);
      setDraftState(clonePortfolioContent(ghResult.nextContent));
      setStagedAssets({});
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore
        }
      }

      const result: PublishActionResult = {
        ok: true,
        mode,
        commitSha: ghResult.commitSha,
        commitUrl: ghResult.commitUrl,
        branch: ghResult.branch,
        uploadedFiles: ghResult.uploadedFiles,
        warning: storedOk
          ? undefined
          : 'Committed to GitHub, though local browser cache quota was tight for large media previews.',
      };
      setLastPublishInfo(result);
      return result;
    },
    [persistLiveSnapshot]
  );

  const publishChanges = useCallback(
    async ({
      mode,
      commitMessage,
    }: {
      mode: 'server' | 'github' | 'local';
      commitMessage?: string;
    }): Promise<PublishActionResult> => {
      setIsPublishing(true);
      try {
        const referencedStaged = findReferencedStagedAssets(draft, stagedAssets);
        const serializedDraft = JSON.stringify(draft);

        const nextOverrides: Record<string, string> = {};
        for (const [key, val] of Object.entries(liveAssetOverrides)) {
          if (serializedDraft.includes(key)) {
            nextOverrides[key] = val;
          }
        }
        for (const asset of referencedStaged) {
          nextOverrides[asset.publicUrl] = asset.dataUrl;
        }

        if (mode === 'server') {
          const authPwd = sessionPassword || STUDIO_PASSWORD;
          const ghResult = await publishPortfolioViaServer({
            password: authPwd,
            content: draft,
            stagedAssets,
            commitMessage,
          });
          return finalizeRemotePublish('server', ghResult, nextOverrides);
        }

        if (mode === 'github') {
          const ghResult = await publishPortfolioToGitHub({
            config: githubConfig,
            content: draft,
            stagedAssets,
            commitMessage,
          });
          return finalizeRemotePublish('github', ghResult, nextOverrides);
        }

        const nowIso = new Date().toISOString();
        const nextContent: PortfolioContent = {
          ...clonePortfolioContent(draft),
          meta: {
            updatedAt: nowIso,
            version: (draft.meta?.version ?? 0) + 1,
          },
        };

        const storedOk = persistLiveSnapshot(nextContent, nextOverrides);
        setLiveContent(nextContent);
        setLiveAssetOverrides(nextOverrides);
        setDraftState(clonePortfolioContent(nextContent));
        setStagedAssets({});
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.removeItem(DRAFT_STORAGE_KEY);
          } catch {
            // ignore
          }
        }

        const result: PublishActionResult = {
          ok: true,
          mode: 'local',
          warning: storedOk
            ? undefined
            : 'Large uploaded files exceeded localStorage quota; keeping preview for this tab only.',
        };
        setLastPublishInfo(result);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Publish failed.';
        const failed: PublishActionResult = {
          ok: false,
          mode,
          error: message,
        };
        setLastPublishInfo(failed);
        return failed;
      } finally {
        setIsPublishing(false);
      }
    },
    [
      draft,
      stagedAssets,
      liveAssetOverrides,
      sessionPassword,
      githubConfig,
      finalizeRemotePublish,
      persistLiveSnapshot,
    ]
  );

  const discardDraft = useCallback(() => {
    setDraftState(clonePortfolioContent(liveContent));
    setStagedAssets({});
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }, [liveContent]);

  const resetDraftToBundled = useCallback(() => {
    const fresh = clonePortfolioContent(DEFAULT_PORTFOLIO_CONTENT);
    setDraft(fresh);
    setStagedAssets({});
  }, [setDraft]);

  const importDraftJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<PortfolioContent>;
        if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
          return {
            ok: false,
            error: 'JSON must contain a valid portfolio structure (missing profile).',
          };
        }
        const normalized = normalizePortfolioContent(parsed);
        setDraft(normalized);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Invalid JSON file.',
        };
      }
    },
    [setDraft]
  );

  const unlockStudio = useCallback(
    async (password: string): Promise<{ ok: boolean; error?: string }> => {
      const trimmed = password.trim();
      const serverCheck = await verifyServerStudioPassword(trimmed);

      if (serverCheck.handledByServer) {
        setServerStatus({
          checked: true,
          serverConfigured: serverCheck.serverConfigured,
          repoSlug: serverCheck.repoSlug,
          branch: serverCheck.branch,
        });
        if (!serverCheck.ok) {
          return { ok: false, error: serverCheck.error ?? 'Incorrect password. Please try again.' };
        }
      } else if (!verifyStudioPassword(trimmed)) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      setStudioUnlocked(true);
      setSessionPassword(trimmed);
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(AUTH_STORAGE_KEY, '1');
          window.sessionStorage.setItem(AUTH_PWD_STORAGE_KEY, trimmed);
        } catch {
          // ignore
        }
      }
      return { ok: true };
    },
    []
  );

  const lockStudio = useCallback(() => {
    setStudioUnlocked(false);
    setSessionPassword('');
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
        window.sessionStorage.removeItem(AUTH_PWD_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      content: liveContent,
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
    }),
    [
      liveContent,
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
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside a PortfolioProvider');
  }
  return ctx;
}
