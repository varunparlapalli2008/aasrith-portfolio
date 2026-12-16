import test from 'node:test';
import assert from 'node:assert/strict';
import { CERTIFICATIONS_AND_ACHIEVEMENTS, PROJECTS } from '../data/portfolioData';
import {
  buildWhatsAppUrl,
  clamp,
  computeCardScrollMotion,
  computeHandoffCharge,
  computeRelativeZoneCenter,
  computeScrollProgress,
  dampValue,
  easeInOutQuart,
  filterAchievements,
  filterProjects,
  formatStatProgress,
  generateBraceTargets,
  generateRingClusterTargets,
  getNextProject,
  parseStatValue,
  validateContactForm,
} from './portfolioLogic';

test('clamp constrains values safely within bounds', () => {
  assert.equal(clamp(-5, 0, 1), 0);
  assert.equal(clamp(0.45, 0, 1), 0.45);
  assert.equal(clamp(2.5, 0, 1), 1);
  assert.equal(clamp(Number.NaN, 0, 1), 0);
});

test('computeScrollProgress maps viewport passage cleanly to [0, 1]', () => {
  assert.equal(computeScrollProgress(900, 900, 100), 0);
  assert.equal(computeScrollProgress(500, 900, 100), 0.5);
  assert.equal(computeScrollProgress(100, 900, 100), 1);
  assert.equal(computeScrollProgress(-200, 900, 100), 1);
  assert.equal(computeScrollProgress(1200, 900, 100), 0);
});

test('filterProjects returns all projects or category-matched subset', () => {
  const all = filterProjects(PROJECTS, 'All');
  assert.equal(all.length, PROJECTS.length);

  const web3d = filterProjects(PROJECTS, 'Web & 3D');
  assert.ok(web3d.length > 0);
  assert.ok(web3d.every((p) => p.category === 'Web & 3D'));
});

test('getNextProject wraps cyclically around the project list', () => {
  const first = PROJECTS[0];
  const second = PROJECTS[1];
  const last = PROJECTS[PROJECTS.length - 1];

  assert.equal(getNextProject(PROJECTS, first.slug)?.slug, second.slug);
  assert.equal(getNextProject(PROJECTS, last.slug)?.slug, first.slug);
  assert.equal(getNextProject([], 'any'), null);
});

test('generateBraceTargets produces balanced left and right brace particles', () => {
  const pts = generateBraceTargets(200, 360, 260, 420, 320);
  assert.equal(pts.length, 200);
  const leftCount = pts.filter((p) => p.x < 360).length;
  const rightCount = pts.filter((p) => p.x >= 360).length;
  assert.equal(leftCount, 100);
  assert.equal(rightCount, 100);
});

test('generateRingClusterTargets produces symmetric 6-circle constellation around center', () => {
  const pts = generateRingClusterTargets(240, 1000, 260, 140);
  assert.equal(pts.length, 240);
  const avgX = pts.reduce((acc, p) => acc + p.x, 0) / pts.length;
  const avgY = pts.reduce((acc, p) => acc + p.y, 0) / pts.length;
  assert.ok(Math.abs(avgX - 1000) < 25, `avgX expected near 1000, got ${avgX}`);
  assert.ok(Math.abs(avgY - 260) < 25, `avgY expected near 260, got ${avgY}`);
});

test('validateContactForm rejects empty or invalid submissions and accepts valid payloads', () => {
  const invalid = validateContactForm({
    name: '',
    email: 'not-an-email',
    projectType: 'Web & 3D',
    budget: '$5k–$10k',
    message: 'Hi',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Riya Patel',
    email: 'riya@studio.io',
    projectType: 'Web & 3D',
    budget: '$5k–$10k',
    message: 'Looking to collaborate on an interactive 3D product launch site.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('computeHandoffCharge smoothly accumulates forward overscroll and resets on backward scroll', () => {
  assert.equal(computeHandoffCharge(0, 130, 260), 0.5);
  assert.equal(computeHandoffCharge(0.5, 130, 260), 1);
  assert.equal(computeHandoffCharge(0.8, 200, 260), 1);
  assert.equal(computeHandoffCharge(0.75, -10, 260), 0);
});

test('dampValue and easeInOutQuart interpolate smoothly without overshoot', () => {
  const mid = dampValue(0, 100, 10, 0.05);
  assert.ok(mid > 30 && mid < 50, `expected smooth damped step, got ${mid}`);
  assert.equal(dampValue(100, 100, 10, 0.016), 100);
  assert.equal(easeInOutQuart(0), 0);
  assert.equal(easeInOutQuart(0.5), 0.5);
  assert.equal(easeInOutQuart(1), 1);
  assert.ok(easeInOutQuart(0.25) < 0.25);
  assert.ok(easeInOutQuart(0.75) > 0.75);
});

test('computeRelativeZoneCenter aligns inner max-width columns precisely inside wide full-bleed sections', () => {
  const section = { left: 0, top: 1200, width: 1920, height: 640 };
  const leftCol = { left: 280, top: 1200, width: 680, height: 640 };
  const rightCol = { left: 960, top: 1200, width: 680, height: 640 };

  const left = computeRelativeZoneCenter(section, leftCol);
  const right = computeRelativeZoneCenter(section, rightCol);

  assert.equal(left.cx, 620);
  assert.equal(left.cy, 320);
  assert.equal(right.cx, 1300);
  assert.equal(right.cy, 320);
});

test('filterAchievements filters certifications, awards, hackathons, and workshops accurately', () => {
  const all = filterAchievements(CERTIFICATIONS_AND_ACHIEVEMENTS, 'All');
  assert.equal(all.length, CERTIFICATIONS_AND_ACHIEVEMENTS.length);

  const hacks = filterAchievements(CERTIFICATIONS_AND_ACHIEVEMENTS, 'Hackathon');
  assert.ok(hacks.length > 0);
  assert.ok(hacks.every((item) => item.category === 'Hackathon'));
});

test('buildWhatsAppUrl sanitizes phone digits and encodes optional greeting', () => {
  assert.equal(
    buildWhatsAppUrl('+91 98765-43210', 'Hello!'),
    'https://wa.me/919876543210?text=Hello!'
  );
  assert.equal(buildWhatsAppUrl('invalid', 'Hi'), '');
});

test('computeCardScrollMotion drives entrance glide, counter-parallax, 3D pitch, and inner media scrub', () => {
  const entering = computeCardScrollMotion(0, 0, true);
  const centerLeft = computeCardScrollMotion(0.5, 0, true);
  const centerRight = computeCardScrollMotion(0.5, 1, true);
  const exitingLeft = computeCardScrollMotion(1, 0, true);
  const exitingRight = computeCardScrollMotion(1, 1, true);

  assert.ok(entering.opacity < 0.2 && entering.scale < 0.9);
  assert.ok(entering.rotateX > 9 && entering.rotateY > 5);
  assert.equal(centerLeft.opacity, 1);
  assert.equal(centerLeft.scale, 1);
  assert.equal(centerLeft.rotateX, 0);
  assert.equal(centerLeft.rotateY, 0);
  assert.equal(centerLeft.mediaY, 0);
  assert.equal(centerRight.translateY, 0);
  assert.ok(exitingLeft.translateY < -20 && exitingRight.translateY > 35);
  assert.ok(exitingLeft.mediaY > 35 && entering.mediaY < -35);

  const subtleEntering = computeCardScrollMotion(0, 0, true, 0.48);
  assert.ok(subtleEntering.rotateX < entering.rotateX);
  assert.ok(subtleEntering.translateY < entering.translateY);
  assert.ok(subtleEntering.scale > entering.scale);
  assert.equal(computeCardScrollMotion(0.5, 0, true, 0.48).rotateX, 0);
});

test('parseStatValue and formatStatProgress interpolate metric strings cleanly from 0 to target', () => {
  assert.deepEqual(parseStatValue('24+'), {
    prefix: '',
    target: 24,
    decimals: 0,
    suffix: '+',
    hasNumber: true,
  });
  assert.deepEqual(parseStatValue('60 fps'), {
    prefix: '',
    target: 60,
    decimals: 0,
    suffix: ' fps',
    hasNumber: true,
  });
  assert.deepEqual(parseStatValue('9.1 / 10'), {
    prefix: '',
    target: 9.1,
    decimals: 1,
    suffix: ' / 10',
    hasNumber: true,
  });

  assert.equal(formatStatProgress('24+', 0), '0+');
  assert.equal(formatStatProgress('24+', 1), '24+');
  assert.equal(formatStatProgress('60 fps', 0), '0 fps');
  assert.equal(formatStatProgress('60 fps', 1), '60 fps');
  assert.equal(formatStatProgress('4+ yrs', 1), '4+ yrs');
  assert.equal(formatStatProgress('9.1%', 1), '9.1%');
  const mid = Number.parseInt(formatStatProgress('60 fps', 0.5), 10);
  assert.ok(mid > 45 && mid < 60, `expected eased midpoint > 45, got ${mid}`);
});
