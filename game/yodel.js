// Normalized autocorrelation, earliest strong peak, parabolic lag refinement.
function fundamental(samples,rate){
 let sum=0,energy=0
 const stride=Math.max(1,Math.floor(rate/12000)),n=Math.floor(samples.length/stride)
 for(let i=0;i<n;i++){const v=samples[i*stride];sum+=v;energy+=v*v}
 const avg=sum/n
 if(energy/n-avg*avg<.000065)return 0
 const hz=rate/stride,lo=Math.floor(hz/900),hi=Math.min(n>>1,Math.ceil(hz/70))
 let prev=0,before=0,peak=0,lag=0
 for(let k=lo-1;k<=hi+1;k++){
  let xy=0,xx=0,yy=0
  for(let j=0;j<n-k;j++){
   const x=samples[j*stride]-avg,y=samples[(j+k)*stride]-avg
   xx+=x*x;yy+=y*y;xy+=x*y
  }
  const v=xy/Math.sqrt(xx*yy||1)
  if(k>lo&&prev>before&&prev>=v&&prev>.78&&prev>peak+.012){
   peak=prev;lag=k-1+.5*(before-v)/(before-2*prev+v)
   if(peak>.998)break
  }
  before=prev;prev=v
 }
 return lag?hz/lag:0
}
function yodelJudge(){
 let step=0,base=0,held=0,prior=0,anchor=0,deadline=0
 return (freq,time)=>{
  const dt=Math.max(0,Math.min(65,time-prior));prior=time
  if(!deadline)deadline=time+10000
  let target=step%2?base*1.5:base
  // A bright vowel can have a dominant second harmonic.
  if(step&&freq>target*1.8&&freq<target*2.2)freq/=2
  if(!step){
   if(freq<80||freq>510){held=0;anchor=0}
   else if(!anchor||Math.abs(Math.log2(freq/anchor))>.09){anchor=freq;held=0}
   else{anchor=anchor*.86+freq*.14;held+=dt}
  }else if(freq&&Math.abs(12*Math.log2(freq/target))<=2)held+=dt
  else held=0
  const failed=time>=deadline
  if(!failed&&held>=(step===0?260:145)&&step<6){
   if(!step)base=anchor
   step++;held=0;deadline=time+4200
  }
  return {step,base,target:base*(step%2?1.5:1),failed,held,left:Math.max(0,(deadline-time)/1000)}
 }
}
let demo,heard=false
let session=null,yodelNote=''
function stopMic(){
 demo?.pause();demo=null
 const run=session;session=null
 if(!run)return
 clearTimeout(run.timer);run.source?.disconnect()
 run.stream?.getTracks().forEach(track=>track.stop())
 if(run.ctx&&run.ctx.state!=='closed')run.ctx.close().catch(()=>{})
}
addEventListener('pagehide',stopMic)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session){stopMic();if(page==='yodel')show('yodel')}})
function yodelPanel(){
 panel(t('Café Nübli · Stimmprobe','Café Nübli · Pitch game'),t('Tief und hoch','Low and high'),
 '<div class="alp"><svg viewBox="0 0 420 156" preserveAspectRatio="none" aria-hidden="true"><path fill="#719798" d="M0 113 75 58 112 89 181 27 248 85 320 42 420 128V156H0"/><path fill="#fdf8eb" d="M128 75 181 27 225 65 192 52 179 60 170 49Z M283 65 320 42 355 72 319 58 313 67 306 57Z"/><path fill="#27535b" d="M0 76 168 153 249 99 298 116 420 74V156H0"/><path fill="#103844" d="M0 123 165 146 420 106V156H0"/></svg><div id="note"></div><div id="needle"></div></div>'+
 '<div class="calls">'+Array.from({length:3},()=>'<div><span>Yo-de</span> <span>lay!</span></div>').join('')+'</div>'+
 '<p id="pitch" aria-live="polite">'+(yodelNote||t('Starten Sie mit einem tiefen «Yo». Halten Sie «lay» etwa anderthalbmal so hoch. Dreimal hintereinander.','Hold a comfortable low “yo”, then jump up for “lay”. Aim for 1½ times your starting frequency. Repeat three times.'))+'</p>',
 t('Optional. Das Spiel misst die Tonhöhe mit Web Audio, ohne Spracherkennung. Es speichert oder sendet keinen Ton. Browser oder Betriebssystem können Ton auch ausserhalb des Geräts verarbeiten. Mit der Tastenvariante vermeiden Sie den Mikrofonzugriff.','Optional. The game measures pitch with Web Audio, without speech recognition. It does not save or send audio. Your browser or operating system may process audio off device. Choose the button version to avoid microphone access.'))
 $('note').textContent=t('Tief beginnen','Start low')
 const notice=document.createElement('p')
 notice.id='micNotice';notice.textContent=$('info').textContent;$('info').textContent=''
 $('copy').append(notice)
 const micLabel=yodelNote?t('Erneut versuchen','Try again'):t('Mikrofon starten','Start microphone')
 choice(micLabel,beginYodel)
 const mic=$('options').firstChild
 const repeat=t('Beispiel wiederholen','Replay example')
 function playExample(){
  if(session||demo)return
  clip?.pause()
  const a=demo=new Audio('demo.wav')
  a.muted=s.mute
  mic.disabled=true
  replay.disabled=true
  $('pitch').textContent=t('«Los zue. Dänn bisch du dra.»','“Listen. Then it’s your turn.”')
  const dots=[...document.querySelectorAll('.calls span')]
  function tick(){
   if(demo!==a)return
   const i=[2.75,3.58,5.08,5.9,7.38,8.28].filter(x=>x<=a.currentTime).length-1
   dots.forEach((el,j)=>el.className=j<i?'hit':i===j?'now':'')
   $('note').textContent=i<0?t('Beispiel','Example'):(1+Math.floor(i/2))+' / 3   '+(i%2?'↗ lay!':'↘ Yo-de')
   requestAnimationFrame(tick)
  }
  tick()
  a.onended=()=>{
   if(demo!==a)return
   demo=null;heard=true;mic.disabled=replay.disabled=false
   $('note').textContent=t('Jetzt du!','Your turn!')
   $('pitch').textContent=t('Beginne bequem tief und springe bei «lay» nach oben. Dreimal.','Start low in your own range and jump up on “lay”. Three times.')
   dots.forEach(el=>el.className='')
  }
  a.play().catch(()=>{
   if(demo!==a)return
   demo=null;replay.disabled=false;mic.disabled=!heard
   $('pitch').textContent=t('Bitte das Beispiel abspielen.','Press play to hear the example.')
   replay.textContent=t('▶ Beispiel abspielen','▶ Play example')
  })
 }
 choice(repeat,playExample)
 const replay=$('options').lastChild
 choice(t('Ohne Mikrofon spielen','Play without microphone'),()=>show('tap'))
 choice(t('Zurück','Back'),()=>{yodelNote='';show(s.accepted?'wallet':'intro')})
 if(!heard)playExample()
}
async function beginYodel(){
 if(!heard||demo||session)return
 $('options').children[1].disabled=true
 stopMic();clip?.pause()
 const run=session={}
 $('options').firstChild.disabled=true
 $('pitch').textContent=t('Bitte Mikrofon freigeben.','Allow microphone access to start.')
 function fail(msg){if(session!==run)return;stopMic();yodelNote=msg;show('yodel')}
 try{
  run.ctx=new AudioContext()
  const ready=run.ctx.resume()
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false})
  if(session!==run){stream.getTracks().forEach(track=>track.stop());return}
  run.stream=stream;await ready
  if(session!==run)return
  $('options').firstChild.textContent=t('Mikrofon aktiv …','Listening …')
  run.source=run.ctx.createMediaStreamSource(stream)
  const meter=run.ctx.createAnalyser();meter.fftSize=run.ctx.sampleRate>60000?4096:2048;run.source.connect(meter)
  const buf=new Float32Array(meter.fftSize),judge=yodelJudge(),dots=[...document.querySelectorAll('.calls span')]
  let lastStep=-1
  function listen(){
   if(session!==run)return
   meter.getFloatTimeDomainData(buf)
   const hz=fundamental(buf,run.ctx.sampleRate),r=judge(hz,performance.now())
   if(r.failed)return fail(t('Noch einmal. Halten Sie jeden Ton kurz und folgen Sie dem Ziel.','Try again. Hold each note briefly and follow the target.'))
   if(r.step===6){stopMic();yodelNote='';if(s.accepted)show('practicePassed');else{s.yodelPassed=true;show('approved')};return}
   if(r.step!==lastStep){
    dots.forEach((el,i)=>el.className=i<r.step?'hit':i===r.step?'now':'')
    $('pitch').textContent=r.step%2?t('Hoch auf «lay»!','Jump up on “lay”!'):t('Tief auf «Yo-de» …','Low on “yo-de” …')
    lastStep=r.step
   }
   const offset=hz&&r.target?12*Math.log2(hz/r.target):0
   $('note').textContent=(hz?Math.round(hz)+' Hz':'— Hz')+(r.target?'  →  '+Math.round(r.target)+' Hz':'')+'  ·  '+r.left.toFixed(1)+' s'
   $('needle').style.left=Math.max(4,Math.min(96,50+offset*5))+'%'
   $('needle').style.background=!hz?'#ccc':Math.abs(offset)<=2?'#93ffac':'#ffbb61'
   run.timer=setTimeout(listen,28)
  }
  listen()
 }catch(e){
  fail(e.name==='NotAllowedError'?t('Mikrofon gesperrt. Erlauben Sie den Zugriff im Browser und versuchen Sie es erneut.','Microphone blocked. Allow access in your browser and try again.'):t('Kein Mikrofon verfügbar. Öffnen Sie das Spiel in Chrome oder Safari mit einem Mikrofon.','No microphone available. Open the game in Chrome or Safari with a microphone.'))
 }
}

// Release-only alternative. Progress is temporary until the six inputs are complete.
function tapPanel(){
 yodelNote=''
 let step=0
 panel(t('Café Nübli · Ohne Mikrofon','Café Nübli · No microphone'),
  t('Dreimal tief und hoch','Three low–high pairs'),
  '<p>'+t('Tippen Sie abwechselnd auf Tief und Hoch. Sie haben beliebig viel Zeit.','Alternate Low and High three times. Take as long as you need.')+'</p>'+
  '<div class="calls">'+Array.from({length:3},()=>'<div><span>Yo-de</span> <span>lay!</span></div>').join('')+'</div>'+
  '<p id="tapHint" aria-live="polite"></p>',
  t('Kein Mikrofon nötig. Sie starten immer mit CHF 500.','No microphone needed. Everyone starts with CHF 500.'))
 const dots=[...document.querySelectorAll('.calls span')]
 function refresh(wrong=false){
  dots.forEach((el,i)=>el.className=i<step?'hit':i===step?'now':'')
  $('tapHint').textContent=(wrong?t('Noch einmal. ','Try again. '):'')+(step+1)+' / 6 · '+(step%2?t('Hoch','High'):t('Tief','Low'))
 }
 function input(high){
  if(page!=='tap')return
  if(high!==Boolean(step%2))return refresh(true)
  if(++step<6)return refresh()
  if(s.accepted)return show('practicePassed')
  s.yodelPassed=true
  show('approved')
 }
 choice(t('Tief · Yo-de','Low · Yo-de'),()=>input(false))
 choice(t('Hoch · lay!','High · lay!'),()=>input(true))
 choice(t('Zurück','Back'),()=>show(s.accepted?'wallet':'intro'))
 refresh()
}
