import test from 'node:test';
import assert from 'node:assert/strict';
import {composeExam} from '../exporters.js';
import {ANSWER_RECT} from '../core.js';
class FakeCanvas {
  constructor(){this.width=1240;this.height=1754;this.events=[];this.ctx={
    fillRect:()=>{},beginPath:()=>{},moveTo:()=>{},arcTo:()=>{},closePath:()=>{},stroke:()=>{},fill:()=>{},
    drawImage:()=>{},arc:()=>{},measureText:(text)=>({width:String(text).length*11}),
    fillText:(text,x,y)=>this.events.push({text:String(text),x,y})
  };}
  getContext(){return this.ctx;}
  toDataURL(){return 'data:image/png;base64,YQ==';}
}
const node={querySelector:(selector)=>selector==='canvas'?new FakeCanvas():null};
globalThis.document={getElementById:()=>node,createElement:()=>new FakeCanvas()};
globalThis.window={QRCode:class FakeQR{static CorrectLevel={M:1};}};
globalThis.Image=class FakeImage {set src(value){this.onload?.();}};

test('v0.2 includes final question(s) above the answers, without a separate full-sheet card',async()=>{
  const questions=Array.from({length:20},(_,i)=>({text:`Uma questão ${i+1} sobre interpretação e cálculo de velocidade média.`,options:['A resposta da primeira alternativa','Outra resposta diferente','Mais uma alternativa plausível','A quarta alternativa'],answer:1}));
  const project={id:'demo',title:'Avaliação de Ciências — 9º ano',teacher:'Professor José Roberto Amorim',qCount:20,aCount:4};
  const result=await composeExam(project,{id:'A',questions});
  assert.ok(result.pages.length>=2);
  assert.ok(result.lastStart<20,'last page should still include questions');
  assert.ok(Math.abs(result.answerFraction-.4)<.005);
  const last=result.pages.at(-1).events;
  assert.ok(last.some(e=>e.text.includes('QUADRO DE RESPOSTAS')));
  assert.ok(last.some(e=>e.text.startsWith('Uma questão ')),'one or more questions remain in upper half');
  assert.ok(last.filter(e=>e.text.startsWith('Uma questão ')).every(e=>e.y<ANSWER_RECT.y));
});
