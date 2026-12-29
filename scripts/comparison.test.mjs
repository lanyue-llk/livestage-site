import {test} from 'node:test';
import assert from 'node:assert/strict';
import {comparison, sharedAxes} from '../web/lib/comparison.ts';

test('rank by coverage then score, skipping incompatible pairs and speech diagnostics', () => {
  const bench = scores => ({overview:Object.entries(scores).map(([id,count])=>({id,name:id,count,total:10}))});
  const tasks = [bench({only:10,c:5,a:7}),bench({c:4,a:6}),bench({c:3,a:5}),
    ...Array.from({length:3},()=>bench({b:9}))];
  const audio = bench({c:10,a:2});
  audio.overview[0].detected = 10;
  const {ranked,initial} = comparison([...tasks,audio]);
  assert.deepEqual(ranked.map(r=>r.id), ['b','a','c','only']);
  assert.deepEqual(initial,['a','c']);
  assert.deepEqual(sharedAxes([...tasks,audio],initial),tasks.slice(0,3));
  assert.deepEqual(sharedAxes(tasks,[]),[]);
});
