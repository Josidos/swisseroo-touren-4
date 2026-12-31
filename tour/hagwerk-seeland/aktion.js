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
// Quelle und Position des Films. Die Zahl nach ~ ist der Wert der Zeitspur.
if('scrollRestoration'in history)history.scrollRestoration='manual';
const projekt='hagwerk-seeland',kennwort='swisseroo:'+projekt+':beispiel';
const rahmen=[location.origin,'https://swisseroo.ch','https://www.swisseroo.ch'];
const von=document.referrer?new URL(document.referrer).origin:'';
let empfaenger=rahmen.includes(von)?von:location.origin;
let eigeneWahl=false,folge=0,bereit=false,sperre=false,ort='',zaun=0,abgleich=0,schreibzeit=0;
const filmort=()=>`#film-${track+1}`+(+bar.value?'~'+bar.value:'');
const bekannt=h=>typeof h==='string'&&/^#(?:film-[1-3](?:~(?:[1-9]\d{0,2}|1000))?|(?:zaun|rechnung)-[1-5]|vergleich-[12]~(?:\d|[1-9]\d|100))$/.test(h);
const melden=(h,wahl=false)=>{
 if(!bereit||sperre||h===ort||!(bekannt(h)||h===''))return;
 ort=h;eigeneWahl=true;
 if(parent!==window)parent.postMessage({projekt,ort,folge,wahl},empfaenger);
};
const meldenFilm=()=>{
 if(!bereit||sperre||!innerHeight||!frame.offsetHeight||scrollY>frame.offsetHeight-innerHeight+2)return;
 if(live&&current<.997&&performance.now()-schreibzeit<110)return;
 schreibzeit=performance.now();
 melden(filmort());
};
const scrollRuhe=()=>sperre||performance.now()<abgleich;
function leitung(){
 const netz=navigator.connection;
 if(netz?.saveData||netz?.downlink<4||['slow-2g','2g','3g'].includes(netz?.effectiveType))return true;
 const probe=performance.getEntriesByType('resource').filter(x=>x.transferSize>12000&&x.duration>10);
 return probe.length>0&&probe.every(x=>x.transferSize/x.duration<340);
}
const kleinFilm=leitung()||matchMedia('(max-width:930px)').matches;
const filmdatei=i=>kleinFilm?'klein/kurz'+i+'.mp4':'./'+tracks[i].video;
const poster=tracks.map(s=>s.cover);
tracks.forEach((s,i)=>s.cover='klein/start'+i+'.webp');
function filmziel(k,p=0,wahl=true){
 sperre=true;
 jump((k+Math.min(.999,p))/tracks.length);
 setTrack(k,p);
 abgleich=performance.now()+170;
 sperre=false;
 melden(filmort(),wahl);
}
function vorOrt(e,h,wahl=true){
 sperre=true;stop();
 e.scrollIntoView({behavior:'instant',block:'start'});
 anchor=scrollY;abgleich=performance.now()+150;
 sperre=false;melden(h,wahl);
}
function zuWahl(){
 vorOrt(el('studio'),'#zaun-'+(zaun+1));
 el('studio').querySelector('.choices button[aria-pressed=true]').focus({preventScroll:true});
}
let v=el('clip');const bar=el('progress'),lead=document.querySelector('.sticky'),frame=el('film'),still=el('still'),play=el('play'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let track=-1,desired=0,live=false,current=0,stamp=0,waiting=false,anchor=0

  // Nur das unmittelbar folgende Kapitel vorladen. Bei Medien-Backends
  // ohne Zeitbereiche erst nach stabiler Wiedergabe und HAVE_ENOUGH_DATA.
  let vorrat=null;
  function vorbereiten(){
   if(!live||navigator.connection?.saveData||track>=tracks.length-1||v.error||
    !Number.isFinite(v.duration)||v.seeking)return;
   if(v.buffered.length){
    if(v.buffered.end(v.buffered.length-1)<v.duration-.08)return;
   }else if(!swBuffer||v.readyState!==4||v.currentTime<1.5||v.paused)return;
   const url=fuehrung.datei(track+1);
   if(vorrat?.url===url)return;
   leeren(vorrat?.film);
   const film=document.createElement('video');
   film.playsInline=true;film.muted=true;film.defaultMuted=true;film.preload='auto';
   vorrat={url,film};film.src=url;film.load();
  }
  function leeren(film){
   if(!film)return;
   film.pause();film.removeAttribute('src');film.load();
  }
  const signale=['playing','progress','timeupdate'];
  for(const typ of signale)v.addEventListener(typ,vorbereiten);
  function wechseln(neu){
   const alt=v;
   for(const typ of signale){
    alt.removeEventListener(typ,vorbereiten);neu.addEventListener(typ,vorbereiten);
   }
   for(const typ of ['oncanplay','onloadedmetadata','onseeked','onloadeddata','ontimeupdate','onended']){
    neu[typ]=alt[typ];alt[typ]=null;
   }
   neu.id=alt.id;neu.className=alt.className;neu.classList.add('ready');
   neu.tabIndex=-1;neu.setAttribute('disablepictureinpicture','');
   neu.poster=alt.poster;angefordert=-1;
   v=neu;fuehrung.spieler(neu);alt.replaceWith(neu);
   if(swBuffer&&alt.paused)setTimeout(()=>leeren(alt),250);
   else leeren(alt);
  }
  let angefordert=-1,versuche=0,suchlauf=0;
  function bildzeit(zeit){
   if(zeit!==angefordert){clearTimeout(suchlauf);suchlauf=0;angefordert=zeit;versuche=0}
   const setzen=()=>{
    suchlauf=0;
    if(live||v.seeking||zeit!==angefordert||v.readyState<1||versuche>=2)return;
    if(Math.floor(v.currentTime*25+1e-6)===Math.floor(zeit*25+1e-6)&&Math.abs(v.currentTime-zeit)<=(versuche ? .085 : .014))return;
    versuche++;v.currentTime=zeit;
   };
   if(!suchlauf){if(swBuffer)suchlauf=setTimeout(setzen,60);else setzen()}
  }
  
const fuehrung={datei:filmdatei,spieler};
const buttons=tracks.map((s,k)=>btn(el('chapters'),t(s.label),()=>filmziel(k)))
function status(p){
 current=Math.min(1,Math.max(0,p))
 bar.value=1000*current;el('counter').textContent=pad(track+1)+' / '+pad(tracks.length)+' · '+Math.round(current*100)+' %'
 let b=tracks[track],steps=b.stops.length?b.stops:[0,b.count-1],step=steps.filter(x=>x<=Math.min(b.count-1,Math.floor(current*b.count+1e-6))).length
 let text=t(b.label)+' · '+pad(step)+' / '+pad(steps.length)
 if(n===35)text+=' · '+pad(Math.floor(current*(b.count-1)/25))+' s'
 if(n===37&&track===0)text=t('Woche|Semaine|Settimana|Week')+' '+step
 el('step').textContent=text;bar.setAttribute('aria-valuetext',text+' · '+Math.round(current*100)+' %')
 lead.classList.toggle('compact',live||current>.035||track>0);meldenFilm()
}
function seek(){
 if(live||v.readyState<1||!Number.isFinite(v.duration)||v.seeking)return
 const pos=Math.max(0,Math.min(v.duration-.025,desired*v.duration))
 bildzeit(swBuffer?Math.min(pos,(Math.floor(pos*25+1e-6)+.25)/25):pos)
}
function setTrack(i,p=0){
 if(track!==i){
  track=i;const s=tracks[i];still.src='./'+s.cover;still.alt=t(s.label);v.poster='./'+s.cover
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));v.classList.remove('ready');if(i!==0)el('view').removeAttribute('data-start');swSource(v,filmdatei(i))
  v.setAttribute('aria-label',t(s.label));el('nr').textContent=pad(i+1)+' / '+pad(tracks.length)
 }
 desired=p;status(p);seek()
}
let swLocal='',swRequest=null;
const swBuffer=(navigator.vendor.startsWith('Apple')||(/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent)))&&location.protocol!=='file:';
function swSource(m,url,puffern=false){
 const playButton=document.getElementById('play');
 if(swRequest)swRequest.abort();
 if(swLocal){URL.revokeObjectURL(swLocal);swLocal=''}
 
 const folgefilm=vorrat;
 vorrat=null;playButton.removeAttribute('aria-busy');
 if(folgefilm){
  if(!puffern&&folgefilm.url===url&&folgefilm.film.readyState>=3&&!folgefilm.film.error){
   wechseln(folgefilm.film);return;
  }
  leeren(folgefilm.film);
 }
 if(!puffern||!swBuffer){m.swReady=null;m.src=url;m.load();return}
 const localAbort=new AbortController();swRequest=localAbort;
 m.removeAttribute('src');m.load();
 playButton.setAttribute('aria-busy','true');
 m.swReady=fetch(url,{signal:localAbort.signal}).then(res=>{
  if(!res.ok)throw Error('HTTP '+res.status);
  return res.blob()
 }).then(file=>{
  if(localAbort.signal.aborted)return;
  swLocal=URL.createObjectURL(file.type==='video/mp4'?file:new Blob([file],{type:'video/mp4'}));
  m.src=swLocal;m.load()
 }).catch(()=>{if(!localAbort.signal.aborted){stop();erneut.hidden=false}})
 .finally(()=>{if(swRequest===localAbort)playButton.removeAttribute('aria-busy')})
}
let swEpoch=0,swQuiet=0,swResume=false;{
 const movie=v;
 movie.muted=true;movie.defaultMuted=true;movie.playsInline=true;
 const coast=()=>{swQuiet=performance.now()+410};
 addEventListener('resize',coast,{passive:true});
 const wake=()=>{swQuiet=0};
 for(const name of ['wheel','touchmove','keydown','pointerdown'])addEventListener(name,wake,{passive:true});
 document.addEventListener('visibilitychange',()=>{const movie=v;
  if(document.hidden){swResume=live&&!movie.ended;if(swResume)movie.pause()}
  else if(swResume&&live&&!movie.ended){swResume=false;const t=swEpoch;movie.play().catch(()=>{if(t===swEpoch)stop()})}
 });
 document.addEventListener('pause',event=>{
  const movie=event.target;
  if(movie!==v||document.hidden||movie.ended||!movie.paused||!swActive())return;
  const epoch=swEpoch;
  setTimeout(()=>{if(movie!==v||epoch!==swEpoch||document.hidden||movie.ended||!movie.paused||!swActive())return;movie.play().catch(()=>{if(epoch===swEpoch)stop()})},230);
 },true);
 function swActive(){return live}
}
function stop(){swEpoch++;swResume=false;const lief=live;
 live=false;v.pause();
 if(lief&&!v.ended&&!v.seeking&&v.readyState>=1&&Number.isFinite(v.duration)&&v.duration>0)
  desired=current=Math.max(0,Math.min(1,v.currentTime/v.duration));
 clearTimeout(suchlauf);suchlauf=0;angefordert=-1;
 play.textContent='▶︎ '+t('Start|Lecture|Avvia|Play');status(current)}
async function start(){
 if(current>=.997){v.currentTime=0;desired=0;status(0)}
 play.textContent='Ⅱ '+t('Pause|Pause|Pausa|Pause');live=true;status(current)
 const ticket=++swEpoch;
if(v.swReady)await v.swReady;
if(ticket!==swEpoch||!live)return;

swQuiet=performance.now()+180;
if(swBuffer&&v.readyState>=1&&Number.isFinite(v.duration))v.currentTime=desired*v.duration;
 try{await v.play()}catch(err){if(live&&ticket===swEpoch){if(err.name==="AbortError"&&document.visibilityState==="visible"){try{await v.play();return}catch{}}
if(ticket===swEpoch)stop()}}
}
function jump(q){stop();scrollTo({top:Math.ceil(Math.min(1,q)*(frame.offsetHeight-innerHeight)),behavior:'instant'});anchor=scrollY}
play.onclick=()=>{if(live)stop();else start();meldenFilm()}
v.oncanplay=seek;v.onloadedmetadata=()=>{angefordert=-1;seek()};v.onseeked=()=>{v.classList.add('ready');seek()};v.onloadeddata=()=>{v.classList.add('ready');seek()};v.ontimeupdate=()=>{if(live&&v.duration){desired=v.currentTime/v.duration;status(desired)}}
v.onended=()=>{if(!live)return;if(track<tracks.length-1){let k=track+1;jump(k/tracks.length);setTrack(k);start()}else{desired=1;stop();status(1)}}
bar.setAttribute('aria-label',t('Filmposition|Position du film|Posizione del film|Film position'))
bar.oninput=()=>{let q=bar.value/1000;let k=track;filmziel(k,q,false)}
el('hop').onclick=()=>zuWahl();el('top').onclick=()=>filmziel(0)
const next=(dir)=>{let i=Math.min(tracks.length-1,Math.max(0,track+dir));filmziel(i)}
addEventListener('keydown',e=>{if(e.target.matches('input,select,button,textarea')||scrollY>frame.offsetHeight-innerHeight+10||el('light').open)return
 if([' ','ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();if(e.key===' ')play.click();else if(tracks.length>1)next(e.key==='ArrowRight'?1:-1);else{bar.value=+bar.value+(e.key==='ArrowRight'?50:-50);bar.dispatchEvent(new Event('input'))}}})
function sync(){
 waiting=false
 if(scrollY>frame.offsetHeight-innerHeight+2){anchor=scrollY;if(live)stop();return}
 if(scrollRuhe())return;
 if((live&&(performance.now()<swQuiet||Math.abs(scrollY-anchor)<4))||Math.abs(scrollY-anchor)<1)return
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
const zaunTexte=[
 'Die weissen, geschlossenen Felder lassen keinen Durchblick zum Haus.|Les panneaux blancs pleins masquent la vue sur la maison.|I pannelli bianchi pieni nascondono la casa alla vista.|Solid white panels screen the house from view.',
 'Die senkrechten Holzbretter stehen dicht an dicht. Die Maserung bleibt sichtbar.|Les lames de bois verticales sont jointives. Le veinage reste visible.|Le tavole verticali sono accostate e lasciano vedere le venature del legno.|Closely spaced upright boards show the grain of the wood.',
 'Durch die Maschen zwischen den Metallpfosten bleibt der Garten sichtbar.|Le jardin reste visible à travers les mailles entre les poteaux métalliques.|Attraverso la rete fra i pali metallici si vede il giardino.|The garden is visible through the mesh between the metal posts.',
 'Drei dunkle Querlatten verbinden die Pfosten. Dazwischen bleibt die Sicht frei.|Trois traverses foncées relient les poteaux sans fermer la vue.|Tre traverse scure uniscono i pali e lasciano libera la vista.|Three dark rails link the posts with open gaps between them.',
 'Schmale Drähte verlaufen zwischen hellen Holzpfosten. Die Wiese bleibt im Blick.|Des fils fins relient les poteaux en bois clair et laissent voir le pré.|Fili sottili collegano i pali di legno chiaro e lasciano vedere il prato.|Fine wire runs between light timber posts, leaving the lawn in view.'
].map(t);
let waehleZaun,anzeige,wahlListe;
// Nur die vier Rechenfelder, den Zaun und die beiden Regler im Tab halten.
// Eine unvollständige Eingabe bleibt unvollständig, bis sie korrigiert wird.
let ohneSpeicher=false;
const warnung=node('p',el('controls'),t('Speichern ist gesperrt. Beim Neuladen oder Sprachwechsel erscheinen wieder die Beispielwerte.|Stockage bloqué. Les valeurs d’exemple reviennent au rechargement ou au changement de langue.|Salvataggio bloccato. Ricaricando la pagina o cambiando lingua tornano i valori di esempio.|Storage is blocked. Reloading or switching language restores the sample values.'),'speicherwarnung');
warnung.setAttribute('role','status');warnung.hidden=true;el('controls').prepend(warnung);
function gesperrt(){
 ohneSpeicher=true;warnung.hidden=false;
}
function behalten(was,daten){
 if(ohneSpeicher)return;
 try{sessionStorage.setItem(kennwort+was,JSON.stringify(daten))}
 catch{gesperrt()}
}
function lesen(was){
 if(ohneSpeicher)return;
 try{return JSON.parse(sessionStorage.getItem(kennwort+was))}
 catch{gesperrt()}
}
const bisher=lesen(':ansicht');
const indexGueltig=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
const ansicht=Array.isArray(bisher)&&bisher.length===3&&indexGueltig(bisher[0],4)&&
 bisher.slice(1).every(x=>indexGueltig(x,100))?bisher:[0,47,47];
function merken(i,wert){
 ansicht[i]=wert;behalten(':ansicht',ansicht);
}
function bildgruppe(pic,bilder){
 const meldung=document.createElement('div');meldung.className='bildausfall';
 const hinweis=node('p',meldung);hinweis.setAttribute('role','status');
 let versuch=0,frist,letzteTaste,sichtbar=false;
 const erneut=btn(meldung,t('Bild neu laden|Recharger l’image|Ricarica immagine|Reload image'),()=>{
  ++versuch;
  for(const bild of bilder)if(!bild.naturalWidth||!bild.complete){
   const url=new URL(bild.src);url.searchParams.set('versuch',String(versuch));
   bild.loading='eager';bild.src=url.href;
  }
  anzeigen();
 });
 meldung.hidden=true;pic.append(meldung);
 // Das Ziehen im Vergleich darf kein Betätigen des Knopfs abfangen.
 meldung.addEventListener('pointerdown',e=>e.stopPropagation());
 function anzeigen(zuSpaet=false){
  clearTimeout(frist);
  const kaputt=bilder.some(b=>b.complete&&!b.naturalWidth);
  const warten=bilder.some(b=>!b.complete);
  const fehler=kaputt||zuSpaet&&warten;
  const aktiv=fehler||warten;
  pic.classList.toggle('unvollstaendig',aktiv);
  pic.setAttribute('aria-busy',String(warten&&!fehler));
  if(!aktiv&&document.activeElement===erneut)letzteTaste?.focus({preventScroll:true});
  meldung.hidden=!aktiv;
  erneut.hidden=!fehler;
  if(!aktiv)return;
  hinweis.textContent=fehler?t('Das Bild ist unvollständig.|L’image est incomplète.|L’immagine è incompleta.|The image is incomplete.'):
   t('Bild wird geladen …|Chargement de l’image…|Caricamento dell’immagine…|Loading image…');
  if(!fehler&&sichtbar)frist=setTimeout(()=>anzeigen(true),12000);
 }
 for(const b of bilder){
  b.addEventListener('error',()=>anzeigen());
  b.addEventListener('load',()=>anzeigen());
 }
 // Für ein ausserhalb des Fensters wartendes Lazy-Image läuft keine Frist.
 new IntersectionObserver(([eintrag])=>{
  sichtbar=eintrag.isIntersecting;
  if(!meldung.hidden)anzeigen();
 }).observe(pic);
 pic.closest('.block').addEventListener('focusin',e=>{
  if(!meldung.contains(e.target))letzteTaste=e.target;
 });
 anzeigen();
 return ()=>anzeigen();
}
function inspectTrack(title,labels,k){
 const b=block(title),bild=node('img',b.pic),text=node('p',b.left,'','erlaeuterung');
 bild.loading='lazy';bild.width=1280;bild.height=720;
 text.setAttribute('aria-live','polite');
 const material=node('div',el('plan').querySelector('.group'),'','material');
 material.setAttribute('role','group');material.setAttribute('aria-label',t(title));
 let auswahl=[];
 const foto=bildgruppe(b.pic,[bild]);
 wahlListe=t(labels).split(',');
 anzeige=node('p',el('plan').querySelector('.group'),'','auswahl');
 const zeige=(i,aktiv=false)=>{
   zaun=i;
   const datei='klein/wahl'+i+'.webp';
   bild.alt=zaunTexte[i];
   if(bild.getAttribute('src')?.split('?')[0]!==datei){bild.src=datei;foto()}
   auswahl.forEach((e,j)=>e.setAttribute('aria-pressed',i===j));
   if(aktiv||ansicht[0]!==i)merken(0,i);
   text.textContent=zaunTexte[i];
   anzeige.textContent=wahlListe[i]+' · '+zaunTexte[i];
   if(aktiv){
     melden('#zaun-'+(i+1),true);
     update();
   }
 };
 let bereitZurWahl=false;
 const tasten=choices(b.choices,wahlListe,i=>zeige(i,bereitZurWahl),ansicht[0]);
 waehleZaun=i=>{
   tasten.forEach((e,j)=>e.setAttribute('aria-pressed',j===i));
   zeige(i);
 };
 auswahl=wahlListe.map((titel,i)=>btn(material,titel,()=>{
   waehleZaun(i);update();melden('#rechnung-'+(i+1),true);
 }));
 auswahl.forEach((b,i)=>b.setAttribute('aria-pressed',i===zaun));
 bereitZurWahl=true;
 const rechnen=btn(b.left,t('Zur Musterrechnung|Voir le calcul|Vai al calcolo|View estimate'),()=>{
   vorOrt(el('plan'),'#rechnung-'+(zaun+1));
   el('fields').querySelector('input').focus({preventScroll:true});
 });
 rechnen.className='rechnen';
 return b;
}
function pruefen(felder){
 const alt=lesen('');
 const s=Array.isArray(alt)&&alt.length===4&&alt.every(x=>Number.isSafeInteger(x)||
   typeof x==='string'&&x.length<=64&&(x===''||Number.isFinite(Number(x))))?alt:null;
 let bestaetigt=!!s;
 const beispiel=btn(ctr,t('Mit Beispielwerten rechnen|Utiliser les valeurs d’exemple|Usa i valori di esempio|Use sample values'),()=>{
   bestaetigt=true;update();felder[0].focus();
 });
 beispiel.className='beispiel';ctr.insertBefore(beispiel,fields);
 const fehler=felder.map((e,i)=>{
   e.required=true;e.step='1';e.inputMode='numeric';
   if(s)e.value=String(s[i]);
   // Auch beim Einfügen, bei der Tastatur und beim Löschen ohne Blur sichern.
   e.oninput=e.onchange=()=>{
     bestaetigt=true;behalten('',felder.map(f=>f.value.length<=64?f.value:''));
     update();
   };
   const hinweis=node('small',e.parentElement,'','grenze');
   hinweis.id='grenze-'+i;e.setAttribute('aria-describedby',hinweis.id);
   return hinweis;
 });
 const details=node('p',ctr,'','teile');ctr.insertBefore(details,output);
 const bauteil=t('Zaun|Clôture|Recinzione|Fence'),tor=t('Tore|Portails|Cancelli|Gates');
 const pruefung=t('Bitte prüfen Sie die markierten Felder.|Vérifiez les champs signalés.|Controlli i campi indicati.|Check the highlighted fields.');
 const ganz=t('Ganze Zahl von % bis & eingeben.|Saisissez un nombre entier de % à &.|Inserisca un numero intero da % a &.|Enter a whole number from % to &.');
 return ()=>{
   let ok=true;
   felder.forEach((e,i)=>{
     const valid=e.validity.valid&&e.value!==''&&Number.isSafeInteger(e.valueAsNumber);
     e.setAttribute('aria-invalid',valid?'false':'true');
     fehler[i].textContent=valid?'':ganz.replace('%',e.min).replace('&',e.max);
     if(!valid)ok=false;
   });
   beispiel.hidden=!ohneSpeicher||bestaetigt;
   if(!beispiel.hidden){
     details.textContent='';
     output.textContent=t('Bitte Werte eingeben oder Beispiel bestätigen.|Saisissez des valeurs ou confirmez l’exemple.|Inserisca i valori o confermi l’esempio.|Enter your values or confirm the example.');
     return;
   }
   if(!ok){
     details.textContent='';output.textContent=pruefung;
     return;
   }
   const werte=felder.map(e=>e.valueAsNumber);
   const [m,anz,pro,je]=werte;
   details.textContent=wahlListe[zaun]+' · '+bauteil+'\n'+m+' m × '+money(pro)+' = '+money(m*pro)+'\n'+tor+' · '+anz+' × '+money(je)+' = '+money(anz*je);
   price(m*pro+anz*je,amount);
 };
}
const skip=t('Keine Buchung oder Zahlung. Ihre Eingaben bleiben auf dieser Seite. Über «Anfrage» öffnen Sie den Kontakt.|Aucune réservation ni paiement. Les données restent sur cette page. Le bouton « Demande » ouvre le contact.|Nessuna prenotazione o pagamento. I dati restano su questa pagina. «Richiesta» apre il contatto.|No booking or payment takes place. Your entries remain on this page. Enquiry opens the contact option.')
put('sample',sample+' · Swisseroo');put('hint',skip);put('calc','Musterrechnung|Exemple de calcul|Esempio di calcolo|Sample estimate');put('ask',inquire+' ↗︎')
const ctr=el('controls'),fields=el('fields'),output=el('summary');let update=()=>{}
ctr.onsubmit=e=>e.preventDefault();el('ask').onclick=go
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
 update=pruefen([length,gates,rate,gate])
}
update()

// Verweise und Beschreibungen gehören nur zur Demonstration.
put('hint','Alle Zaunarten verwenden dieselben Beispielansätze. Sie können die Beträge ändern. Die Rechnung bleibt in diesem Tab. «Anfrage» öffnet den Kontakt, ohne Ihre Werte zu übermitteln.|Les mêmes tarifs d’exemple s’appliquent à toutes les clôtures. Vous pouvez les modifier. Le calcul reste dans cet onglet. « Demande » ouvre la page de contact sans transmettre vos données.|Le tariffe di esempio sono uguali per tutte le recinzioni. Può modificarle. Il calcolo resta in questa scheda. «Richiesta» apre i contatti senza inviare i valori.|All styles use the same sample rates. You can edit them. Your estimate stays in this tab. Enquiry opens the contact page without sending your entries.');
const bilder=[
 'Markierungen im Rasen vor der Montage|Repères sur la pelouse avant la pose|Segni sul prato prima della posa|Markers in the lawn before installation',
 'Holzzaun am Rand des Rasens|Clôture en bois le long de la pelouse|Recinzione in legno lungo il prato|Timber fence along the lawn',
 'Die Zaunfelder stehen schief und das Tor hängt offen.|Les panneaux penchent et le portail reste ouvert.|I pannelli sono inclinati e il cancello è aperto.|Leaning fence panels and an open gate.',
 'Das Tor steht zwischen den ausgerichteten Zaunfeldern.|Le portail se trouve entre les panneaux redressés.|Il cancello è fra i pannelli raddrizzati.|Gate between straightened fence panels.'
];
const vergleiche=[...document.querySelectorAll('.panel input[type=range]')];
vergleiche.forEach((e,i)=>{
 const leiste=node('div',e.parentNode,'','teilung');
 leiste.setAttribute('role','group');leiste.setAttribute('aria-label',e.getAttribute('aria-label'));
 const ziel=[100,50,0];
 const tasten=[before,'50 / 50',after].map((titel,k)=>btn(leiste,titel,()=>{
   e.value=ziel[k];e.oninput();
 }));
 e.value=ansicht[i+1];
 const zeigen=()=>{
   tasten.forEach((b,k)=>b.setAttribute('aria-pressed',+e.value===ziel[k]));
   if(ansicht[i+1]!==+e.value)merken(i+1,+e.value);
   e.setAttribute('aria-valuetext',before+' '+e.value+' %, '+after+' '+(100-e.value)+' %');
   if(bereit)melden('#vergleich-'+(i+1)+'~'+e.value);
 };
 const vorher=e.oninput;e.oninput=()=>{vorher();zeigen()};e.oninput();
 const paar=[...e.parentNode.querySelectorAll('img')];
 paar.forEach((b,j)=>{
   const k=i*2+1-j;
   b.alt=(j?before:after)+' · '+t(bilder[k]);
   b.src='klein/b'+k+'.webp';
   b.onerror=()=>{b.onerror=null;b.src=img[k]};
 });
 bildgruppe(e.parentNode.querySelector('.picture'),paar);
});
el('studio').addEventListener('focusin',e=>{
 if(!bereit||sperre)return;
 if(el('plan').contains(e.target))melden('#rechnung-'+(zaun+1));
 else if(e.target.closest('.choices'))melden('#zaun-'+(zaun+1));
});
const ladestand=node('div',lead,'','ladestand');
ladestand.setAttribute('role','status');
const erneut=btn(lead,t('Erneut laden|Réessayer|Riprova|Retry'),()=>{
 const standbild=!live&&v.seeking&&!v.error;
 erneut.hidden=true;
 swSource(v,filmdatei(track));
 if(standbild){bar.focus({preventScroll:true});pruefeFilm()}
 else start();
});
erneut.className='nochmal';erneut.hidden=true;
let ladezeit,suchfrist;
function pruefeFilm(){
 clearTimeout(ladezeit);clearTimeout(suchfrist);
 if(v.error)return;
 erneut.hidden=true;
 if(v.readyState>=2&&!v.seeking&&(!live||v.readyState>=3)||!live&&!v.seeking&&!desired){
   ladestand.textContent='';return;
 }
 ladezeit=setTimeout(()=>{
   if(!v.error&&(v.seeking||v.readyState<(live?3:2)))
     ladestand.textContent=t('Film lädt …|Chargement …|Caricamento …|Loading …');
 },200);
 // Eine hängende Standbildsuche ist kein Medienfehler. Wer sie neu
 // lädt, bleibt im gewählten Kapitel und startet keine Wiedergabe.
 if(!live&&v.seeking)suchfrist=setTimeout(()=>{
   if(!live&&v.seeking&&!v.error){ladestand.textContent='';erneut.hidden=false}
 },1200);
}
let binder;
function spieler(v){
 binder?.abort();binder=new AbortController();
 const signal=binder.signal;
 for(const typ of ['loadstart','seeking','seeked','playing','canplay','waiting','pause','loadeddata','stalled'])v.addEventListener(typ,pruefeFilm,{signal});
v.addEventListener('error',()=>{
 if(!v.error)return;
 if(v.getAttribute('src')?.startsWith('klein/')){
   v.src='./'+tracks[track].video;
   if(live)v.play().catch(stop);
   return;
 }
 if(swBuffer&&v.getAttribute('src')==='./'+tracks[track].video){
   const lief=live;
   swSource(v,'./'+tracks[track].video,true);
   if(lief)start();
   return;
 }
 stop();ladestand.textContent='';erneut.hidden=false;
},{signal});
 pruefeFilm();
}
spieler(v);
still.addEventListener('load',()=>el('view').removeAttribute('data-start'),{once:true});
still.addEventListener('error',()=>{if(still.getAttribute('src')?.includes('klein/'))still.src=poster[track]});
const neuerOrt=()=>{
 if(!bereit||sperre||scrollRuhe()||!frame.offsetHeight||!innerHeight||scrollY<=frame.offsetHeight-innerHeight+2)return;
 const plan=el('plan').getBoundingClientRect();
 if(plan.top<innerHeight*.54){melden('#rechnung-'+(zaun+1));return}
 const i=vergleiche.findIndex(e=>{
   const b=e.closest('article').getBoundingClientRect();
   return b.top<innerHeight*.54&&b.bottom>innerHeight*.47;
 });
 melden(i===-1?'#zaun-'+(zaun+1):'#vergleich-'+(i+1)+'~'+vergleiche[i].value);
};
let vorgemerkt=0;
addEventListener('scroll',()=>{
 if(!vorgemerkt)vorgemerkt=requestAnimationFrame(()=>{vorgemerkt=0;neuerOrt()});
},{passive:true});
function setzen(h){
 if(h&&!bekannt(h))return;
 bereit=false;ort=h;
 const [abschnitt,wert]=h.slice(1).split('~');
 const [art,nr]=abschnitt.split('-');
 if(art==='film'||!art)filmziel((+nr||1)-1,(+wert||0)/1000,false);
 else if(art==='vergleich'){
   const e=vergleiche[nr-1];e.value=wert;e.oninput();
   vorOrt(e.closest('article'),h,false);
 }else{
   waehleZaun(nr-1);update();
   vorOrt(el(art==='rechnung'?'plan':'studio'),h,false);
 }
 bereit=true;
}
addEventListener('message',e=>{
 if(!rahmen.includes(e.origin)||e.source!==parent||e.data?.projekt!==projekt)return;
 empfaenger=e.origin;
 const d=e.data;
 if(Number.isSafeInteger(d.pruefung)){
   if(!innerWidth||!innerHeight||!frame.offsetHeight)return;
   parent.postMessage({projekt,antwort:d.pruefung},empfaenger);
   return;
 }
 if(d.setzen===''||bekannt(d.setzen)){
   // load und pageshow können nach einer eigenen Aktion eintreffen.
   if(d.folge===folge&&(eigeneWahl||live||d.setzen===ort))return;
   eigeneWahl=false;folge=d.folge;setzen(d.setzen);
 }
});
let drehzeit;
addEventListener('resize',()=>{
 if(!bereit)return;
 abgleich=performance.now()+370;clearTimeout(drehzeit);
 drehzeit=setTimeout(()=>{
   if(live){anchor=scrollY;return}
   setzen(ort);
 },175);
});
const einstieg=location.hash.replace(/^#ziel-/,'#');
setzen(bekannt(einstieg)?einstieg:'');
if(parent!==window)parent.postMessage({projekt,bereit:ort,folge},empfaenger);
el('ask').onclick=()=>{
 if(empfaenger===location.origin)go();
 else parent.postMessage({swi:'kontakt',id:projekt},empfaenger);
};
// Im Hochformat ist der Rand der breiten Filme sonst nicht sichtbar.
const einpassen=btn(el('chapters'),'',()=>groesse(!lead.classList.contains('ganz')));
einpassen.id='einpassen';
function groesse(ganz){
 lead.classList.toggle('ganz',ganz);
 const wort=ganz?t('Bildschirm füllen|Remplir l’écran|Riempi lo schermo|Fill screen'):t('Ganzes Bild anzeigen|Voir toute l’image|Mostra tutto il fotogramma|Show whole frame');
 einpassen.title=wort;einpassen.setAttribute('aria-label',wort);
 einpassen.setAttribute('aria-pressed',String(ganz));
 const pfad=ganz?'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6';
 einpassen.innerHTML='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="'+pfad+'"/></svg>';
}
groesse(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&lead.classList.contains('ganz'))groesse(false)});
