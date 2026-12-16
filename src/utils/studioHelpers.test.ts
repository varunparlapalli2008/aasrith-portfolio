import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PORTFOLIO_CONTENT,
  clonePortfolioContent,
  normalizePortfolioContent,
} from '../data/portfolioData';
import {
  isStudioRouteLocation,
  resolveInitialLivePayload,
  verifyStudioPassword,
} from '../data/portfolioStore';
import {
  findReferencedStagedAssets,
  parseGitHubRepoUrl,
  sanitizeUploadFilename,
  type StagedAsset,
} from '../services/githubPublish';

test('verifyStudioPassword accepts 12345 and rejects incorrect passwords', () => {
  assert.equal(verifyStudioPassword('12345'), true);
  assert.equal(verifyStudioPassword(' 12345 '), true);
  assert.equal(verifyStudioPassword('00000'), false);
  assert.equal(verifyStudioPassword(''), false);
});

test('isStudioRouteLocation detects /studio path and #/studio hash', () => {
  assert.equal(isStudioRouteLocation('/studio'), true);
  assert.equal(isStudioRouteLocation('/studio/'), true);
  assert.equal(isStudioRouteLocation('/portfolio/studio'), true);
  assert.equal(isStudioRouteLocation('/', '#/studio'), true);
  assert.equal(isStudioRouteLocation('/'), false);
  assert.equal(isStudioRouteLocation('/archive'), false);
});

test('resolveInitialLivePayload prefers whichever snapshot has the newer timestamp', () => {
  const bundled = clonePortfolioContent(DEFAULT_PORTFOLIO_CONTENT);
  bundled.meta.updatedAt = '2026-12-16T10:00:00.000Z';

  const newerLocal = clonePortfolioContent(bundled);
  newerLocal.profile.fullName = 'Updated Local Name';
  newerLocal.meta.updatedAt = '2026-12-16T12:00:00.000Z';

  const pickedLocal = resolveInitialLivePayload(bundled, {
    content: newerLocal,
    publishedAt: '2026-12-16T12:00:00.000Z',
    assetOverrides: { '/uploads/test.png': 'data:image/png;base64,abc' },
  });
  assert.equal(pickedLocal.content.profile.fullName, 'Updated Local Name');
  assert.equal(pickedLocal.assetOverrides['/uploads/test.png'], 'data:image/png;base64,abc');

  const olderLocal = clonePortfolioContent(bundled);
  olderLocal.profile.fullName = 'Stale Local Name';
  olderLocal.meta.updatedAt = '2026-12-15T10:00:00.000Z';

  const pickedBundled = resolveInitialLivePayload(bundled, {
    content: olderLocal,
    publishedAt: '2026-12-15T10:00:00.000Z',
  });
  assert.equal(pickedBundled.content.profile.fullName, bundled.profile.fullName);
  assert.deepEqual(pickedBundled.assetOverrides, {});
});

test('normalizePortfolioContent safely fills missing fields from defaults', () => {
  const normalized = normalizePortfolioContent({
    profile: {
      fullName: 'Custom Creator',
    } as typeof DEFAULT_PORTFOLIO_CONTENT.profile,
  });
  assert.equal(normalized.profile.fullName, 'Custom Creator');
  assert.equal(normalized.profile.brandMark, DEFAULT_PORTFOLIO_CONTENT.profile.brandMark);
  assert.equal(normalized.sections.footer.ctaLine1, DEFAULT_PORTFOLIO_CONTENT.sections.footer.ctaLine1);
  assert.equal(normalized.projects.length, DEFAULT_PORTFOLIO_CONTENT.projects.length);
});

test('parseGitHubRepoUrl parses URLs, tree links, and owner/repo slugs', () => {
  assert.deepEqual(parseGitHubRepoUrl('https://github.com/octocat/hello-world'), {
    owner: 'octocat',
    repo: 'hello-world',
    branchHint: undefined,
  });
  assert.deepEqual(parseGitHubRepoUrl('https://github.com/octocat/hello-world.git'), {
    owner: 'octocat',
    repo: 'hello-world',
    branchHint: undefined,
  });
  assert.deepEqual(parseGitHubRepoUrl('https://github.com/octocat/hello-world/tree/dev/main'), {
    owner: 'octocat',
    repo: 'hello-world',
    branchHint: 'dev/main',
  });
  assert.deepEqual(parseGitHubRepoUrl('octocat/hello-world'), {
    owner: 'octocat',
    repo: 'hello-world',
  });
  assert.equal(parseGitHubRepoUrl('https://gitlab.com/octocat/repo'), null);
  assert.equal(parseGitHubRepoUrl('not valid'), null);
});

test('sanitizeUploadFilename normalizes unsafe characters and keeps extension', () => {
  assert.equal(sanitizeUploadFilename('My Resume (Final) 2026.PDF'), 'my-resume-final-2026.pdf');
  assert.equal(sanitizeUploadFilename('Hero Shot!!.png'), 'hero-shot.png');
});

test('findReferencedStagedAssets returns only staged files referenced in content', () => {
  const content = clonePortfolioContent(DEFAULT_PORTFOLIO_CONTENT);
  content.profile.aboutImage = '/uploads/123-portrait.jpg';
  content.profile.resumePdfUrl = '/uploads/123-resume.pdf';

  const makeAsset = (publicUrl: string): StagedAsset => ({
    publicUrl,
    repoPath: `public${publicUrl}`,
    fileName: publicUrl,
    mimeType: 'application/octet-stream',
    dataUrl: 'data:text/plain;base64,AA==',
    base64: 'AA==',
    sizeBytes: 2,
  });

  const staged = {
    '/uploads/123-portrait.jpg': makeAsset('/uploads/123-portrait.jpg'),
    '/uploads/123-resume.pdf': makeAsset('/uploads/123-resume.pdf'),
    '/uploads/999-unused.png': makeAsset('/uploads/999-unused.png'),
  };

  const referenced = findReferencedStagedAssets(content, staged).map((a) => a.publicUrl);
  assert.deepEqual(referenced.sort(), ['/uploads/123-portrait.jpg', '/uploads/123-resume.pdf']);
});
