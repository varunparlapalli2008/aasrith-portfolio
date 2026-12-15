import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCurlForce3D,
  computePeelWaveStrength,
  decayPeelTrails,
  sampleTriangleSurfacePoints,
  type PeelTrailNode,
} from './monogram3dMath';

test('sampleTriangleSurfacePoints distributes samples proportionally to triangle area', () => {
  const positions = new Float32Array([
    0, 0, 0,  1, 0, 0,  0, 1, 0,
    10, 0, 0, 13, 0, 0, 10, 3, 0,
  ]);
  const normals = new Float32Array([
    0, 0, 1,  0, 0, 1,  0, 0, 1,
    0, 0, 1,  0, 0, 1,  0, 0, 1,
  ]);

  const samples = sampleTriangleSurfacePoints(positions, normals, null, 500, 42);
  assert.equal(samples.length, 500);

  const smallTriCount = samples.filter((s) => s.hx < 5).length;
  const largeTriCount = samples.filter((s) => s.hx >= 5).length;

  assert.ok(smallTriCount > 25 && smallTriCount < 90, `Unexpected small tri count: ${smallTriCount}`);
  assert.ok(largeTriCount > 410, `Unexpected large tri count: ${largeTriCount}`);
  assert.equal(samples[0].nz, 1);
});

test('computeCurlForce3D produces bounded, continuous 3D turbulence vectors', () => {
  const a = computeCurlForce3D(0.5, 0.8, 0.2, 1.0);
  const b = computeCurlForce3D(0.52, 0.81, 0.2, 1.0);

  assert.ok(Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.z));
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.25, 'Field should vary smoothly for coherent ribbons');
});

test('computePeelWaveStrength peaks at the wavefront and tapers smoothly to zero', () => {
  const peak = computePeelWaveStrength(0, 1.0, 0.91, 0.7);
  const mid = computePeelWaveStrength(0, 0.65, 0.91, 0.7);
  const far = computePeelWaveStrength(0, -2.0, 0.91, 0.7);

  assert.ok(peak > 0.95);
  assert.ok(mid > 0 && mid < peak);
  assert.equal(far, 0);
});

test('decayPeelTrails smoothly decays trail intensities to zero over time', () => {
  const trails: PeelTrailNode[] = [
    { x: 0.2, y: -0.1, strength: 1.0, age: 0, vx: 1, vy: 0.5 },
    { x: -0.3, y: 0.4, strength: 0.003, age: 1, vx: 0, vy: 0 },
  ];

  const maxAfterStep = decayPeelTrails(trails, 0.5, 1.65);
  assert.ok(maxAfterStep > 0.35 && maxAfterStep < 0.55);
  assert.equal(trails[1].strength, 0);

  // After sufficient elapsed time, all trails settle cleanly to zero
  let settled = maxAfterStep;
  for (let i = 0; i < 20; i++) {
    settled = decayPeelTrails(trails, 0.5, 1.65);
  }
  assert.equal(settled, 0);
});
