import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyState,advance} from './assessment.js';
import {course,sequence} from '../src/data/course.js';

const start = {action:'start', lesson:'js-intro'};
const answer = {...start, action:'answer', choice:1};
const right = {...start, action:'submit', error:false, output:'Salom, dunyo!'};
const wrong = {...right, output:'Salom'};
const step = (state,input,time=1000)=>advance(state,input,time).state;

test('Faqat birinchi dars ochiq va avval Tugatdim bosiladi',()=>{
  assert.throws(()=>step(emptyState(), {...start,lesson:'variables'}));
  assert.throws(()=>step(emptyState(),right));
});
test('Har bir darsda uch variant va kod topshirig‘i bor',()=>{
  for(const lesson of Object.values(course)){
    assert.equal(lesson.options.length,3);
    assert.ok(lesson.task && lesson.question && lesson.starter);
  }
});
test('Ikkala natija ham kerak, bajarish tartibi erkin',()=>{
  for(const [first,second] of [[right,answer],[answer,right]]){
    let state=step(emptyState(),start);
    state=step(state,{...answer,choice:2});
    assert.equal(state.failures,0);
    state=step(state,first);
    assert.equal(state.index,0);
    state=step(state,second);
    assert.equal(state.index,1);
    assert.equal(state.started,false);
  }
});
test('Uch xato, qayta kirish, muddat chegarasi',()=>{
  let state=step(step(emptyState(),start),answer);
  for(let i=1;i<=3;i++) state=step(state,{...wrong,error:i===2});
  assert.equal(state.until,1801000);
  state=JSON.parse(JSON.stringify(state));
  assert.throws(()=>step(state,right,1800999));
  assert.throws(()=>step(state,{...start,lesson:'variables'},1801000));
  assert.equal(step(state,wrong,1801000).failures,1);
  assert.equal(step(state,right,1801000).index,1);
});
test('Oltita dars ketma-ket yakunlanadi',()=>{
  const answers=[1,2,0,1,0,2];
  const outputs=['Salom, dunyo!','55','O‘tdi','12\n18','yashil','Tayyor'];
  let state=emptyState();
  for(const [i,lesson] of sequence.entries()){
    state=step(state,{lesson,action:'start'});
    state=step(state,{lesson,action:'answer',choice:answers[i]});
    state=step(state,{lesson,action:'submit',error:false,output:outputs[i]});
    assert.equal(state.index,i+1);
  }
  assert.throws(()=>step(state,start));
});

test('Salom dunyo va Salom, dunyo! bir xil salomlashuv hisoblanadi', () => {
  const state = step(emptyState(), start);
  for (const output of ['Salom dunyo', 'Salom, dunyo!', '  salom  dunyo  ']) {
    const result = step(state, {...right, output});
    assert.equal(result.code, true);
    assert.equal(result.failures, 0);
  }
  for (const output of ['Salom', 'Salomdunyo', 'Salom dunyo boshqa']) {
    assert.equal(step(state, {...right, output}).failures, 1);
  }
  assert.equal(step(state, {...right, output: 'Salom dunyo', error: true}).code, false);
});
