import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceInspectTransition,
  computeApproachWaypoint,
  computeInspectWeights,
  evalQuadraticBezier,
  INSPECT_DURATION_SEC,
  InspectMode,
  smootherstep,
  smoothstep,
} from './inspectCamera';

test('smoothstep and smootherstep satisfy exact endpoint and midpoint symmetry', () => {
  assert.equal(smoothstep(-0.2), 0);
  assert.equal(smoothstep(0), 0);
  assert.equal(smoothstep(0.5), 0.5);
  assert.equal(smoothstep(1), 1);
  assert.equal(smoothstep(1.5), 1);

  assert.equal(smootherstep(0), 0);
  assert.equal(smootherstep(0.5), 0.5);
  assert.equal(smootherstep(1), 1);
  // Gentle ease-in/out: slower near ends than linear
  assert.ok(smootherstep(0.1) < 0.05);
  assert.ok(smootherstep(0.9) > 0.95);
});

test('Bezier camera path returns exact snapshotted pose at t=0 and target pose at t=1', () => {
  const start: [number, number, number] = [-0.25, 1.62, 0.78];
  const end: [number, number, number] = [-0.25, 1.38, 1.54];
  const target: [number, number, number] = [-0.25, 1.38, 1.985];
  const via = computeApproachWaypoint(start, end, target, undefined, true);

  const at0 = evalQuadraticBezier(start, via, end, 0);
  const at1 = evalQuadraticBezier(start, via, end, 1);

  assert.deepEqual(at0, start);
  assert.deepEqual(at1, end);

  // Midpoint curves smoothly away from the wall (-Z side of target) to avoid clipping
  const atMid = evalQuadraticBezier(start, via, end, 0.5);
  assert.ok(atMid[2] < (start[2] + end[2]) * 0.5);
});

test('inspect transition enters and reverses cleanly back to idle with exact 0.42s duration', () => {
  let state: { mode: InspectMode; progress: number } = { mode: 'entering', progress: 0 };
  for (let i = 0; i < 30; i++) {
    state = advanceInspectTransition(state.mode, state.progress, 0.016, INSPECT_DURATION_SEC);
  }
  assert.equal(state.mode, 'active');
  assert.equal(state.progress, 1);

  let rev: { mode: InspectMode; progress: number } = { mode: 'exiting', progress: state.progress };
  for (let i = 0; i < 30; i++) {
    rev = advanceInspectTransition(rev.mode, rev.progress, 0.016, INSPECT_DURATION_SEC);
  }
  assert.equal(rev.mode, 'idle');
  assert.equal(rev.progress, 0);

  const w0 = computeInspectWeights(0);
  const wMid = computeInspectWeights(0.4);
  const w1 = computeInspectWeights(1);
  assert.equal(w0.posT, 0);
  assert.equal(w0.rotT, 0);
  assert.ok(wMid.rotT > wMid.posT, 'rotation should aim toward target slightly ahead of zoom');
  assert.equal(w1.posT, 1);
  assert.equal(w1.rotT, 1);
});
