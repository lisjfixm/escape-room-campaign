import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_LEVELS, CAMPAIGN_ROOMS } from './campaignData';
import {
  CHAPTER_CARTOUCHES,
  MAP_HEIGHT,
  MAP_WIDTH,
  PARCHMENT_OUTLINE_D,
  VINTAGE_MAP_EDGES,
  VINTAGE_MAP_NODE_BY_ID,
  VINTAGE_MAP_NODES,
  buildIrregularRoutePath,
} from './vintageMapLayout';
import { RoomId } from './types';

test('Vintage map positions all 47 rooms cleanly inside parchment bounds with zero overlapping nodes', () => {
  const allRoomIds = Object.keys(CAMPAIGN_ROOMS) as RoomId[];
  assert.equal(VINTAGE_MAP_NODES.length, 47);
  assert.equal(allRoomIds.length, 47);

  for (const node of VINTAGE_MAP_NODES) {
    assert.ok(node.x >= 70 && node.x <= MAP_WIDTH - 70, `Node ${node.roomId} x=${node.x} out of bounds`);
    assert.ok(node.y >= 80 && node.y <= MAP_HEIGHT - 60, `Node ${node.roomId} y=${node.y} out of bounds`);
  }

  let minDist = Infinity;
  let closestPair = '';
  for (let i = 0; i < VINTAGE_MAP_NODES.length; i++) {
    for (let j = i + 1; j < VINTAGE_MAP_NODES.length; j++) {
      const a = VINTAGE_MAP_NODES[i];
      const b = VINTAGE_MAP_NODES[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < minDist) {
        minDist = d;
        closestPair = `${a.roomId} <-> ${b.roomId}`;
      }
    }
  }
  assert.ok(
    minDist >= 56,
    `Minimum node separation should be >= 56px to prevent overlapping labels, got ${minDist.toFixed(1)}px (${closestPair})`,
  );
});

test('Vintage map generates irregular curved SVG paths for every unique room connection', () => {
  assert.ok(PARCHMENT_OUTLINE_D.startsWith('M ') && PARCHMENT_OUTLINE_D.endsWith(' Z'));

  // Count expected unique undirected edges in CAMPAIGN_ROOMS
  const expectedPairs = new Set<string>();
  for (const roomId of Object.keys(CAMPAIGN_ROOMS) as RoomId[]) {
    for (const conn of CAMPAIGN_ROOMS[roomId].connections) {
      const pair = [roomId, conn.targetRoom].sort().join('__');
      expectedPairs.add(pair);
    }
  }
  assert.equal(VINTAGE_MAP_EDGES.length, expectedPairs.size);

  for (const edge of VINTAGE_MAP_EDGES) {
    assert.ok(edge.pathD.startsWith('M '), `Edge ${edge.id} must start with M`);
    assert.ok(edge.pathD.includes(' C '), `Edge ${edge.id} must use cubic Bezier curves`);
    // Verify genuine curvature (midpoint deviates from straight chord midpoint)
    const a = VINTAGE_MAP_NODE_BY_ID[edge.from];
    const b = VINTAGE_MAP_NODE_BY_ID[edge.to];
    const straightMidX = (a.x + b.x) / 2;
    const straightMidY = (a.y + b.y) / 2;
    const deviation = Math.hypot(edge.midX - straightMidX, edge.midY - straightMidY);
    assert.ok(
      deviation >= 4,
      `Edge ${edge.id} should curve organically off the straight line (deviation=${deviation.toFixed(2)})`,
    );
  }

  // Determinism check
  const p1 = buildIrregularRoutePath(100, 100, 300, 220, 'test_seed');
  const p2 = buildIrregularRoutePath(100, 100, 300, 220, 'test_seed');
  assert.equal(p1.d, p2.d);
});

test('All 7 chapters have focus viewBoxes covering every node in that chapter', () => {
  assert.equal(CHAPTER_CARTOUCHES.length, CAMPAIGN_LEVELS.length);
  for (const lvl of CAMPAIGN_LEVELS) {
    const cartouche = CHAPTER_CARTOUCHES.find((c) => c.levelId === lvl.id);
    assert.ok(cartouche, `Missing cartouche for ${lvl.id}`);
    const vb = cartouche!.viewBox;
    for (const rId of lvl.roomIds) {
      const node = VINTAGE_MAP_NODE_BY_ID[rId];
      assert.ok(
        node.x >= vb.x && node.x <= vb.x + vb.w && node.y >= vb.y && node.y <= vb.y + vb.h,
        `Node ${rId} (${node.x},${node.y}) outside chapter ${lvl.id} viewBox`,
      );
    }
  }
});
