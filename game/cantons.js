// Fictional day trips. Both amounts are net of transport.
const trips=[
['Luzern','Kapellbrücke','Postkarten am Quai verkaufen','Sell postcards on the quay',36,'Eine Rundfahrt buchen','Book a lake cruise',24],
['Uri','Andermatt','Skier für Gäste wachsen','Wax skis for guests',58,'Schneeschuhe mieten','Rent snowshoes',22],
['Schwyz','Einsiedeln','Den Bücherstand betreuen','Staff the bookstall',42,'Einen Druck kaufen','Buy a print',16],
['Obwalden','Engelberg','In der Berghütte aushelfen','Cover a mountain hut shift',66,'Auf der Terrasse essen','Eat on the terrace',29],
['Nidwalden','Stans','Einen Wanderweg fotografieren','Photograph a trail for a guidebook',44,'Mit der Bergbahn fahren','Ride the mountain railway',26],
['Glarus','Elm','Äpfel für den Hofladen sortieren','Sort apples at the farm shop',34,'Einen Picknickkorb kaufen','Buy a picnic hamper',19],
['Zug','Zugersee','Boote am Steg reinigen','Clean boats at the jetty',51,'Ein Pedalo mieten','Rent a pedalo',25],
['Fribourg','Gruyères','Käse am Markt verpacken','Wrap cheese at the market',47,'Fondue teilen','Split a fondue',30],
['Solothurn','Altstadt','Eine Stadtführung übersetzen','Interpret a city tour',60,'Eine Führung buchen','Join a guided tour',18],
['Basel-Stadt','Kleinbasel','Eine Ausstellung aufbauen','Hang an exhibition',80,'Eine Vernissage besuchen','Attend a gallery opening',17],
['Basel-Landschaft','Augusta Raurica','Fundstücke katalogisieren','Catalogue finds',63,'Einen Mosaikkurs besuchen','Take a mosaic workshop',32],
['Schaffhausen','Rheinfall','Besucherporträts machen','Shoot visitor portraits',48,'Ein Bootsticket kaufen','Buy a boat ticket',20],
['Appenzell Ausserrhoden','Herisau','Kostüme ausbessern','Mend theatre costumes',55,'Eine Vorstellung besuchen','See the show',28],
['Appenzell Innerrhoden','Appenzell','Am Käsestand aushelfen','Work the cheese stall',41,'Ein Stück Käse kaufen','Buy a wedge of cheese',12],
['St. Gallen','Stiftsbezirk','Ein Manuskript digitalisieren','Digitise a manuscript',74,'Eine Reproduktion kaufen','Buy a reproduction',23],
['Graubünden','Chur','Velos für Gäste reparieren','Repair bikes for guests',68,'Ein E-Bike mieten','Rent an e-bike',39],
['Aargau','Baden','Handtücher im Thermalbad falten','Fold towels at the baths',39,'Ins Thermalbad gehen','Visit the thermal baths',33],
['Thurgau','Arbon','Bei der Apfelernte helfen','Pick apples',52,'Most und Kuchen bestellen','Order apple juice and cake',11],
['Ticino','Locarno','Beim Filmfestival arbeiten','Work a film festival shift',85,'Einen Film auf der Piazza sehen','Watch a film in the piazza',27],
['Vaud','Lavaux','Trauben lesen','Harvest grapes',73,'Ein Picknick im Weinberg buchen','Book a vineyard picnic',35],
['Valais','Zermatt','Gepäck zum Hotel bringen','Deliver hotel luggage',59,'Eine Bergfahrt buchen','Book a mountain excursion',49],
['Neuchâtel','La Chaux-de-Fonds','Uhren für den Katalog fotografieren','Photograph watches for a catalogue',82,'Ein Uhrmuseum besuchen','Visit a watch museum',15],
['Genève','Lac Léman','An einer Konferenz dolmetschen','Interpret at a conference',95,'Am See brunchen','Have brunch by the lake',41],
['Jura','Saignelégier','Pferde im Stall versorgen','Feed the horses',49,'Einen Ausritt buchen','Book a trail ride',37]
]

// A number means pack an exact load. A string gives the order of the
// tiles (zero based). The player can undo any tile before committing.
const excursions={
 Luzern:[12,'Am Quai fehlen zwölf Postkarten. Wählen Sie ganze Bündel.','The quay kiosk needs twelve postcards. Pick whole bundles.',[8,3,6,4]],
 Uri:['2031','Ordnen Sie die Ski vom kürzesten zum längsten Paar.','Rack the skis from shortest to longest.', ['155 cm','180 cm','140 cm','168 cm']],
 Schwyz:['1302','Die Buchhandlung sucht die Bände I bis IV der Reihe nach.','The bookstall needs volumes I through IV in order.', ['III','I','IV','II']],
 Obwalden:[17,'17 Gäste warten auf Suppe. Füllen Sie genau die nötigen Töpfe.','Seventeen hikers want soup. Choose pots for exactly that many portions.',[9,5,6,2]],
 Nidwalden:['3102','Legen Sie die Wegbilder für den Aufstieg von unten nach oben aus.','Lay out the trail photos in uphill order.', ['940 m','760 m','1210 m','480 m']],
 Glarus:[23,'Der Hofladen braucht genau 23 kg Äpfel. Wählen Sie Kisten.','The farm shop needs exactly 23 kg of apples. Pick crates.',[7,12,4,9]],
 Zug:['1203','Am Steg fährt das blaue Boot zuerst, dann das rote. Grün fährt nach Gelb.','Blue leaves the jetty first, then red. Green leaves after yellow.', ['Gelb|Yellow','Blau|Blue','Rot|Red','Grün|Green']],
 Fribourg:[750,'Stellen Sie 750 g Käse für den Fonduetopf zusammen.','Pick wedges for a 750 g fondue blend.',[450,125,250,175]],
 Solothurn:['2301','Der Rundgang endet am Tor. Der Brunnen kommt direkt nach der Uhr, der Markt nach dem Brunnen.','Finish at the gate. The fountain comes right after the clock, the market after the fountain.', ['Markt|Market','Tor|Gate','Uhr|Clock','Brunnen|Fountain']],
 'Basel-Stadt':['3021','Hängen Sie die Bilder von links nach rechts. Mond ganz links, See ganz rechts, Rot vor Blau.','Hang the show left to right. Moon on the far left, lake on the far right, red before blue.', ['Rot|Red','See|Lake','Blau|Blue','Mond|Moon']],
 'Basel-Landschaft':['0213','Ergänzen Sie das Mosaik. Erst Kreis, dann Dreieck, dann Quadrat, zuletzt Raute.','Restore the mosaic border. Circle, triangle, square, then diamond.', ['●','■','▲','◆']],
 Schaffhausen:[14,'Im nächsten Boot sind 14 Plätze frei. Halten Sie die Gruppen zusammen und füllen Sie das Boot.','Fourteen seats left on the next boat. Fill it without splitting groups.',[5,8,3,6]],
 'Appenzell Ausserrhoden':['2013','Garderobe für den Auftritt. Hemd vor Weste, dann Mantel, Hut zuletzt.','Dress for opening night. Shirt before waistcoat, then coat, hat last.', ['Weste|Waistcoat','Mantel|Coat','Hemd|Shirt','Hut|Hat']],
 'Appenzell Innerrhoden':['1320','Die Käseprobe beginnt mit dem jüngsten Laib. Sortieren Sie nach Reifetagen.','Start the cheese tasting with the youngest wheel. Sort by days aged.', ['180','45','120','90']],
 'St. Gallen':['3120','Scannen Sie die Seiten von IX bis XII der Reihe nach.','Scan the manuscript leaves from IX through XII in order.', ['XII','X','XI','IX']],
 Graubünden:['2103','Die Kette muss vor der Probefahrt sitzen. Zuerst Reifen, dann Bremsen, zuletzt fahren.','Fit the chain before the test ride. Tyres first, brakes second, ride last.', ['Kette|Chain','Bremsen|Brakes','Reifen|Tyres','Probefahrt|Ride']],
 Aargau:[32,'Für die nächste Badegruppe fehlen 32 Handtücher. Wählen Sie Stapel.','The next bathers need 32 towels. Select whole stacks.',[15,8,12,5]],
 Thurgau:[18,'Füllen Sie 18 Liter Most in ganze Kanister ab.','Bottle 18 litres of apple juice in full containers.',[10,7,5,6]],
 Ticino:['1032','Ordnen Sie das Abendprogramm. Trailer zuerst, Kurzfilm vor Pause, Hauptfilm zuletzt.','Plan the piazza screening. Trailer first, short before interval, feature last.', ['Kurzfilm|Short','Trailer','Hauptfilm|Feature','Pause|Interval']],
 Vaud:[36,'Die Presse fasst 36 kg Trauben. Wählen Sie passende Körbe.','Load the press with exactly 36 kg of grapes. Choose baskets.',[13,9,20,14]],
 Valais:['2310','Liefern Sie die Koffer vom Bahnhof bergauf. Beginnen Sie im Erdgeschoss und steigen Sie Stock für Stock höher.','Deliver the station luggage. Start on the ground floor and work upwards.', ['3','2','0','1']],
 Neuchâtel:['3201','Stellen Sie die Uhren für das Katalogbild von früh bis spät auf.','Line up the watches for the catalogue from earliest to latest.', ['14:05','17:10','09:50','09:15']],
 Genève:['0312','Planen Sie die Kabinen. FR eröffnet, IT schliesst ab. DE kommt direkt vor EN.','Schedule the interpreters. FR opens, IT closes. DE comes immediately before EN.', ['FR','EN','IT','DE']],
 Jura:[21,'Für die Ställe fehlen 21 kg Heu. Wählen Sie ganze Ballen.','The stables need 21 kg of hay. Pick whole bales.',[11,6,8,7]]
}

let outing
function startOuting(row,leisure){
 const [name]=row
 outing={row,leisure,picks:[],practice:s.events.includes('trip-'+name)}
 show('excursion')
}
function excursion(){
 const {row,leisure,picks,practice}=outing
 const [name,place,de,en,pay,bde,ben,cost]=row
 const [goal,prompt,translation,tiles]=excursions[name]
 const amount=leisure?-cost:pay,labels=leisure?[bde,ben]:[de,en]
 const packing=typeof goal==='number'
 const price=practice?t('Übung · kostenlos','Practice · free'):outcome(amount)+' · '+t('Tageskosten','Living costs')+' − CHF '+(s.life.home?22:77)
 panel(name+' · '+price,place,'<b>'+t(...labels)+'</b><p>'+t(prompt,translation)+'</p><div id="tiles"></div><div id="answer" aria-live="polite"></div>')
 function refresh(){
  const sum=picks.reduce((n,i)=>n+(packing?tiles[i]:1),0)
  const solved=packing?sum===goal:picks.join('')===goal
  $('answer').textContent=solved?t('✓ Geschafft','✓ Solved'):packing?sum+' / '+goal+(sum>goal?t(' · Zu viel',' · Too much'):''):sum===tiles.length?t('Andere Reihenfolge versuchen','Try another order'):sum+' / '+tiles.length
  finish.disabled=!solved
  Array.from($('tiles').children).forEach((button,i)=>{
   const rank=picks.indexOf(i)
   const [de,en=de]=String(tiles[i]).split('|')
   button.setAttribute('aria-pressed',rank>=0)
   button.textContent=(rank<0?'':(rank+1)+' · ')+t(de,en)
  })
 }
 tiles.forEach((_,i)=>{
  const button=document.createElement('button')
  button.onclick=()=>{
   const index=picks.indexOf(i)
   if(index<0)picks.push(i)
   else picks.splice(index,1)
   refresh()
  }
  $('tiles').append(button)
 })
 choice(practice?t('Zur Karte','Back to map'):t('Ausflug abschliessen','Finish trip')+' · '+outcome(amount),()=>{
  if(page!=='excursion'||finish.disabled)return
  if(practice)return show('tour')
  const id='trip-'+name
  if(s.events.includes(id)||s.cash+amount<0||s.life.days>=365||!s.events.includes('aare'))return
  s.events.push(id)
  post(place+' · '+labels[0],place+' · '+labels[1],amount)
  Year.advance(s,1,false,post)
  record(place+' · '+labels[0]+' · '+outcome(amount),place+' · '+labels[1]+' · '+outcome(amount))
  show('done')
 })
 const finish=$('options').lastChild
 choice(t('Auswahl löschen','Clear tiles'),()=>{picks.length=0;refresh()})
 choice(t('Abbrechen','Cancel'),()=>show('tour'))
 refresh()
}

// Read historic completion flags directly so old saves get their stamps too.
function stamped(name){
 return s.events.includes(name==='Zürich'?'eth':name==='Bern'?'aare':'trip-'+name)
}
function nextTrip(){
 return trips.find(([name])=>!stamped(name))?.[0]||(!stamped('Zürich')?'Zürich':s.city)
}
function stampCount(){return Object.keys(geography).filter(stamped).length}
function passportStamps(){
 const count=stampCount()
 return '<details><summary>'+t('Kantonsstempel','Canton stamps')+' · '+count+' / 26</summary><div class="stamps">'+
 Object.keys(geography).map(name=>'<span class="'+(stamped(name)?'stamped':'')+'">'+(stamped(name)?'✓ ':'')+name+'</span>').join('')+'</div></details>'
}
