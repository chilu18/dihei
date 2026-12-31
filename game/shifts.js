// A shift belongs to a single save and a single game day.
const coffeeMenu={
 Espresso:['grind','shot'],Americano:['grind','shot','water'],
 Cappuccino:['grind','shot','milk','foam'],Latte:['grind','shot','milk','milk'],
 'Flat white':['grind','shot','grind','shot','milk']
}
const actions=()=>({grind:t('Mahlen','Grind'),shot:t('Espresso ziehen','Pull shot'),water:t('Heisswasser','Hot water'),milk:t('Milch dämpfen','Steam milk'),foam:t('Milchschaum','Add foam')})
const shuffle=list=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const customerNames=['Sina','Emil','Dario','Noé','Mara','Leila','Luca','Ada']
function startShift(){
 const l=s.life
 if(s.shift||!Year.near(s.pos,l.job)||l.days%7>=5||l.days>=365||s.city!=='Zürich')return
 const clients=shuffle(customerNames)
 const cafe=l.job==='cafe'
 const tasks=cafe?shuffle(Object.keys(coffeeMenu)).slice(0,3).map((drink,i)=>({drink,name:clients[i]})):
 shuffle(['cafe','room','flat']).slice(0,2).map((id,i)=>({id,name:clients[i],code:100+Math.floor(Math.random()*300)+i*400}))
 const picks=shuffle(Object.keys(chatter[cafe?'cafe':'courier']))
 tasks.forEach((task,i)=>task.aside=+picks[i])
 s.shift={job:l.job,day:l.days,tasks,index:0,tips:0,errors:0,miss:false,steps:[],hint:false}
 s.campus=false;show(cafe?'counter':'manifest')
}
function mistake(){
 const q=s.shift
 q.errors++
 if((s.contacts||0)>0){s.contacts--;q.help=true}
 else q.miss=true
}
function completeTask(){
 const q=s.shift
 if(!q.miss)q.tips+=q.job==='cafe'?4:6
 q.steps=[];q.help=q.hint=q.miss=false;q.index++
 if(q.index<q.tasks.length){show(q.job==='cafe'?'counter':'manifest');return}
 const receipt=Year.advance(s,1,true,post)
 if(!receipt)throw Error('Invalid shift state')
 if(q.tips)post('Trinkgeld','Tips',q.tips)
 receipt.tips=q.tips;receipt.errors=q.errors
 s.life.receipt=receipt;s.life.target=q.job;visiting=q.job;s.shift=null;show('report')
}
function shiftMenu(){
 const l=s.life
 if(l.days%7>=5){
  const n=Math.min(7-l.days%7,Year.remaining(l))
  panel(calendar(),t('Wochenende','Weekend'),t('Heute keine Schicht.','No shift today.'))
  choice(t('Freie Tage nehmen','Take time off')+' · '+n+' d · '+outcome(Year.forecast(l,n,false).net),()=>advanceLife(n,false));return
 }
 const cafe=l.job==='cafe'
 panel(calendar(),Year.places[l.job].name,
  (cafe?t('Drei Gäste warten. Bereiten Sie die Getränke nach Bestellung zu.','Three customers are waiting. Make each drink to order.'):t('Zwei Pakete warten. Fahren Sie zu beiden Adressen und prüfen Sie die Nummern.','Two parcels are waiting. Cycle to both addresses and match the parcel numbers.'))+
  moneyLine(t('Lohn','Shift pay'),Year.places[l.job].wage)+moneyLine(t('Tageskosten','Daily costs'),l.home?22:77),
  t('Trinkgeld bis CHF 12. Bezahlt wird nach der letzten Bestellung.','Up to CHF 12 in tips. Payday comes after the last order.'))
 choice(cafe?t('An die Maschine','Start coffee shift'):t('Pakete abholen','Collect parcels'),startShift)
}
function cup(q){
 const parts=q.steps.filter(k=>k!=='grind')
 const sizes={milk:27,shot:17,foam:20,water:43}
 const layers=parts.map(k=>'<div class="liquid '+k+'" style="height:'+sizes[k]+'%"></div>').join('')
 return '<div class="brew"><div class="machine"><div class="dial">NÜBLI</div><div class="group"></div><div class="port"></div></div><div class="mug"><div class="handle"></div><div class="glass">'+layers+'</div></div><div class="tray"></div><span class="beans">'+(q.steps.at(-1)==='grind'?t('Pulver bereit','Grounds ready'):parts.length+' / '+coffeeMenu[q.tasks[q.index].drink].filter(k=>k!=='grind').length)+'</span></div>'
}
function shiftPanel(id){
 const q=s.shift,order=q.tasks[q.index],cafe=q.job==='cafe'
 const meta=(cafe?'Café Nübli':'Kurblino AG')+' · '+(q.index+1)+' / '+q.tasks.length+' · '+t('Trinkgeld','Tips')+' CHF '+q.tips
 const retry=q.help?t('Ein Kontakt hilft. Das Trinkgeld bleibt möglich.','A contact helps you keep the tip in play.'):q.miss?t('Noch einmal. Für diesen Auftrag gibt es kein Trinkgeld.','Try again. No tip on this order.'):''
 if(id==='cancel'){
  panel(meta,t('Schicht abbrechen?','Abandon shift?'),t('Kein Lohn. Der Tag wird als Ruhetag verrechnet.','No pay. Today counts as a day off, including living costs.'))
  choice(t('Weiterarbeiten','Resume shift'),()=>show(cafe?'counter':'manifest'))
  choice(t('Abbrechen','Abandon shift'),()=>{s.shift=null;advanceLife(1,false)});return
 }
 if(cafe){
  const keys=actions(),recipe=coffeeMenu[order.drink]
  panel(meta,order.drink,'<div class="ticket">'+order.name+' · '+t('«Für mich bitte einen ','“I’ll have a ')+order.drink+t('!»',' please.”')+asideFor(q,order)+'</div>'+cup(q)+
   '<div class="steps">'+(q.steps.map(k=>keys[k]).join(' → ')||t('Leere Tasse','Empty cup'))+'</div>'+
   (q.hint?'<div class="recipe">'+recipe.map(k=>keys[k]).join(' → ')+'</div>':'')+
   '<div class="tools"></div>',retry)
  for(const [key,label] of Object.entries(keys)){
   let b=document.createElement('button');b.textContent=label;b.dataset.step=key
   b.disabled=q.steps.length>=6||((q.steps.at(-1)==='grind')!==(key==='shot'))
   b.onclick=()=>{q.steps.push(key);show('counter')}
   document.querySelector('.tools').append(b)
  }
  action(t('Servieren','Serve drink'),()=>{
   if(recipe.join()===q.steps.join())completeTask()
   else{mistake();q.steps=[];q.hint=true;show('counter')}
  },!q.steps.length)
  choice(q.hint?t('Rezept ausblenden','Hide recipe'):t('Rezept zeigen','Show recipe'),()=>{q.hint=!q.hint;show('counter')})
  choice(t('Neue Tasse','Clear cup'),()=>{q.steps=[];show('counter')})
 }else if(id==='handoff'){
  if(!Year.near(s.pos,order.id))return show('manifest')
  panel(meta,Year.places[order.id].name,order.name+' · '+t('«Mein Abholcode ist ','“My delivery code is ')+order.code+t('.»','.”')+asideFor(q,order),retry)
  for(const code of q.tasks.map(o=>o.code).sort((a,b)=>a-b)){
   choice(t('Paket ','Parcel ')+code,()=>{if(code===order.code)completeTask();else{mistake();show('handoff')}})
  }
 }else{
  panel(meta,Year.places[order.id].name,q.tasks.map((o,i)=>'<div class="entry">'+(i<q.index?'✓ ':i===q.index?'→ ':'')+o.name+' · '+Year.places[o.id].name+'<span>#'+o.code+'</span></div>').join('')+
   '<p>'+t('W halten zum Treten, A/D lenken, S bremst. G schaltet die Lenkhilfe um. Am Ziel E drücken.','Hold W to pedal, A/D to steer, S to brake. G toggles steering assistance. Press E at the stop.')+'</p>',t('Auf dem Handy ▲ halten.','On touchscreens hold ▲ to pedal.'))
  choice(t('Losfahren','Ride to stop'),()=>{s.life.target=order.id;walk()})
 }
 choice(t('Schicht abbrechen','Abandon shift'),()=>show('cancel'))
}

// Keep each guest's aside stable through retries, language changes and reloads.
const chatter={
 cafe:[
 ['Ich han de Dip kauft. Hets no Brot?','I bought the dip. Got any bread?'],
 ['Zahle mit Bitcoin. Was choschtet de Kafi jetzt? Und jetzt?','Paying in Bitcoin. How much is that now? And now?'],
 ['Zwei Löffel, bitte. Mir teile eus s Gipfeli sit de Mietzinserhöhig.','Two spoons. We’ve been sharing a croissant since the rent went up.'],
 ['S WLAN-Passwort isch «Grüezi». Wie schribt mer das uf mim englische Laptop?','The Wi-Fi password is “Grüezi”. How do I type that on my English keyboard?'],
 ['Min Zug hät zwei Minute Verspätig. Ich hätt also Ziit zum Brunch.','My train’s two minutes late. I have time for brunch.'],
 ['Es Glas Hahnewasser. Und d Finanzierigsmöglichkeite dezue.','Tap water too, please. And a list of financing options.'],
 ['Ich ha d Iichaufstäsche debii. Jetzt fehlt nume no d Iichaufslischte.','I remembered the shopping bag. Now I just need the list.'],
 ['Händ Sie Aromat? Ich probiere öppis.','Do you have Aromat? I’m trying something.'],
 ['Ich bin zum erschte Mal in Olte usgstige. Us Versehe.','I got off the train in Olten for the first time. By mistake.'],
 ['D Milch bitte separat. Ich weiss no nöd, öb mer eus das leiste chönd.','Milk on the side. We’re still discussing the budget.'],
 ['Ich schaff a de ETH. De Schuum isch für es Experiment.','I work at ETH. The foam is for an experiment.'],
 ['Händ Sie es Halbtax fürs zweite Gipfeli?','Does my half-fare card work on the second croissant?'],
 ['Ich bin am Date. Wenn er «Expresso» seit, bringed Si d Rechnig.','I’m on a date. If he says “expresso”, bring the bill.'],
 ['D Quittig bitte. Ich muess de Bank zeige, wo s Eigenkapital ane isch.','Receipt, please. The bank wants to know where my deposit went.'],
 ['De Tisch am Fänschter isch frei? Ich würd en gern besichtige.','That table by the window is available? I’d like to arrange a viewing.'],
 ['Hüt nume eine. Ich han geschter s Raclette für vier allei gässe.','Just one today. I finished the raclette for four by myself last night.']
 ],
 courier:[
 ['Bitte liislig. S Päckli isch e Überraschig für mich.','Quietly, please. It’s a surprise for me.'],
 ['Sie sind z früeh. Laufed Si doch no eimal ums Huus.','You’re early. Could you do another lap of the building?'],
 ['Endlich! Min laminierte Zettel für d Waschkuchi.','Finally! My laminated laundry room notice.'],
 ['Isch das de Drucker? Ich muess mi über de Päcklilärm beschwere.','Is that the printer? I need to file a noise complaint about deliveries.'],
 ['Lönd de Karton da. Ich vermiete en ab em Erschte.','Leave the box. I’ve got a tenant moving in on the first.'],
 ['Isch das min Züri-Sack? Ich spare scho lang druf.','Is that my official Zürich bin bag? I’ve been saving up.'],
 ['De Lift isch kaputt. Aber d Ussicht ab em fünfte Stock isch gratis.','The lift’s broken. The view from the fifth floor is free.'],
 ['Merci. Das wärs denn mit mim Vorsatz, lokal iizchaufe.','Merci. There goes my resolution to shop local.']
 ]
}
function asideFor(q,order){
 const lines=chatter[q.job==='cafe'?'cafe':'courier']
 return '<div class="aside">'+t(...lines[order.aside??0])+'</div>'
}
