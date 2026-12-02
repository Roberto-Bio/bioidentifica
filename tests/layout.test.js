import test from 'node:test';
import assert from 'node:assert/strict';
import {W,H,CORNERS,ANSWER_RECT,layout} from '../core.js';
test('answer region is exactly around forty percent of final A4 sheet',()=>{
 const ratio=ANSWER_RECT.h/H;
 assert.ok(ratio>=.395&&ratio<=.405);
 assert.ok(ANSWER_RECT.y>H*.50);
 assert.ok(ANSWER_RECT.y+ANSWER_RECT.h<CORNERS[2].y);
});
for(const [questions,choices] of [[1,2],[10,4],[20,4],[30,6],[40,8]]){
 test(`bubbles for ${questions} items with ${choices} choices fit the answer region and avoid each other`,()=>{
 const l=layout(questions,choices);
 assert.equal(l.cells.length,questions);
 for(const row of l.cells){
  assert.equal(row.bubbles.length,choices);
  for(const b of row.bubbles){
   assert.ok(b.x-b.radius>ANSWER_RECT.x);
   assert.ok(b.x+b.radius<ANSWER_RECT.x+ANSWER_RECT.w);
   assert.ok(b.y-b.radius>ANSWER_RECT.y+178);
   assert.ok(b.y+b.radius<ANSWER_RECT.y+ANSWER_RECT.h-38);
  }
 }
 const centers=l.cells.flatMap(r=>r.bubbles);
 for(let i=0;i<centers.length;i++)for(let j=i+1;j<centers.length;j++){
  const a=centers[i],b=centers[j],d=Math.hypot(a.x-b.x,a.y-b.y);
  assert.ok(d>a.radius+b.radius+1,'circles must not overlap');
 }
 });
}
