// The calendar counts completed days. All amounts are fictional whole francs.
globalThis.Year=(()=>{
 const places={
  cafe:{xy:[-143,-24],name:'Café Nübli',wage:142},
  rider:{xy:[31,91],name:'Kurblino AG',wage:172,fee:240},
  room:{xy:[-109,-168],name:'WG Altstadt',rent:940,fee:350},
  flat:{xy:[-19,-273],name:'Studio',rent:1640,fee:950}
 }
 const ends=[31,59,90,120,151,181,212,243,273,304,334,365]
 const start=()=>({days:0,target:'cafe',job:null,home:null,worked:0,wages:0,paid:0,bills:[],rent:0,counts:{},missed:0})
 const date=(l,en)=>new Date(Date.UTC(2025,0,Math.min(365,l.days+1))).toLocaleDateString(en?'en-GB':'de-CH',{month:'short',day:'numeric',timeZone:'UTC'})
 const due=l=>l.bills.reduce((n,b)=>n+b.sum,0)
 const remaining=l=>(ends.find(d=>d>l.days)||365)-l.days
 const near=(pos,id)=>places[id]&&pos&&Math.hypot(pos[0]-places[id].xy[0],pos[1]-places[id].xy[1])<7
 function forecast(l,n,work){
  const days=Math.min(n,remaining(l))
  let shifts=0
  for(let i=0;i<days;i++)if(work&&l.job&&(l.days+i)%7<5)shifts++
  const wages=shifts*(places[l.job]?.wage||0),food=days*22,hostel=l.home?0:days*55
  return {days,shifts,wages,food,hostel,net:wages-food-hostel}
 }
 function take(s,id,post){
  const l=s.life,p=places[id]
  if(!near(s.pos,id)||s.city!=='Zürich'||l.days>=365||s.cash<(p.fee||0))return false
  if(p.wage){
   if(l.job===id)return false
   l.job=id
   if(p.fee)post('Veloausrüstung','Courier equipment',-p.fee)
  }else{
   if(l.home||!l.job)return false
   post('Einzug · '+p.name,'Move-in · '+p.name,-p.fee)
   l.home=id;l.target=l.job
  }
  return true
 }
 function advance(s,n,work,post){
  const l=s.life
  if(work){
   const q=s.shift
   if(n!==1||s.city!=='Zürich'||l.days%7>=5||!q||q.job!==l.job||q.day!==l.days||q.index!==q.tasks.length)return
   if(q.job==='rider'?q.index!==2||!near(s.pos,q.tasks[1].id):q.index!==3||!near(s.pos,'cafe'))return
  }
  const a=forecast(l,n,work)
  if(!a.days)return
  const bill=(kind,sum)=>l.bills.push({kind,sum,day:l.days})
  const spend=(de,en,value,kind)=>{
   let paid=Math.min(value,s.cash)
   if(paid)post(de,en,-paid)
   if(paid<value)bill(kind,value-paid)
  }
  l.days+=a.days;l.worked+=a.shifts;l.wages+=a.wages
  if(a.wages)post('Lohn · '+places[l.job].name,'Pay · '+places[l.job].name,a.wages)
  spend('Essen','Food',a.food,'food')
  spend('Hostel','Hostel',a.hostel,'hostel')
  const month=ends.findIndex(d=>d>=l.days)
  if(l.home)l.rent+=places[l.home].rent*a.days/(ends[month]-(ends[month-1]||0))
  if(ends.includes(l.days)){
   for(const b of l.bills)if(!b.late&&b.day<l.days){b.late=true;b.sum+=15;l.missed++}
   if(l.rent)bill('rent',Math.round(l.rent))
   l.rent=0
   bill('health',330);bill('phone',45)
   if(l.home)bill('power',65)
   if(l.bills.filter(b=>b.kind==='rent').length>=2){
    l.evicted=true;l.home=null
   }
  }
  return a
 }
 function pay(s,index,post,names){
  const l=s.life,items=index===-1?l.bills.slice():[l.bills[index]]
  if(!items.length||!items[0]||items.reduce((n,b)=>n+b.sum,0)>s.cash)return false
  for(const b of items){
   const [de,en]=names[b.kind]
   post(de+' · '+b.day,en+' · '+b.day,-b.sum);l.paid+=b.sum
   l.bills.splice(l.bills.indexOf(b),1)
  }
  return true
 }
 return {places,start,ends,date,due,remaining,near,forecast,take,advance,pay}
})()
