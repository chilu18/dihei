let visiting=null
const names={rail:['Rückreise','Return fare'],health:['Krankenkasse','Health insurance'],phone:['Telefon','Phone'],power:['Strom','Electricity'],rent:['Miete','Rent'],food:['Essen','Food'],hostel:['Hostel','Hostel']}
function calendar(){
 const l=s.life
 return t('Tag ','Day ')+Math.min(l.days+1,365)+' / 365 · '+Year.date(l,s.en)
}
function statusYear(){
 const l=s.life
 return '<div class="calendar"><b>'+calendar()+'</b><progress max="365" value="'+l.days+'"></progress></div>'+
 '<div class="pair"><div><small>'+t('Arbeit','Job')+'</small><br>'+(Year.places[l.job]?.name||t('Auf Suche','Looking for work'))+'</div><div><small>'+t('Wohnen','Home')+'</small><br>'+(Year.places[l.home]?.name||'Hostel · CHF 55')+'</div></div>'
}
function routeTo(id){
 s.life.target=id;s.campus=false;walk()
}
function action(label,fn,disabled=false){
 choice(label,fn);$('options').lastChild.disabled=disabled
}
function moneyLine(name,sum){
 return '<div class="entry">'+name+'<span>CHF '+sum+'</span></div>'
}
function lifePanel(id){
 const l=s.life,sites=Year.places,balance='CHF '+s.cash,total=Year.due(l),meta=calendar()+' · '+balance
 const account=()=>show('wallet'),back=()=>choice(t('Bankkonto','Bank account'),account)
 const go=()=>choice(t('Weitergehen','Keep walking'),walk)
 const bills=()=>choice(t('Rechnungen','Bills')+' · CHF '+total,()=>show('bills'))
 const stay=()=>choice(t('Zur Wohnungssuche','Find a home'),()=>show('housing'))
 if(id==='listings'||id==='housing'){
  const jobs=id==='listings'
  panel(meta,jobs?t('Stellenangebote','Job openings'):t('Wohnungsmarkt','Housing listings'),
    jobs?t('Gehen Sie zum Vorstellungsgespräch. Bezahlt werden die ersten fünf Tage jeder Woche.','Walk to an interview. The first five days of each week are paid shifts.'):
    t('Für den Einzug brauchen Sie eine Stelle. Die erste Miete wird anteilig berechnet.','You need a job to sign. Your first month’s rent is prorated.'),
    t('G folgt der Route. Am Ziel E drücken.','G follows the route. Press E when you arrive.'))
  for(const [key,p] of Object.entries(sites))if(!!p.wage===jobs){
   const price=jobs?'CHF '+p.wage+t(' pro Schicht',' per shift'):'CHF '+p.rent+t(' pro Monat',' per month')
   const fee=p.fee?' · CHF '+p.fee+' '+(jobs?t('Ausrüstung','gear'):t('Einzug','move-in')):''
   choice(p.name+' · '+price+fee,()=>routeTo(key))
  }
  back()
 }else if(id==='visit'){
  const place=sites[visiting]
  if(!place||s.city!=='Zürich'||!Year.near(s.pos,visiting))return account()
  if(visiting===l.job){
   shiftMenu()
   if(!l.home)stay()
  }else if(place.wage){
   const cafe=visiting==='cafe'
   panel(t('Vorstellungsgespräch','Interview')+' · '+balance,place.name,
    cafe?t('«Grüezi! Morgens ist hier viel los. Können Sie am Montag die erste Schicht übernehmen?»','“Grüezi! Mornings get busy here. Can you cover the opening shift?”'):t('«Wir liefern mit dem Velo. Sie brauchen ein eigenes Set aus Helm, Schloss und Tasche.»','“We deliver by bike. You’ll need your own helmet, lock and delivery bag.”'),
    l.job?t('Der Vertrag ersetzt Ihre bisherige Stelle.','This replaces your current job.'):t('Fünf bezahlte Schichten pro Woche.','Five paid shifts per week.'))
   $('copy').innerHTML+=moneyLine(t('Lohn pro Schicht','Pay per shift'),place.wage)+moneyLine(t('Ausrüstung','Equipment'),place.fee||0)
   action(t('Stelle annehmen','Accept job'),()=>{if(Year.take(s,visiting,post)){l.target=visiting;s.campus=false;show('visit')}},s.cash<(place.fee||0))
   choice(t('Andere Stellen','Other openings'),()=>show('listings'))
  }else if(l.home===visiting){
   panel(meta,place.name,t('Sie sind zu Hause. Pro Ruhetag fallen CHF 22 für Essen an.','You’re home. Each day off costs CHF 22 for food.'))
   choice(t('Ausruhen · 1 Tag','Rest · 1 day'),()=>advanceLife(1,false))
   choice(t('Zur Arbeit','Route to work'),()=>routeTo(l.job))
   bills()
  }else{
   const reason=!l.job?t('Zuerst eine Stelle finden.','Find a job first.'):l.home?t('Sie haben bereits einen Mietvertrag.','You already have a lease.'):s.cash<place.fee?t('Arbeiten Sie zuerst ein paar Schichten.','Work a few shifts to cover the fee.'):t('Einmalige Einzugskosten. Die Miete wird am Monatsende fällig.','One-time move-in fee. Rent is due at month-end.')
   panel(t('Besichtigung','Viewing')+' · '+balance,place.name,
    t('Das Hostel kostet CHF 55 pro Tag.','Your hostel costs CHF 55 a day.')+moneyLine(t('Einzug','Move-in fee'),place.fee)+moneyLine(t('Monatsmiete','Monthly rent'),place.rent),reason)
   action(t('Mietvertrag unterschreiben','Sign lease')+' · − CHF '+place.fee,()=>{if(Year.take(s,visiting,post)){l.evicted=false;s.campus=false;show('visit')}},!!l.home||!l.job||s.cash<place.fee)
   if(l.job)choice(t('Zur Arbeit','Route to work'),()=>routeTo(l.job))
   else choice(t('Stellenangebote','Job openings'),()=>show('listings'))
  }
  go();back()
 }else if(id==='report'){
  const a=l.receipt
  panel(meta,t('Tagesabschluss','Statement'),'<p>'+a.days+t(' Tage · ',' days · ')+a.shifts+t(' Schichten',' shifts')+'</p>'+moneyLine(t('Lohn','Earnings'),a.wages)+(a.shifts?moneyLine(t('Trinkgeld','Tips'),a.tips||0):'')+moneyLine(t('Essen & Hostel','Food & hostel'),a.food+a.hostel)+moneyLine(t('Offene Rechnungen','Bills due'),total),
   l.evicted?t('Zwei offene Mieten. Sie wohnen wieder im Hostel.','Two unpaid rents. You’re back at the hostel.'):t('Nicht gedeckte Tageskosten erscheinen als Rechnung.','Any uncovered daily costs are added to your bills.'))
  if(total)bills()
  if(l.days===365)choice(t('Jahresbilanz','Year in review'),()=>show('final'))
  else{
   if(!l.home&&l.job)stay()
   if(visiting===l.job&&l.job&&Year.near(s.pos,l.job))choice(t('Weitere Schichten','More shifts'),()=>show('visit'))
  }
  back()
 }else if(id==='bills'){
  const projected=l.days===365?0:375+(l.home?65+Math.round(l.rent+sites[l.home].rent*Year.remaining(l)/(Year.ends.find(d=>d>l.days)-(Year.ends.filter(d=>d<=l.days).at(-1)||0))):0)
  panel(meta,t('Rechnungen','Bills'),moneyLine(t('Jetzt fällig','Due now'),total)+(l.days<365?moneyLine(t('Neue Kosten in ','New charges in ')+Year.remaining(l)+t(' Tagen',' days'),projected):''),
    t('Monatlich CHF 330 Krankenkasse, CHF 45 Telefon, bei Mietvertrag CHF 65 Strom plus Miete. Jede offene Rechnung kostet am nächsten Monatsende einmalig CHF 15 extra. Zwei offene Mieten kosten die Wohnung.','Monthly health insurance CHF 330 and phone CHF 45. Tenants also owe CHF 65 electricity plus rent. Each unpaid bill incurs CHF 15 once at the next month-end. Two unpaid rents cost you your home.'))
  function settle(i){if(Year.pay(s,i,post,names))show(l.days===365&&!Year.due(l)?'final':'bills')}
  if(total)action(t('Alle bezahlen','Pay all')+' · CHF '+total,()=>settle(-1),total>s.cash)
  l.bills.forEach((b,i)=>action(names[b.kind][+s.en]+' · '+t('Tag ','Day ')+b.day+' · CHF '+b.sum+(b.late?' *':''),()=>settle(i),b.sum>s.cash))
  if(l.days===365)choice(t('Jahresbilanz','Year in review'),()=>show('final'))
  if(l.days<365&&s.city==='Zürich'&&l.job&&Year.near(s.pos,l.job))choice(t('Weitere Schichten','More shifts'),()=>{visiting=l.job;show('visit')})
  back()
 }else if(id==='final'){
  const won=l.job&&l.home&&!total
  panel('365 / 365 · Zürich',won?t('Geschafft!','You made it!'):t('Jahresbilanz','Year in review'),statusYear()+passportStamps()+moneyLine(t('Lohn','Wages'),l.wages)+moneyLine(t('Bezahlte Rechnungen','Bills paid'),l.paid)+moneyLine(t('Offene Rechnungen','Outstanding'),total)+moneyLine(t('Kontostand','Balance'),s.cash),
    won?t('Arbeit, Wohnung und alle Rechnungen bezahlt.','Employed, housed and all bills paid.'):t('Ziel: Arbeit, Wohnung und keine offenen Rechnungen.','Your goal was a job, a home and no outstanding bills.'))
  if(total)bills()
  choice(t('Neues Jahr starten','Start over'),()=>show('reset'))
 }
}
function advanceLife(n,work){
 const a=Year.advance(s,n,work,post)
 if(a){s.life.receipt=a;show('report')}
}
