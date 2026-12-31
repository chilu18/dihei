// Run locally using node check.cjs. No network, microphone, sound output or dependencies.
const source = require('node:fs').readFileSync(require.resolve('../game/yodel.js'),'utf8')
const pitch = source.slice(source.indexOf('function fundamental'),source.indexOf('function stopMic'))
const {fundamental,yodelJudge}=require('node:vm').runInNewContext(pitch+'\n;({fundamental,yodelJudge})')
const assert=require('node:assert/strict')
require('../game/year.js')
for(const rate of [44100,48000]){
 const wave=hz=>Float32Array.from({length:2048},(_,n)=>.26*Math.sin(2*Math.PI*hz*n/rate))
 assert.equal(fundamental(new Float32Array(2048),rate),0)
 const judge=yodelJudge();let ms=50,r
 for(let i=0;i<6;i++){
  const expected=i%2?270:180,pitch=fundamental(wave(expected),rate)
  assert(Math.abs(pitch-expected)<2)
  if(i===1){for(let j=0;j<7;j++) r=judge(180,ms+=40);assert.equal(r.step,1)}
  for(let j=0;j<12;j++){r=judge(pitch,ms+=40);if(r.step===i+1)break}
  assert.equal(r.step,i+1);assert(!r.failed)
 }
 console.log(rate,'Hz – silence rejected, wrong interval held back, six correct pitches accepted')
}
const s={life:Year.start(),cash:500}
const post=(de,en,amt)=>s.cash+=amt
post('','Ticket',-52)
Year.advance(s,1,false,post)
assert.deepEqual([s.cash,s.life.days],[371,1])
console.log('Direct trip excluding street purchases – CHF 500 less 52 fare, 22 food, 55 hostel =',s.cash)
