import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CROUCH_EYE_HEIGHT,
  createInitialPostureState,
  createInitialPulseState,
  DIFFICULTY_TUNING,
  STAND_EYE_HEIGHT,
  stepForensicPulse,
  stepPlayerPosture,
  triggerForensicPulse,
} from './playerMechanics';

test('playerMechanics: crouch lowers eyeHeight smoothly toward CROUCH_EYE_HEIGHT', () => {
  let st = createInitialPostureState();
  for (let i = 0; i < 60; i++) {
    st = stepPlayerPosture(st, {
      dt: 0.05,
      wantsCrouch: true,
      wantsSprint: false,
      wantsZoom: false,
      isMoving: false,
      canAct: true,
      baseFov: 64,
      difficulty: 'standard',
    });
  }
  assert.equal(st.crouching, true);
  assert.ok(Math.abs(st.eyeHeight - CROUCH_EYE_HEIGHT) < 0.02);
  assert.ok(st.speedMult < 0.7);

  // Stand back up
  for (let i = 0; i < 60; i++) {
    st = stepPlayerPosture(st, {
      dt: 0.05,
      wantsCrouch: false,
      wantsSprint: false,
      wantsZoom: false,
      isMoving: false,
      canAct: true,
      baseFov: 64,
      difficulty: 'standard',
    });
  }
  assert.ok(Math.abs(st.eyeHeight - STAND_EYE_HEIGHT) < 0.02);
});

test('playerMechanics: sprint boosts speed & FOV, drains stamina to exhaustion, then recovers', () => {
  let st = createInitialPostureState();
  st = stepPlayerPosture(st, {
    dt: 0.1,
    wantsCrouch: false,
    wantsSprint: true,
    wantsZoom: false,
    isMoving: true,
    canAct: true,
    baseFov: 64,
    difficulty: 'standard',
  });
  assert.equal(st.sprinting, true);
  assert.ok(st.speedMult > 1.4);
  assert.ok(st.fovDelta > 0);
  assert.ok(st.stamina < 1);

  // Drain completely until exhaustion triggers
  for (let i = 0; i < 60 && !st.exhausted; i++) {
    st = stepPlayerPosture(st, {
      dt: 0.1,
      wantsCrouch: false,
      wantsSprint: true,
      wantsZoom: false,
      isMoving: true,
      canAct: true,
      baseFov: 64,
      difficulty: 'standard',
    });
  }
  assert.equal(st.exhausted, true);
  // Next tick while still holding Shift must refuse sprint until recovery threshold
  st = stepPlayerPosture(st, {
    dt: 0.1,
    wantsCrouch: false,
    wantsSprint: true,
    wantsZoom: false,
    isMoving: true,
    canAct: true,
    baseFov: 64,
    difficulty: 'standard',
  });
  assert.equal(st.sprinting, false);

  // Recover stamina while standing still
  for (let i = 0; i < 60; i++) {
    st = stepPlayerPosture(st, {
      dt: 0.1,
      wantsCrouch: false,
      wantsSprint: false,
      wantsZoom: false,
      isMoving: false,
      canAct: true,
      baseFov: 64,
      difficulty: 'standard',
    });
  }
  assert.equal(st.exhausted, false);
  assert.ok(st.stamina > 0.95);
});

test('playerMechanics: optical zoom narrows FOV and blocks sprinting', () => {
  let st = createInitialPostureState();
  for (let i = 0; i < 40; i++) {
    st = stepPlayerPosture(st, {
      dt: 0.05,
      wantsCrouch: false,
      wantsSprint: true,
      wantsZoom: true,
      isMoving: true,
      canAct: true,
      baseFov: 64,
      difficulty: 'standard',
    });
  }
  assert.equal(st.zooming, true);
  assert.equal(st.sprinting, false);
  assert.ok(st.fovDelta < -20);
});

test('playerMechanics: forensic pulse expands smoothly and enforces difficulty cooldown', () => {
  const init = createInitialPulseState();
  const trig = triggerForensicPulse(init, 'hardcore');
  assert.equal(trig.triggered, true);
  assert.equal(trig.state.cooldownTotal, DIFFICULTY_TUNING.hardcore.pulseCooldownSec);

  // Re-trigger while cooling down should be rejected
  const blocked = triggerForensicPulse(trig.state, 'hardcore');
  assert.equal(blocked.triggered, false);

  // Advance wave to completion
  let cur = trig.state;
  for (let i = 0; i < 20; i++) {
    cur = stepForensicPulse(cur, 0.1, 'hardcore');
  }
  assert.equal(cur.active, false);
  assert.equal(cur.opacity, 0);
  assert.ok(cur.cooldownRemaining > 0);
});
