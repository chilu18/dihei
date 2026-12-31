const axes=[
 ['I','E','Ruhig','Reserved','Kontaktfreudig','Outgoing'],
 ['N','S','Intuitiv','Intuitive','Detailorientiert','Observant'],
 ['F','T','Einfühlsam','Empathetic','Analytisch','Analytical'],
 ['J','P','Planend','Organised','Spontan','Flexible']
]
function character(){
 const c=s.character
 const select=(key,label,opts,v)=>'<label for="'+key+'">'+label+'</label><select id="'+key+'">'+opts.map(([id,txt])=>'<option value="'+id+'" '+(id===v?'selected':'')+'>'+txt+'</option>').join('')+'</select>'
 panel(t('Spielfigur · Zürich','Player · Zürich'),t('Wer sind Sie?','Who are you?'),
 '<div class="persona">'+'<label><input type="checkbox" id="stories" '+(c.stories?'checked':'')+'> '+t('Zusätzliche fiktive Szenen über Benachteiligung bei Arbeit und Wohnungssuche','Include fictional encounters about unfair treatment at work and in housing')+'</label>'+
 '<div class="types">'+axes.map(([one,two,a,b,x,y],i)=>'<div>'+select('type'+i,t('Merkmal ','Trait ')+(i+1),[[one,one+' · '+t(a,b)],[two,two+' · '+t(x,y)]],c.type[i])+'</div>').join('')+'</div></div>',
 t('Fiktive Begegnungen können Vorurteile zeigen. Die vier Buchstaben ändern Gesprächsoptionen. Nur lokal gespeichert.','Fictional encounters can include bias. Your four letters change dialogue options. Saved on this device only.'))
 function update(){
  c.stories=$('stories').checked;c.type=axes.map((_,i)=>$('type'+i).value).join('')
  $('options').firstChild.textContent=t('Spielen als ','Play as ')+c.type;save()
 }
 choice('',()=>show(s.accepted?'wallet':'intro'))
 document.querySelectorAll('.persona select,.persona input').forEach(el=>el.onchange=update);update()
}
function socialScene(kind){
 const c=s.character
 const [de,en]=kind==='gender'?['Auf dem Dienstplan fehlt der Name der Person, die Sie eingearbeitet hat.','The person who trained you is missing from the roster.']:['Zwei Personen erhalten von derselben Verwaltung unterschiedliche Listen für die Besichtigung.','Two people get different lists of viewing requirements from the same agency.']
 const lines={I:['Privat nachfragen','Ask in private'],E:['Die Gruppe ansprechen','Address the group'],S:['Die Liste vergleichen','Compare the lists'],N:['Ein neues Verfahren vorschlagen','Suggest a new process'],T:['Nach der Regel fragen','Ask for the policy'],F:['Unterstützung anbieten','Offer support'],J:['Ein Gespräch vereinbaren','Schedule a meeting'],P:['Vor Ort improvisieren','Improvise on the spot']}

 panel(t('Begegnung','Encounter')+' · '+c.type,kind==='gender'?t('Erste Schicht','First shift'):t('Eine andere Regel?','Different rules?'),t(de,en),
 t('Ein Kontakt hilft bei einem Fehler im nächsten Auftrag.','A contact can protect your tip after a mistake.'))
 const respond=(key)=>{
  s.contacts=(s.contacts||0)+1
  const resolution={
   I:['Im Gespräch unter vier Augen erhalten Sie eine direkte Nummer.','In private, a colleague shares a direct number.'],
   E:['Zwei Personen melden sich als Zeugen.','Two people offer to back up your account.'],
   S:['Sie finden die abweichende Zeile. Eine Zeugin bestätigt sie.','You spot the inconsistent line. A witness confirms it.'],
   N:['Eine Mitarbeiterin möchte Ihre Idee testen.','A staff member volunteers to test your proposal.'],
   T:['Die Leitung kann die Regel nicht belegen und verspricht eine Prüfung.','The supervisor can’t produce the policy and agrees to review it.'],
   F:['Sie bekommen Unterstützung von der Gruppe.','The group offers support in return.'],
   J:['Die Leitung vereinbart einen Folgetermin.','The supervisor agrees to a follow-up meeting.'],
   P:['Eine Person aus der Gruppe hilft bei einer spontanen Lösung.','Another person helps you work out an immediate fix.']
  }[key]
  record(resolution[0]+' (+1 Kontakt)',resolution[1]+' (+1 contact)')
  show('response')
 }
 for(const k of c.type)choice(k+' · '+t(...lines[k]),()=>respond(k))
 choice(t('Weitergehen','Move on'),()=>show('visit'))
}
