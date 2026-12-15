import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyFluidSweepImpulse,
  pickConfettiColor,
  SITE_ACCENT_PALETTE,
  SITE_NEUTRAL_PALETTE,
  spawnConfettiBodies,
  stepConfettiBodies,
  updateIridescentTrail,
  type IridescentTrailNode,
} from './confettiPhysics.ts';

test('pickConfettiColor maintains site-themed 68% Nocturne neutral / 32% signature accent ratio', () => {
  let accents = 0;
  let neutrals = 0;
  for (let i = 0; i < 100; i++) {
    const color = pickConfettiColor(i, i / 100);
    if ((SITE_ACCENT_PALETTE as readonly string[]).includes(color)) accents++;
    if ((SITE_NEUTRAL_PALETTE as readonly string[]).includes(color)) neutrals++;
  }
  assert.equal(accents, 32);
  assert.equal(neutrals, 68);
});

test('spawnConfettiBodies creates a lush 440+ bead & shape sea filling the lower ~72% vertically', () => {
  const bodies = spawnConfettiBodies(1440, 740, 42);
  assert.ok(bodies.length >= 440 && bodies.length <= 510, `Expected 440–510 bodies, got ${bodies.length}`);

  let beadCount = 0;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of bodies) {
    assert.ok(b.x >= 0 && b.x <= 1440);
    assert.ok(b.y >= 0 && b.y <= 740);
    if (b.kind === 'bead' || b.kind === 'microbead') beadCount++;
    if (b.y < minY) minY = b.y;
    if (b.y > maxY) maxY = b.y;
  }

  assert.ok(beadCount >= 140, `Expected abundant beads, got ${beadCount}`);
  assert.ok(maxY - minY > 440, `Expected spacious vertical suspension, got ${maxY - minY}`);
});

test('applyFluidSweepImpulse parts nearby beads and buoyant suspension stays bounded', () => {
  const bodies = spawnConfettiBodies(1280, 700, 99);
  const target = bodies[0];
  const initialSpeed = Math.hypot(target.vx, target.vy);

  const affected = applyFluidSweepImpulse(bodies, target.x - 18, target.y + 12, 16, -10, 210, 12);
  assert.ok(affected >= 1);
  assert.ok(Math.hypot(target.vx, target.vy) > initialSpeed + 3, 'Sweep impulse should accelerate target');

  for (let step = 0; step < 40; step++) {
    stepConfettiBodies(bodies, 1280, 700, 1, step * 0.05);
  }
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of bodies) {
    assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y));
    assert.ok(b.x >= 0 && b.x <= 1280);
    assert.ok(b.y >= 0 && b.y <= 700);
    if (b.y < minY) minY = b.y;
    if (b.y > maxY) maxY = b.y;
  }
  assert.ok(maxY - minY > 400, `Beads should stay suspended, got vertical span ${maxY - minY}`);
});

test('updateIridescentTrail smoothly advects and expires fluid ribbon nodes', () => {
  let nodes: IridescentTrailNode[] = [
    { x: 100, y: 200, vx: 2, vy: -1, age: 0, maxAge: 1.2, width: 46, hueOffset: 10 },
    { x: 120, y: 195, vx: 1, vy: 0, age: 1.18, maxAge: 1.2, width: 38, hueOffset: 35 },
  ];

  nodes = updateIridescentTrail(nodes, 0.05);
  assert.equal(nodes.length, 1);
  assert.ok(nodes[0].x > 100);
  assert.ok(nodes[0].age > 0);

  for (let i = 0; i < 35; i++) {
    nodes = updateIridescentTrail(nodes, 0.05);
  }
  assert.equal(nodes.length, 0);
});
