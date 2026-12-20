import assert from 'node:assert/strict';
import { board, rotate, trace } from '../src/scripts/rail.ts';

// Independent playthroughs: tile numbers are row-major starting at the top left.
const plays = [[6,9], [5,6,6,2,3,3,9], [5,5,11,11,11,2,2,2,13,14,14]];
for (const [level, moves] of plays.entries()) {
  const tracks = board(level);
  for (const tile of moves) {
    assert.equal(trace(tracks).delivered, false);
    tracks[tile] = rotate(tracks[tile]);
  }
  const result = trace(tracks);
  assert.equal(result.delivered, true);
  assert.equal(result.connected.length, tracks.filter(Boolean).length);
  assert.equal(trace(board(level)).delivered, false);
}
console.log('Passed: three Harbour Line playthroughs and resets.');
