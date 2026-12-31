let cafeTrack
function cafeScene(){
 const leave=()=>show(s.accepted?'wallet':s.yodelPassed?'approved':'intro')
 const lines=[
  t('«Du, de Bitcoin isch scho wieder abe.»','“Hey, Bitcoin’s down again.”'),
  t('«Jetzt muess ich investiere.»','“I have to invest.”'),
  t('«Aber zerscht mues i luege, öb ich de Kafi no zahle cha.»','“But first I need to see if I can still afford this coffee.”')]
 panel('Zürich  ·  08:15', 'Café Nübli', '<div id="subtitle" aria-live="polite"></div>')
 const sub=$('subtitle')
 sub.textContent=t('Am Nebentisch macht jemand Finanzpläne.','Someone at the next table is making financial plans.')
 const a=cafeTrack=new Audio('room.wav')
 a.muted=s.mute
 function start(){
  a.currentTime=0
  sub.textContent='…'
  play.textContent=t('Ⅱ  Pause','Ⅱ  Pause')
  a.play().catch(()=>{if(cafeTrack===a){sub.textContent=lines.join(' ');play.textContent=t('▶  Noch einmal','▶  Replay')}})
 }
 choice(t('▶  Zuhören','▶  Listen in'),()=>{
  if(a.paused){if(a.ended||!a.currentTime)start();else{a.play().catch(()=>{});play.textContent='Ⅱ  Pause'}}
  else{a.pause();play.textContent=t('▶  Fortsetzen','▶  Resume')}
 })
 choice(t('Trailer ansehen','Watch trailer'),()=>{
  a.pause()
  const v=document.createElement('video')
  v.src='DIHEI.mp4';v.controls=true;v.playsInline=true
  const dialog=document.createElement('dialog')
  dialog.style='padding:0;border:none;background:#08131d;width:min(94vw,1080px);color:white'
  v.style='display:block;width:100%;max-height:70vh'
  const close=document.createElement('button');close.textContent=t('Schliessen','Close')
  close.onclick=()=>dialog.close()
  dialog.onclose=()=>{v.pause();dialog.remove()}
  const link=document.createElement('a');link.href='credits';link.target='_blank';link.rel='noopener noreferrer';link.style='color:white;margin-left:14px';link.textContent='Credits · Map data'
  dialog.append(v,close,link);document.body.append(dialog);dialog.showModal();v.play().catch(()=>{})
 })
 const play=$('options').firstChild
 choice(t('Weiter','Continue'),leave)
 a.ontimeupdate=()=>{
  if(cafeTrack!==a||a.currentTime<.8)return
  const line=lines[a.currentTime<3.8?0:a.currentTime<6?1:2]
  if(sub.textContent!==line)sub.textContent=line
 }
 a.onended=()=>{if(cafeTrack===a)play.textContent=t('▶  Noch einmal','▶  Replay')}
}
addEventListener('pagehide',()=>cafeTrack?.pause())
