import test from 'node:test';
import assert from 'node:assert/strict';
import {duration, fps, pose, mm} from './model.mjs';

test('the same four-second turn produces half the travel after adjustment', () => {
  for (const [start, expected] of [[0,48], [28,24]]) {
    const samples = Array.from({length:4*fps+1}, (_,i)=>pose(start+i/fps).x*mm);
    assert.equal(Math.max(...samples)-Math.min(...samples), expected);
    assert.equal(pose(start+4).turns-pose(start).turns, 1);
  }
});

test('pin stays on the circle; crank is stationary while separated or adjusted', () => {
  for (let i=0;i<duration*fps;i++) {
    const a=pose(i/fps), b=pose((i+1)/fps);
    assert.ok(Math.abs(Math.hypot(a.x,a.y)-a.r)<1e-9);
    if (a.spread || a.r!==b.r) assert.equal(a.turns,b.turns);
  }
});
