'use strict';
const {n,tracks,img}=DATA, l=Math.max(0,['de','fr','it','en'].indexOf(new URLSearchParams(location.search).get('l'))),t=a=>a.includes('|')?a.split('|')[l]:a,
 el=id=>document.getElementById(id), node=(tag,host,txt='',cls='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;host.append(e);return e},
 btn=(host,label,fn)=>{const e=node('button',host,label);e.type='button';e.onclick=fn;return e},put=(id,s)=>el(id).textContent=t(s),
 money=x=>'CHF '+Math.round(x).toLocaleString('de-CH'), pad=x=>String(x).padStart(2,'0'),
 area=t('Auswahl|Sélection|Selezione|Explore'), sample=t('Muster|Exemple|Esempio|Demo'),day=t('Datum|Date|Data|Date'),
 time=t('Uhrzeit|Heure|Ora|Time'), back=t('Zum Anfang|Au début|All’inizio|Back to top'), before=t('Vorher|Avant|Prima|Before'),after=t('Nachher|Après|Dopo|After'),
 inquire=t('Anfrage|Demande|Richiesta|Enquiry'),go=()=>parent.document.getElementById('anfrage').click()
document.documentElement.lang=['de-CH','fr','it','en'][l]
document.body.style.setProperty('--tone',DATA.tone)
put('genre',DATA.topic[l]);put('type',DATA.title);put('sub',DATA.txt);put('stitle',DATA.topic[l]);put('hop',area+' ↓');put('top','↑ '+back)
const v=el('clip'),bar=el('progress'),lead=document.querySelector('.sticky'),frame=el('film'),still=el('still'),play=el('play'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let track=-1,desired=0,live=false,current=0,stamp=0,waiting=false,anchor=0
const buttons=tracks.map((s,k)=>btn(el('chapters'),t(s.label),()=>{jump(k/tracks.length);setTrack(k,0)}))
function status(p){
 current=Math.min(1,Math.max(0,p))
 bar.value=1000*current;el('counter').textContent=pad(track+1)+' / '+pad(tracks.length)+' · '+Math.round(current*100)+' %'
 let b=tracks[track],steps=b.stops.length?b.stops:[0,b.count-1],step=steps.filter(x=>x<=current*(b.count-1)+.01).length
 let text=t(b.label)+' · '+pad(step)+' / '+pad(steps.length)
 if(n===35)text+=' · '+pad(Math.floor(current*(b.count-1)/25))+' s'
 if(n===37&&track===0)text=t('Woche|Semaine|Settimana|Week')+' '+step
 el('step').textContent=text;bar.setAttribute('aria-valuetext',text+' · '+Math.round(current*100)+' %')
 lead.classList.toggle('compact',live||current>.035||track>0)
}
function seek(){
 if(live||v.readyState<1||!Number.isFinite(v.duration)||v.seeking)return
 const pos=Math.max(0,Math.min(v.duration-.025,desired*v.duration))
 if(Math.abs(v.currentTime-pos)>.014)v.currentTime=pos
}
function setTrack(i,p=0){
 if(track!==i){
  track=i;const s=tracks[i];still.src='./'+s.cover;still.alt=t(s.label);v.poster='./'+s.cover
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));v.classList.remove('ready');v.src='./'+s.video;v.load()
  v.setAttribute('aria-label',t(s.label));el('nr').textContent=pad(i+1)+' / '+pad(tracks.length)
 }
 desired=p;status(p);seek()
}
function stop(){live=false;v.pause();play.textContent='▶ '+t('Start|Lecture|Avvia|Play');status(current)}
async function start(){
 if(v.ended||current>=.997){v.currentTime=0;desired=0;status(0)}
 play.textContent='Ⅱ '+t('Pause|Pause|Pausa|Pause');live=true;status(current)
 try{await v.play()}catch{stop()}
}
function jump(q){stop();scrollTo({top:Math.ceil(Math.min(1,q)*(frame.offsetHeight-innerHeight)),behavior:'instant'});anchor=scrollY}
play.onclick=()=>live?stop():start()
v.onloadedmetadata=seek;v.onseeked=()=>{v.classList.add('ready');seek()};v.onloadeddata=()=>{v.classList.add('ready');seek()};v.ontimeupdate=()=>{if(live&&v.duration){desired=v.currentTime/v.duration;status(desired)}}
v.onended=()=>{if(track<tracks.length-1){let k=track+1;jump(k/tracks.length);setTrack(k);start()}else{desired=1;stop();status(1)}}
bar.setAttribute('aria-label',t('Filmposition|Position du film|Posizione del film|Film position'))
bar.oninput=()=>{let q=bar.value/1000;let k=track;jump((track+Math.min(.999,q))/tracks.length);setTrack(k,q)}
el('hop').onclick=()=>{stop();el('studio').scrollIntoView()};el('top').onclick=()=>{jump(0);setTrack(0)}
const next=(dir)=>{let i=Math.min(tracks.length-1,Math.max(0,track+dir));jump(i/tracks.length);setTrack(i)}
addEventListener('keydown',e=>{if(e.target.matches('input,select,button,textarea')||scrollY>frame.offsetHeight-innerHeight+10||el('light').open)return
 if([' ','ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();if(e.key===' ')play.click();else if(tracks.length>1)next(e.key==='ArrowRight'?1:-1);else{bar.value=+bar.value+(e.key==='ArrowRight'?50:-50);bar.dispatchEvent(new Event('input'))}}})
function sync(){
 waiting=false
 if(Math.abs(scrollY-anchor)<1)return
 let x=Math.min(1,scrollY/Math.max(1,frame.offsetHeight-innerHeight));anchor=scrollY
 if(live)stop()
 let k=Math.min(tracks.length-1,Math.max(0,Math.floor(x*tracks.length)));setTrack(k,Math.min(1,Math.max(0,x*tracks.length-k)))
}
addEventListener('scroll',()=>{if(!waiting){requestAnimationFrame(sync);waiting=true}},{passive:true})
frame.style.height=(100+Math.min(620,Math.max(160,tracks.length*144)))+'svh';setTrack(0);stop();sync()
function block(title,desc=''){
 const row=node('article',el('scenes'),'','block'),left=node('div',row),right=node('div',row,'','panel')
 node('h3',left,t(title));if(desc)node('p',left,t(desc))
 const choices=node('div',left,'','choices'),pic=node('div',right,'','picture')
 return {left,right,choices,pic,title:t(title)}
}
function imageAt(target,k,alt){const e=node('img',target);e.alt=alt;e.src=typeof k==='string'?k:img[k];e.loading='lazy';return e}
function slider(host,min,max,val,label,fn,step=1){const b=node('input',host);Object.assign(b,{type:'range',min,max,step,value:val});b.setAttribute('aria-label',label);b.oninput=()=>fn(+b.value);b.oninput();return b}
function choices(box,labels,on,cur=0){
 const bs=labels.map((s,k)=>btn(box,s,()=>update(k)))
 function update(i){bs.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));on(i,labels[i])}
 update(cur);return bs
}
function compare(name,a,b,x=before,y=after){
 let box=block(name,t('Verschieben Sie die Trennlinie.|Déplacez le séparateur.|Sposti il divisore.|Drag the divider.'))
 imageAt(box.pic,b,y);let overlay=imageAt(box.pic,a,x),line=node('div',box.pic,'','line')
 const lab=node('div',box.right,'','values');node('span',lab,x);node('span',lab,y)
 const range=slider(box.right,0,100,47,box.title,p=>{overlay.style.clipPath='inset(0 '+(100-p)+'% 0 0)';line.style.left=p+'%'})
 function move(e){let r=box.pic.getBoundingClientRect();range.value=(e.clientX-r.x)*100/r.width;range.oninput()}
 box.pic.style.touchAction='pan-y';box.pic.style.cursor='ew-resize';box.pic.onpointerdown=e=>{box.pic.setPointerCapture(e.pointerId);move(e)};box.pic.onpointermove=e=>{if(box.pic.hasPointerCapture(e.pointerId))move(e)}
 return box
}
function selectPics(title,text,ids,info=''){
 let b=block(title,info);let labels=t(text).split(',');let im=imageAt(b.pic,ids[0],labels[0])
 choices(b.choices,labels,(i,a)=>{im.src=img[ids[i]];im.alt=a})
 return b
}
function inspectTrack(title,labels,k){
 let b=block(title),s=tracks[k],player=node('video',b.pic);Object.assign(player,{muted:true,playsInline:true,preload:'metadata',poster:s.cover,src:s.video})
 let list=t(labels).split(','),mark=0
 function show(){if(player.readyState&&Number.isFinite(player.duration))player.currentTime=Math.max(0,(s.stops[mark]??Math.round((s.count-1)*mark/(list.length-1)))/25)}
 player.onloadedmetadata=show;choices(b.choices,list,i=>{mark=i;show()});return b
}
const skip=t('Keine Buchung oder Zahlung. Ihre Eingaben bleiben auf dieser Seite. Über «Anfrage» öffnen Sie den Kontakt.|Aucune réservation ni paiement. Les données restent sur cette page. Le bouton « Demande » ouvre le contact.|Nessuna prenotazione o pagamento. I dati restano su questa pagina. «Richiesta» apre il contatto.|No booking or payment takes place. Your entries remain on this page. Enquiry opens the contact option.')
put('sample',sample+' · Swisseroo');put('hint',skip);put('calc','Musterrechnung|Exemple de calcul|Esempio di calcolo|Sample estimate');put('ask',inquire+' ↗')
const ctr=el('controls'),fields=el('fields'),output=el('summary');let update=()=>{}
ctr.onsubmit=e=>{e.preventDefault();go()}
function field(title,o,kind='select'){
 const label=node('label',fields,t(title)),a=node(kind==='select'?'select':'input',label)
 if(kind==='select'){(Array.isArray(o)?o:t(o).split(',')).forEach((s,k)=>a.add(new Option(s,''+k)))}
 else{a.type=kind;Object.assign(a,o)}
 a.oninput=a.onchange=()=>update()
 return a
}
function num(s,min,max,value){return field(s,{min,max,value},'number')}
const number=a=>Math.min(+a.max,Math.max(+a.min,+a.value||0)),V=a=>a.selectedIndex
function dates(golf=false){
 const dt=new Date(),arr=[]
 for(let i=0;i<7;i++){const e=new Date(dt);e.setDate(dt.getDate()+i);arr.push(e)}
 const date=field(day,arr.map(d=>d.toLocaleDateString(['de-CH','fr-CH','it-CH','en-GB'][l],{weekday:'short',day:'numeric',month:'short'}))),slot=field(time,golf?['08:10','09:20','11:40','15:15','16:30']:['08:00','10:00','13:30','16:00'])
 return ()=>({weekday:arr[V(date)].getDay(),late:V(slot)>2,value:date.selectedOptions[0].text+' · '+slot.selectedOptions[0].text})
}
const amount=t('Musterpreis|Prix indicatif|Prezzo di esempio|Sample price'),vehicle=t('Fahrzeug|Véhicule|Veicolo|Vehicle'),car=t('Limousine,Kombi,Geländewagen|Berline,Break,4×4|Berlina,Familiare,Fuoristrada|Saloon,Estate,SUV'),pack=t('Paket|Formule|Pacchetto|Package')
const price=(x,s='')=>output.textContent=(s?s+' · ':'')+money(x)
if(n===28){
 inspectTrack('Zaunarten|Types de clôture|Tipi di recinzione|Fence styles','Sichtschutz,Holz,Drahtgitter,Querlatten,Draht|Brise-vue,Bois,Grillage,Lisses,Fil|Schermo,Legno,Rete,Traverse,Filo|Privacy,Timber,Mesh,Rails,Wire',1)
 compare('Montage|Pose|Posa|Installation',0,1);compare('Reparatur|Réparation|Riparazione|Repair',2,3)
 const length=num('Länge in m|Longueur en m|Lunghezza in m|Length in m',1,500,38),gates=num('Tore|Portails|Cancelli|Gates',0,10,1),rate=num('CHF pro m|CHF par m|CHF al m|CHF per m',1,900,125),gate=num('CHF pro Tor|CHF par portail|CHF per cancello|CHF per gate',0,9500,420)
 update=()=>price(number(length)*number(rate)+number(gates)*number(gate),amount)
}
update()
