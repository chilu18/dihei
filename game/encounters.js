// Conversations use a separate key so they never intercept a visit or a ticket.
let neighbour
function conversation(){
 const bern=s.city==='Bern',stop=nextStop()
 const tips={
  Noé:['Auf der Brücke ist es abends am schönsten. Mit N wechseln Sie das Licht.','I like the bridge at dusk. Press N to change the light.'],
  Mia:['Drücken Sie M und schauen Sie sich um.','Press M to look around.'],
  Luca:['Für meine ersten Schichten war das Café ideal. Dort brauchte ich keine Ausrüstung.','I started at Café Nübli. I didn’t need to buy any equipment.'],
  Sara:['Das Hostel kostet mich jede Nacht 55 Franken. Für die WG brauche ich zuerst eine Stelle.','The hostel costs me CHF 55 a night. I need a job before I can take the shared room.'],
  Emil:['Ich plane die Miete vor Monatsende ein. Mit P sehe ich meine Rechnungen.','I budget for rent before month end. P opens my account and bills.'],
  Léa:['Mein Fotokurs an der ETH hat sich gelohnt. Für das Bild an der Aare bekam ich 50 Franken mehr.','My ETH photo class paid off. I earned CHF 50 extra for the Aare photo.']
 }
 panel(s.city,neighbour,'<blockquote>«'+t(...tips[neighbour])+'»</blockquote>',
  bern&&stop?t('Nächster Halt','Next stop')+' · '+stop[3]+' · G → E':t('Mit G der Route folgen.','Press G to follow your route.'))
 if(!bern){
  if(!s.events.includes('eth'))choice(t('Weg zur ETH anzeigen','Set route to ETH Zürich'),()=>{s.life.target=null;s.campus=true;walk()})
  choice(t('Weg zum HB anzeigen','Set route to Zürich HB'),()=>routeTo(null))
 }
 if(s.events.includes('aare'))choice(t('Tagesausflüge','Day trips'),()=>{selected=nextTrip();show('tour')})
 choice(t('Weitergehen','Keep walking'),walk)
}
