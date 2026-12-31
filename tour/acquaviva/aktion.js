"use strict";(()=>{const{n:V,tracks:u,img:I}=DATA,P=Math.max(0,["de","fr","it","en"].indexOf(new URLSearchParams(location.search).get("l"))),o=e=>e.includes("|")?e.split("|")[P]:e,s=e=>document.getElementById(e),p=(e,t,a="",n="")=>{const i=document.createElement(e);return n&&(i.className=n),i.textContent=a,t.append(i),i},W=(e,t,a)=>{const n=p("button",e,t);return n.type="button",n.onclick=a,n},g=(e,t)=>s(e).textContent=o(t),X=e=>"CHF "+Math.round(e).toLocaleString("de-CH"),v=e=>String(e).padStart(2,"0"),Z=o("Auswahl|S\xE9lection|Selezione|Explore"),J=o("Muster|Exemple|Esempio|Demo"),Q=o("Datum|Date|Data|Date"),_=o("Uhrzeit|Heure|Ora|Time"),$=o("Zum Anfang|Au d\xE9but|All\u2019inizio|Back to top"),xe=o("Vorher|Avant|Prima|Before"),ke=o("Nachher|Apr\xE8s|Dopo|After"),ee=o("Anfrage|Demande|Richiesta|Enquiry"),te=()=>parent.document.getElementById("anfrage").click();document.documentElement.lang=["de-CH","fr","it","en"][P];document.body.style.setProperty("--tone",DATA.tone);g("genre",DATA.topic[P]);g("type",DATA.title);g("sub",DATA.txt);g("stitle",DATA.topic[P]);g("hop",Z+" \u2193");g("top","\u2191 "+$);let r=s("clip");const b=s("progress"),ne=document.querySelector(".sticky"),z=s("film"),O=s("still"),B=s("play"),ae=matchMedia("(prefers-reduced-motion: reduce)").matches;let m=-1,S=0,x=!1,f=0;let H=!1,q=0;
  
  // Nur das unmittelbar folgende Kapitel vorladen. Bei Medien-Backends
  // ohne Zeitbereiche erst nach stabiler Wiedergabe und HAVE_ENOUGH_DATA.
  let vorrat=null;
  function vorbereiten(){
   const netz=navigator.connection;
   const amStart=swBuffer&&!x&&r.paused&&!r.buffered.length&&r.currentTime===0&&r.readyState===4&&
    !document.hidden&&!(netz?.downlink<4)&&!['slow-2g','2g','3g'].includes(netz?.effectiveType);
   if((!x&&!amStart)||netz?.saveData||m>=u.length-1||r.error||
    !Number.isFinite(r.duration)||r.seeking)return;
   if(r.buffered.length){
    if(r.buffered.end(r.buffered.length-1)<r.duration-.08)return;
   }else if(!swBuffer||r.readyState!==4||(!amStart&&(r.currentTime<1.5||r.paused)))return;
   const url=fuehrung.datei(m+1);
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
  const signale=['playing','progress','timeupdate','canplaythrough'];
  for(const typ of signale)r.addEventListener(typ,vorbereiten);
  function wechseln(neu){
   const alt=r;
   for(const typ of signale){
    alt.removeEventListener(typ,vorbereiten);neu.addEventListener(typ,vorbereiten);
   }
   for(const typ of ['oncanplay','onloadedmetadata','onseeked','onloadeddata','ontimeupdate','onended']){
    neu[typ]=alt[typ];alt[typ]=null;
   }
   neu.id=alt.id;neu.className=alt.className;neu.classList.add('ready');
   neu.tabIndex=-1;neu.setAttribute('disablepictureinpicture','');
   neu.poster=alt.poster;angefordert=-1;
   r=neu;fuehrung.spieler(neu);alt.replaceWith(neu);leeren(alt);
  }
  let angefordert=-1,versuche=0,suchlauf=0;
  function bildzeit(zeit){
   if(zeit!==angefordert){clearTimeout(suchlauf);suchlauf=0;angefordert=zeit;versuche=0}
   const setzen=()=>{
    suchlauf=0;
    if(x||r.seeking||zeit!==angefordert||r.readyState<1||versuche>=2)return;
    if(Math.floor(r.currentTime*25+1e-6)===Math.floor(zeit*25+1e-6)&&Math.abs(r.currentTime-zeit)<=(versuche ? .085 : .014))return;
    versuche++;r.currentTime=zeit;
   };
   if(!suchlauf){if(swBuffer)suchlauf=setTimeout(setzen,60);else setzen()}
  }
  
  const fuehrung=filmsteuerung({
   projekt:"acquaviva",erlaubt:/^(?:#film-[12](?:~(?:[1-9]\d{0,2}|1000))?|#becken-[01]-[0-3]-(?:0|[1-9]\d?)|#pool-[12]-[123]-[123]-\d{8}-[0-4])(?:~b[01]-[0-3]-(?:0|[1-9]\d?))?(?:~p[12]-[123]-[123]-\d{8}-[0-4])?(?:~m[01]-[0-2]-[0-2])?$/,t:o,el:s,btn:W,tracks:u,
   v:r,bar:b,lead:ne,frame:z,still:O,stop:A,start:j,jump:T,setTrack:k,
   lesen:()=>({track:m,live:x,current:f,desired:S}),anker:()=>q=scrollY,
   original:()=>te(),speicher:()=>swBuffer,quelle:swSource
  });
  function filmsteuerung({projekt,erlaubt,t,el,btn,tracks,v,bar,lead,frame,still,stop,start,jump,setTrack,lesen,anker,original,speicher,quelle}){
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 const urspruenge=[location.origin,'https://swisseroo.ch','https://www.swisseroo.ch'];
 const ref=document.referrer?new URL(document.referrer).origin:'';
 let ziel=urspruenge.includes(ref)?ref:location.origin;
 let ort='',folge=0,bereit=false,abgleich=0,sperre=false,letzteZeit=0;
 const gueltig=h=>typeof h==='string'&&(h===''||erlaubt.test(h));
 const ruhe=()=>sperre||performance.now()<abgleich;
 let entwurf;const melden=(h,wahl=false)=>{if(bereit&&!sperre)h=entwurf.ergaenzen(h);
  if(!bereit||sperre||h===ort||!gueltig(h))return;
  ort=h;
  if(parent!==window)parent.postMessage({projekt,ort,folge,wahl},ziel);
 };
 const filmort=()=>'#film-'+(lesen().track+1)+(+bar.value?'~'+bar.value:'');
 const fortschritt=()=>{
  if(!bereit||sperre||scrollY>frame.offsetHeight-innerHeight+2)return;
  const {live,current}=lesen();
  if(live&&current<.997&&performance.now()-letzteZeit<220)return;
  letzteZeit=performance.now();melden(filmort());
 };
 function filmziel(k,p=0,wahl=true){
  sperre=true;
  jump((k+Math.min(.999,p))/tracks.length);setTrack(k,p);
  abgleich=performance.now()+175;sperre=false;
  melden(filmort(),wahl);
 }
 function vorOrt(bereich,h,wahl=true){
  sperre=true;stop();
  bereich.scrollIntoView({behavior:'instant',block:'start'});
  anker();abgleich=performance.now()+175;sperre=false;melden(h,wahl);
 }
 const netz=navigator.connection;
 const daten=performance.getEntriesByType('resource').filter(e=>e.transferSize>12000&&e.duration>10);
 const klein=matchMedia('(max-width:930px)').matches||netz?.saveData||netz?.downlink<4||
  ['slow-2g','2g','3g'].includes(netz?.effectiveType)||(daten.length>0&&daten.every(e=>e.transferSize/e.duration<340));
 const datei=i=>klein?'klein/kurz'+i+'.mp4':'./'+tracks[i].video;
 still.addEventListener('load',()=>el('view').removeAttribute('data-start'),{once:true});
 const bilder=tracks.map(e=>e.cover);
 tracks.forEach((e,i)=>e.cover='klein/start'+i+'.webp');
 const hinweis=document.createElement('div');
 hinweis.className='ladestand';hinweis.setAttribute('role','status');lead.append(hinweis);
 const erneut=btn(lead,t('Erneut laden|Réessayer|Riprova|Retry'),()=>{
  const stand=!lesen().live&&v.seeking&&!v.error;
  erneut.hidden=true;quelle(v,datei(lesen().track));
  if(stand){bar.focus({preventScroll:true});warte()}else start();
 });
 erneut.className='nochmal';erneut.hidden=true;
 let laden,suchfrist;
 function fehler(){
  clearTimeout(laden);clearTimeout(suchfrist);stop();hinweis.textContent='';erneut.hidden=false;
 }
 function warte(){clearTimeout(suchfrist);
  clearTimeout(laden);
  if(v.error)return;
  erneut.hidden=true;
  const {live,desired}=lesen();
  if(!v.seeking&&(v.readyState>=(live?3:2)||(!live&&!desired))){hinweis.textContent='';return}
  if(!live&&v.seeking)suchfrist=setTimeout(()=>{
   if(!lesen().live&&v.seeking&&!v.error){hinweis.textContent='';erneut.hidden=false}
  },1200);
  laden=setTimeout(()=>{
   if(!v.error&&(v.seeking||v.readyState<(lesen().live?3:2)))
    hinweis.textContent=t('Film lädt …|Chargement …|Caricamento …|Loading …');
  },200);
 }
 let binder;const erstesBild=v;
 function spieler(film){
  binder?.abort();binder=new AbortController();v=film;
  for(const typ of ['loadstart','seeking','seeked','playing','canplay','waiting','pause','loadeddata','stalled'])v.addEventListener(typ,warte,{signal:binder.signal});
 if(v===erstesBild)still.addEventListener('error',()=>{
  if(still.getAttribute('src')?.includes('klein/'))still.src=bilder[lesen().track];
 });
 v.addEventListener('error',()=>{
  if(!v.error)return;
  const {track,live}=lesen(),url=v.getAttribute('src'),gross='./'+tracks[track].video;
  if(url?.startsWith('klein/')){
   v.src=gross;
   if(live)v.play().catch(stop);
  }else if(url===gross&&speicher()){
   quelle(v,gross,true);
   if(live)start();
  }else fehler();
 },{signal:binder.signal});
 }
 spieler(v);
 function verbinden(szenen,zustand){entwurf=zustand;
  const kn=btn(el('chapters'),'',()=>zeige(!lead.classList.contains('ganz')));
  kn.id='einpassen';
  function zeige(ganz){
   lead.classList.toggle('ganz',ganz);
   const wort=ganz?t('Bildschirm füllen|Remplir l’écran|Riempi lo schermo|Fill screen'):t('Ganzes Bild anzeigen|Voir toute l’image|Mostra tutto il fotogramma|Show whole frame');
   kn.title=wort;kn.setAttribute('aria-label',wort);kn.setAttribute('aria-pressed',String(ganz));
   const d=ganz?'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6';
   kn.innerHTML='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="'+d+'"/></svg>';
  }
  zeige(false);addEventListener('keydown',e=>{if(e.key==='Escape')zeige(false)});
  const setzen=h=>{
   if(!gueltig(h))return;
   bereit=false;ort=h;h=entwurf.lesen(h);
   if(!h||h.startsWith('#film-')){
    const [nr,wert]=h.slice(6).split('~');filmziel((+nr||1)-1,(+wert||0)/1000,false);
   }else{
    const station=szenen.find(s=>h.startsWith('#'+s.art+'-'));
    station.setzen(...h.split('-').slice(1).map(Number));vorOrt(station.bereich,h,false);
   }
   bereit=true;
  };
  const adresse=s=>'#'+s.art+'-'+s.wert();
  steuerung.auswahl=()=>{
   const sz=szenen[0];vorOrt(el('studio'),adresse(sz));
   sz.bereich.querySelector('input,button')?.focus({preventScroll:true});
  };
  let pending=0;
  addEventListener('scroll',()=>{
   if(pending)return;
   pending=requestAnimationFrame(()=>{
    pending=0;
    if(!bereit||ruhe()||scrollY<=frame.offsetHeight-innerHeight+2)return;
    const sz=szenen.filter(s=>s.bereich.getBoundingClientRect().top<innerHeight*.58).pop();
    if(sz)melden(adresse(sz));
   });
  },{passive:true});
  el('studio').addEventListener('focusin',e=>{
   if(!bereit||ruhe())return;
   const sz=szenen.find(s=>s.bereich.contains(e.target));
   if(sz&&sz.art!=='system')melden(adresse(sz));
  });
  addEventListener('message',e=>{
   if(!urspruenge.includes(e.origin)||e.source!==parent||e.data?.projekt!==projekt)return;
   ziel=e.origin;
   const d=e.data;
   if(Number.isSafeInteger(d.pruefung)){parent.postMessage({projekt,antwort:d.pruefung},ziel);return}
   if(gueltig(d.setzen)){
   if(!folge&&d.folge===0&&d.setzen===einstieg&&ort!==einstieg)return;
   folge=d.folge;setzen(d.setzen)
  }
  });
  let dreh;
  addEventListener('resize',()=>{
   if(!bereit)return;
   abgleich=performance.now()+370;clearTimeout(dreh);
   dreh=setTimeout(()=>{if(lesen().live)anker();else setzen(ort)},175);
  });
  const einstieg=location.hash.replace(/^#ziel-/,'#');
  setzen(gueltig(einstieg)?einstieg:'');
  if(parent!==window)parent.postMessage({projekt,bereit:ort,folge},ziel);
  el('ask').onclick=()=>{
   if(ziel===location.origin&&parent!==window)original();
   else if(parent!==window)parent.postMessage({swi:'kontakt',id:projekt},ziel);
  };
 }
 const steuerung={spieler,datei,ruhe,fehler,filmziel,fortschritt,vorOrt,melden,verbinden};
 return steuerung;
}
  
const ie=u.map((e,t)=>W(s("chapters"),o(e.label),()=>{fuehrung.filmziel(t)}));function anteil(){
   return f>=.995&&f<1?(Math.min(999,Math.round(f*1000))/10).toFixed(1).replace('.',P===1||P===2?',':'.'):Math.round(f*100);
  }
  function w(e){f=Math.min(1,Math.max(0,e)),b.value=1e3*f,s("counter").textContent=v(m+1)+" / "+v(u.length)+" \xB7 "+anteil()+" %";let t=u[m],a=t.stops.length?t.stops:[0,t.count-1],n=a.filter(l=>l<=Math.min(t.count-1,Math.floor(f*t.count+1e-6))).length,i=o(t.label)+" \xB7 "+v(n)+" / "+v(a.length);V===35&&(i+=" \xB7 "+v(Math.floor(f*(t.count-1)/25))+" s"),V===37&&m===0&&(i=o("Woche|Semaine|Settimana|Week")+" "+n),s("step").textContent=i,b.setAttribute("aria-valuetext",i+" \xB7 "+anteil()+" %"),ne.classList.toggle("compact",x||f>.035||m>0);fuehrung.fortschritt()}function F(){if(x||r.readyState<1||!Number.isFinite(r.duration)||r.seeking)return;const e=Math.max(0,Math.min(r.duration-.025,S*r.duration));const nr=Math.floor(e*25+1e-6);
   const ende=nr===u[m].count-1;
   bildzeit(e===0?0:ende?r.duration-.025:swBuffer?(nr+.08)/25:Math.min((nr+.74)/25,Math.max(e,(nr+.04)/25)))}let zurueckgestellt=false;
  function k(e,t=0){
   if(m!==e||zurueckgestellt){
    zurueckgestellt=m<0&&/^#(?:ziel-)?(?:becken-|pool-|film-2)/.test(location.hash);
    m=e;s("view").classList.toggle("technik",m===1);const a=u[e];O.src="./"+a.cover,O.alt=o(a.label),r.poster="./"+a.cover,ie.forEach((n,i)=>n.setAttribute("aria-pressed",i===e)),r.classList.remove("ready"),zurueckgestellt||swSource(r,fuehrung.datei(e)),r.setAttribute("aria-label",o(a.label)),s("nr").textContent=v(e+1)+" / "+v(u.length)}S=t,w(t),F()}let swLocal='',swRequest=null;
const swBuffer=(navigator.vendor.startsWith('Apple')||(/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent)))&&location.protocol!=='file:';
function swSource(m,url,puffern=false){
 const playButton=document.getElementById('play');
 if(swRequest)swRequest.abort();
 if(swLocal){URL.revokeObjectURL(swLocal);swLocal=''}
 
   const bereit=vorrat;
   vorrat=null;playButton.removeAttribute('aria-busy');
   if(bereit){
    if(!puffern&&bereit.url===url&&bereit.film.readyState>=3&&!bereit.film.error){
     wechseln(bereit.film);return;
    }
    leeren(bereit.film);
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
 }).catch(()=>{if(!localAbort.signal.aborted)fuehrung.fehler()})
 .finally(()=>{if(swRequest===localAbort)playButton.removeAttribute('aria-busy')})
}
let swEpoch=0,swQuiet=0,swResume=false;{
 const movie=r;
 movie.muted=true;movie.defaultMuted=true;movie.playsInline=true;
 const coast=()=>{swQuiet=performance.now()+410};
 addEventListener('resize',coast,{passive:true});
 const wake=()=>{swQuiet=0};
 for(const name of ['wheel','touchmove','keydown','pointerdown'])addEventListener(name,wake,{passive:true});
 document.addEventListener('visibilitychange',()=>{
  const movie=document.getElementById('clip');
  if(document.hidden){swResume=x&&!movie.ended;if(swResume)movie.pause()}
  else if(swResume&&x&&!movie.ended){swResume=false;const t=swEpoch;movie.play().catch(()=>{if(t===swEpoch)A()})}
 });
 document.addEventListener('pause',event=>{
  const movie=event.target;
  if(movie!==document.getElementById('clip')||document.hidden||movie.ended||!movie.paused||!swActive())return;
  const epoch=swEpoch;
  setTimeout(()=>{if(movie!==document.getElementById('clip')||epoch!==swEpoch||document.hidden||movie.ended||!movie.paused||!swActive())return;movie.play().catch(()=>{if(epoch===swEpoch)A()})},230);
 },true);
 function swActive(){return x}
}
function A(){swEpoch++;swResume=false;const lief=x;x=!1;r.pause();
   if(lief&&!r.ended&&!r.seeking&&r.readyState>=1&&Number.isFinite(r.duration)&&r.duration>0)
    S=f=Math.max(0,Math.min(1,r.currentTime/r.duration));
   clearTimeout(suchlauf);suchlauf=0;angefordert=-1;
   B.textContent="\u25B6\uFE0E "+o("Start|Lecture|Avvia|Play"),w(f)}async function j(){
   if(zurueckgestellt)k(m,f);
   if(f>=.997&&f<1){
    if(m===u.length-1){fuehrung.filmziel(m,1,false);return}
    fuehrung.filmziel(m+1,0,false);
   }else if(f>=1){
    S=0;w(0);
    if(swBuffer)swSource(r,fuehrung.datei(m));else r.currentTime=0;
   }
   B.textContent="\u2161 "+o("Pause|Pause|Pausa|Pause"),x=!0,w(f);const ticket=++swEpoch;
if(r.swReady)await r.swReady;
if(ticket!==swEpoch||!x)return;

swQuiet=performance.now()+180;
try{await r.play()}catch(err){if(x&&ticket===swEpoch){if(err.name==="AbortError"&&document.visibilityState==="visible"){try{await r.play();return}catch{}}
if(ticket===swEpoch)A()}}}function T(e){A(),scrollTo({top:Math.ceil(Math.min(1,e)*(z.offsetHeight-innerHeight)),behavior:"instant"}),q=scrollY}B.onclick=()=>x?A():j();r.oncanplay=F;r.onloadedmetadata=()=>{angefordert=-1;F()};r.onseeked=()=>{r.classList.add("ready"),F()};r.onloadeddata=()=>{r.classList.add("ready"),F()};r.ontimeupdate=()=>{x&&r.duration&&(S=r.currentTime/r.duration,w(S))};r.onended=()=>{if(!x)return;if(m<u.length-1){let e=m+1;T(e/u.length),k(e),j()}else S=1,A(),w(1)};b.setAttribute("aria-label",o("Filmposition|Position du film|Posizione del film|Film position"));b.oninput=()=>{let e=b.value/1e3,t=m;fuehrung.filmziel(t,e,false)};s("hop").onclick=()=>{fuehrung.auswahl()};s("top").onclick=()=>{fuehrung.filmziel(0)};const oe=e=>{let t=Math.min(u.length-1,Math.max(0,m+e));fuehrung.filmziel(t)};addEventListener("keydown",e=>{e.target.matches("input,select,button,textarea")||scrollY>z.offsetHeight-innerHeight+10||s("light").open||[" ","ArrowRight","ArrowLeft"].includes(e.key)&&(e.preventDefault(),e.key===" "?B.click():u.length>1?oe(e.key==="ArrowRight"?1:-1):(b.value=+b.value+(e.key==="ArrowRight"?50:-50),b.dispatchEvent(new Event("input"))))});function Y(){H=!1;
   if(scrollY>z.offsetHeight-innerHeight+2){q=scrollY;if(x)A();return}
   if(fuehrung.ruhe()||(x&&(performance.now()<swQuiet||Math.abs(scrollY-q)<4))||Math.abs(scrollY-q)<1)return;let e=Math.min(1,scrollY/Math.max(1,z.offsetHeight-innerHeight));q=scrollY,x&&A();let t=Math.min(u.length-1,Math.max(0,Math.floor(e*u.length)));k(t,Math.min(1,Math.max(0,e*u.length-t)))}addEventListener("scroll",()=>{H||(requestAnimationFrame(Y),H=!0)},{passive:!0});z.style.height=100+Math.min(620,Math.max(160,u.length*144))+"svh";k(0);A();Y();function re(e,t=""){const a=p("article",s("scenes"),"","block"),n=p("div",a),i=p("div",a,"","panel");p("h3",n,o(e)),t&&p("p",n,o(t));const l=p("div",n,"","choices"),c=p("div",i,"","picture");return{left:n,right:i,choices:l,pic:c,title:o(e)}}function se(e,t,a){const n=p("img",e);return n.alt=a,n.src=typeof t=="string"?t:I[t],n.loading="lazy",n}function U(e,t,a,n=0){const i=t.map((c,d)=>W(e,c,()=>l(d)));function l(c){i.forEach((d,h)=>d.setAttribute("aria-pressed",c===h)),a(c,t[c])}return l(n),i}const le=o("Keine Buchung oder Zahlung. Ihre Eingaben bleiben auf dieser Seite. \xDCber \xABAnfrage\xBB \xF6ffnen Sie den Kontakt.|Aucune r\xE9servation ni paiement. Les donn\xE9es restent sur cette page. Le bouton \xAB Demande \xBB ouvre le contact.|Nessuna prenotazione o pagamento. I dati restano su questa pagina. \xABRichiesta\xBB apre il contatto.|No booking or payment takes place. Your entries remain on this page. Enquiry opens the contact option.");g("sample",J+" \xB7 Swisseroo");g("hint",le);g("calc","Musterrechnung|Exemple de calcul|Esempio di calcolo|Sample estimate");g("ask",ee+" \u2197\uFE0E");const ce=s("controls"),ue=s("fields"),de=s("summary");let N=()=>{};ce.onsubmit=e=>{e.preventDefault(),te()};function C(e,t,a="select"){const n=p("label",ue,o(e)),i=p(a==="select"?"select":"input",n);return a==="select"?(Array.isArray(t)?t:o(t).split(",")).forEach((l,c)=>i.add(new Option(l,""+c))):(i.type=a,Object.assign(i,t)),i.oninput=i.onchange=()=>N(),i}
  // Die Beispiele bieten sieben Kalendertage ab dem nächsten möglichen Tag an.
// Eine abgelaufene Zeit darf nicht still in einen anderen Termin übergehen.
function filmtermin({feld,t,sprache,tagwort,zeitwort,aenderung}){
 const region=['de-CH','fr-CH','it-CH','en-GB'][sprache];
 const ort=t('Schweiz|Suisse|Svizzera|Switzerland');
 const tag=feld(tagwort,[]),zeit=feld(zeitwort+' · '+ort,[]);
 const stunden=['08:00','10:00','13:30','16:00'];
 const zonenuhr=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
 const format=new Intl.DateTimeFormat(region,{timeZone:'UTC',weekday:'short',year:'numeric',month:'short',day:'numeric'});
 const bitte=t('Zeit neu wählen|Choisir une heure|Scegliere un orario|Choose a time');
 const abgelaufen=t('Der Beispieltermin ist verstrichen. Wählen Sie eine neue Zeit.|L’heure indiquée est passée. Choisissez une nouvelle heure.|L’orario indicato è passato. Scelga un nuovo orario.|The sample time has passed. Please choose a new time.');
 let stand='',wecker;
 zeit.required=true;
 function jetzt(){
  const [datum,uhr]=zonenuhr.format(new Date()).split(' ');
  const heute=datum.replaceAll('-',''),bis=stunden.filter(h=>h<=uhr).length;
  return {datum,heute,bis,kennung:heute+'-'+bis};
 }
 function aufbauen(datum,wunsch,start=false){
  const aktuell=jetzt();
  if(stand!==aktuell.kennung){
   stand=aktuell.kennung;
   const basis=Date.parse(aktuell.datum+'T12:00:00Z');
   tag.replaceChildren();
   for(let k=+(aktuell.bis===stunden.length);tag.length<7;k++){
    const d=new Date(basis+86400000*k);
    tag.add(new Option(format.format(d),d.toISOString().slice(0,10).replaceAll('-','')));
   }
  }
  if(datum&&Array.from(tag.options).some(e=>e.value===datum))tag.value=datum;
  const moeglich=stunden.slice(tag.value===aktuell.heute?aktuell.bis:0);
  const gueltig=(!datum||tag.value===datum)&&moeglich.includes(wunsch);
  const werte=moeglich.map(s=>new Option(s,s));
  if(!start&&!gueltig)werte.unshift(new Option(bitte,''));
  zeit.replaceChildren(...werte);
  if(gueltig)zeit.value=wunsch;
  zeit.setAttribute('aria-invalid',String(!zeit.value));
 }
 function pruefen(){
  if(stand===jetzt().kennung)return false;
  aufbauen(tag.value,zeit.value);return true;
 }
 function abgleich(){
  clearTimeout(wecker);
  if(pruefen())aenderung();
  wecker=setTimeout(abgleich,60030-Date.now()%60000);
 }
 aufbauen(null,null,true);
 tag.oninput=tag.onchange=()=>{aufbauen(tag.value,zeit.value);aenderung()};
 zeit.oninput=zeit.onchange=()=>{zeit.setAttribute('aria-invalid',String(!zeit.value));aenderung()};
 addEventListener('pageshow',abgleich);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)abgleich()});
 abgleich();
 return {
  pruefen,abgelaufen,zeit,anfang(){stand='';aufbauen(null,null,true)},
  wert:()=>[tag.value,stunden.indexOf(zeit.value)+1].join('-'),
  setzen:(datum,nr)=>aufbauen(String(datum),stunden[nr-1]),
  text:()=>zeit.value?tag.selectedOptions[0].text+' · '+zeit.value+' ('+ort+')':''
 };
}
  function acquaviva({t,el,bau,knopf,node,foto,feld,sprache,tagwort,zeitwort,bilder,grund,stufe,pakete,fuehrung,aktualisiere}){
 const haus=bau('Am Becken|Au bord du bassin|A bordo piscina|Poolside',
  'Berühren Sie das Wasser oder drücken Sie die Eingabetaste.|Touchez l’eau ou appuyez sur Entrée.|Tocchi l’acqua o prema Invio.|Touch the water or press Enter.');
 const zeiten=t('Tag,Nacht|Jour,Nuit|Giorno,Notte|Day,Night').split(',');
 const farben=t('Natur,Aqua,Violett,Bernstein|Naturel,Turquoise,Violet,Ambre|Naturale,Turchese,Viola,Ambra|Natural,Aqua,Violet,Amber').split(',');
 const licht=['transparent','#1bcfff','#ac77ff','#ffc159'];
 const wechseln=t('Tag und Nacht vergleichen|Comparer jour et nuit|Confronta giorno e notte|Compare day and night');
 const ansicht=t('Einzelansicht|Vue simple|Vista singola|Single view');
 const wellen=t('Wellen auslösen|Créer des vagues|Crea onde|Make ripples');
 const ruhig=matchMedia('(prefers-reduced-motion: reduce)');
 // Die Zeitleiste beim Antippen vor der eventuell langsamen Bildsuche
 // fokussieren. WebKit vergibt den Fokus bei Berührung nicht zuverlässig.
 const filmspur=el('progress');
 filmspur.addEventListener('pointerdown',()=>filmspur.focus({preventScroll:true}));
 let zeit=0,farbe=0,teilung=0;
 // Zusätzliche Auswahlwerte werden nur im lokalen Adressfragment
 // mitgeführt. Auch eingebettete Browser ohne Speicher behalten sie.
 let geplant=false;
 const weitere=node('div',haus.left,'','choices farbwahl');
 const tage=zeiten.map((wort,i)=>knopf(haus.choices,wort,()=>{zeit=i;teilung=0;zeigen()}));
 const toene=farben.map((wort,i)=>knopf(weitere,wort,()=>{farbe=i;zeigen()}));
 const vergleich=knopf(haus.left,wechseln,()=>{teilung=teilung?0:50;zeigen()});
 vergleich.className='vergleichen';
 const bild=node('img',haus.pic),nacht=node('img',haus.pic);
 nacht.alt='';
 let angefordert=false;
 // Die beiden Fotos beim Einstieg in den Technikfilm nicht gleichzeitig
 // mit dem ersten Videobild über die gedrosselte Leitung laden.
 function fotos(){
  if(angefordert)return;
  angefordert=true;
  bild.loading=nacht.loading='lazy';
  pruefen();zeigen(false);
  // Zuerst das gewählte Foto liefern. Die zweite Aufnahme folgt, sobald
  // die Seite da ist oder die Gegenüberstellung sie benötigt.
  if(document.readyState==='complete')abendfoto();
  else addEventListener('load',abendfoto,{once:true});
 }
 function abendfoto(){
  if(!fehler.has(1)&&!nacht.getAttribute('src'))nacht.src=bilder[1];
 }
 const effekt=node('div',haus.pic,'','fx');
 const trennlinie=node('div',haus.pic,'','grenze');trennlinie.setAttribute('aria-hidden','true');
 const beschriftung=node('p',haus.right,'','auswahl');
 beschriftung.setAttribute('aria-live','polite');
 const trennen=node('label',haus.right,'','teilung');
 node('span',trennen,zeiten[0]);
 const schieber=node('input',trennen);
 node('span',trennen,zeiten[1]);
 schieber.type='range';schieber.min='1';schieber.max='99';schieber.step='1';
 schieber.setAttribute('aria-label',t('Anteil des Tagbilds|Part de la vue de jour|Percentuale diurna|Daylight share'));
 schieber.oninput=()=>{teilung=Number(schieber.value);zeigen(true,false)};
 const wasser=node('canvas',haus.pic),stift=wasser.getContext('2d');
 wasser.width=960;wasser.height=540;wasser.setAttribute('aria-hidden','true');
 const fehler=new Set(),original=[...bilder];
 let versuch=0;
 const meldung=node('p',haus.right,'','meldung');
 meldung.setAttribute('role','status');
 const erneut=knopf(haus.right,t('Bilder erneut laden|Recharger les images|Ricarica le immagini|Reload images'),async()=>{
  erneut.disabled=true;
  const nummern=[...fehler];versuch++;
  await Promise.all(nummern.map(i=>new Promise(resolve=>{
   const probe=new Image();
   const ziel=original[i]+'?versuch='+versuch;
   probe.onload=()=>{bilder[i]=ziel;fehler.delete(i);resolve()};
   probe.onerror=()=>resolve();
   probe.src=ziel;
  })));
  erneut.disabled=false;
  if(!fehler.has(1)&&!nacht.naturalWidth)nacht.src=bilder[1];
  if(nummern.includes(2)&&!fehler.has(2))pruefeMaske();
  bild.removeAttribute('src');zeigen(false);
  if(!fehler.size)tage[zeit].focus({preventScroll:true});
 });
 erneut.className='neu';
 function fehlt(i){
  if(fehler.has(i))return;
  fehler.add(i);zeigen(false);
 }
 const wasserbild=new Image();
 let ausschnitt;
 function pruefeMaske(){
  wasserbild.src=bilder[2];flaechenmaske();
 }
 function flaechenmaske(){
  const maske='url("'+bilder[2]+'") center / cover no-repeat';
  for(const e of [effekt,wasser]){e.style.webkitMask=maske;e.style.mask=maske}
 }
 flaechenmaske();
 wasserbild.onload=()=>{
  const flaeche=document.createElement('canvas');
  const w=flaeche.width=wasserbild.naturalWidth,h=flaeche.height=wasserbild.naturalHeight;
  const kontext=flaeche.getContext('2d');
  kontext.drawImage(wasserbild,0,0);
  try{ausschnitt={w,h,d:kontext.getImageData(0,0,w,h).data}}catch{}
 };
 wasserbild.onerror=()=>fehlt(2);
 bild.onerror=()=>fehlt(bild.getAttribute('src')===bilder[1]?1:0);
 nacht.onerror=()=>fehlt(1);
 function pruefen(){if(!wasserbild.getAttribute('src'))pruefeMaske()}
 bild.addEventListener('load',pruefen);
 nacht.addEventListener('load',pruefen);
 if(bild.complete&&bild.naturalWidth)pruefen();
 effekt.style.mixBlendMode='color';effekt.style.opacity='.78';
 haus.pic.tabIndex=0;haus.pic.setAttribute('role','button');
 const adresse=()=>[zeit,farbe,teilung].join('-');
 function zeigen(merken=true,wahl=true){
  const paar=teilung&&!fehler.has(0)&&!fehler.has(1);
  const wunsch=teilung?0:zeit,aktiv=fehler.has(wunsch)?1-wunsch:wunsch;
  const leer=fehler.has(aktiv),aus=leer||fehler.has(2);
  const status=[];
  if(fehler.has(0))status.push(t('Tagbild fehlt.|Vue de jour indisponible.|Vista diurna non disponibile.|Day view unavailable.'));
  if(fehler.has(1))status.push(t('Nachtbild fehlt.|Vue de nuit indisponible.|Vista notturna non disponibile.|Night view unavailable.'));
  if(fehler.has(2))status.push(t('Licht und Wellen sind vorübergehend nicht verfügbar.|Éclairage et vagues temporairement indisponibles.|Luci e onde temporaneamente non disponibili.|Lighting and ripples are temporarily unavailable.'));
  meldung.textContent=status.join(' ');
  meldung.hidden=erneut.hidden=!fehler.size;
  vergleich.disabled=fehler.has(0)||fehler.has(1);
  haus.pic.hidden=bild.hidden=leer;
  effekt.hidden=wasser.hidden=aus;
  haus.pic.setAttribute('aria-disabled',String(!!aus));
  tage.forEach((b,i)=>{b.disabled=fehler.has(i);b.setAttribute('aria-pressed',String(!leer&&!paar&&i===aktiv))});
  toene.forEach((b,i)=>{b.disabled=aus&&i!==0;b.setAttribute('aria-pressed',String(!leer&&i===(aus?0:farbe)))});
  const quelle=bilder[aktiv],ton=farben[aus?0:farbe];
  if(angefordert&&!leer&&bild.getAttribute('src')!==quelle)bild.src=quelle;
  if(angefordert&&paar)abendfoto();
  bild.alt=leer?'':haus.title+' · '+zeiten[aktiv]+' · '+ton;
  nacht.className='abends';nacht.style.visibility=paar?'visible':'hidden';
  nacht.style.clipPath='inset(0 0 0 '+teilung+'%)';
  effekt.style.backgroundColor=licht[farbe];
  const text=paar?zeiten[0]+' '+teilung+' % · '+zeiten[1]+' '+(100-teilung)+' %':zeiten[aktiv];
  vergleich.textContent=paar?ansicht:wechseln;
  vergleich.setAttribute('aria-expanded',String(!!paar));
  trennen.hidden=trennlinie.hidden=!paar;
  if(paar){
   schieber.value=teilung;schieber.setAttribute('aria-valuetext',text);
   trennlinie.style.left=teilung+'%';
  }
  beschriftung.textContent=leer?'':text+' · '+ton;
  haus.pic.setAttribute('aria-label',leer?meldung.textContent:(aus?'':wellen+'. ')+t(DATA.alt)+' '+beschriftung.textContent);

  if(merken)fuehrung.melden('#becken-'+adresse(),wahl);
 }
 zeigen(false);
 el('hop').addEventListener('click',fotos,{once:true});
 if(!('IntersectionObserver'in window))fotos();
 else{
  const nahe=new IntersectionObserver(e=>{
   if(e.some(k=>k.isIntersecting)){nahe.disconnect();fotos()}
  },{rootMargin:'180px'});
  nahe.observe(haus.pic);
 }
 let kreise=[],takt=0,ende=0;
 function zeichnen(jetzt){
  stift.clearRect(0,0,960,540);
  kreise=kreise.filter(w=>jetzt-w.t<1280);
  for(const w of kreise){
   const p=Math.max(0,(jetzt-w.t)/1280);
   for(let i=0;i<3;i++){
    stift.beginPath();stift.ellipse(w.x,w.y,4+p*98+5*i,3+p*64+4*i,0,0,Math.PI*2);
    stift.strokeStyle='rgba(255,255,255,'+.67*(1-p)+')';
    stift.lineWidth=2.4-i*.65;stift.stroke();
   }
  }
  takt=kreise.length?requestAnimationFrame(zeichnen):0;
 }
 function beruehren(e){
  const b=haus.pic.getBoundingClientRect(),x=e?(e.clientX-b.left)/b.width:.5,y=e?(e.clientY-b.top)/b.height:.5;
  if(wasser.hidden||griff!==null)return;
  if(ausschnitt){
   const {w,h,d}=ausschnitt,k=Math.max(b.width/w,b.height/h);
   const i=Math.floor((x-.5)*b.width/k+w/2),j=Math.floor((y-.5)*b.height/k+h/2);
   if(i<0||i>=w||j<0||j>=h||d[4*(j*w+i)+3]<96)return;
  }else if(x<.112||x>.884||y<.126||y>.765)return;
  if(ruhig.matches){
   if(e?.type==='pointermove')return;
   beschriftung.textContent+=(beschriftung.textContent.includes(' · ✓')?'':' · ✓ '+t('Wasser berührt|Eau touchée|Acqua toccata|Water touched'));
   clearTimeout(ende);ende=setTimeout(()=>zeigen(false),1700);return;
  }
  const jetzt=performance.now();
  if(kreise.length&&jetzt-kreise[kreise.length-1].t<80)return;
  kreise.push({x:x*960,y:y*540,t:jetzt});
  if(!takt)zeichnen(jetzt);
 }
 let griff=null;
 haus.pic.addEventListener('pointerdown',e=>{
  if(trennlinie.hidden||!e.isPrimary||e.button!==0)return;
  const k=trennlinie.getBoundingClientRect();
  if(Math.abs(e.clientX-k.left)>23)return;
  griff=e.pointerId;haus.pic.setPointerCapture(griff);
 });
 haus.pic.addEventListener('pointermove',e=>{
  if(griff!==e.pointerId||trennlinie.hidden)return;
  const b=haus.pic.getBoundingClientRect();
  teilung=Math.max(1,Math.min(99,Math.round(100*(e.clientX-b.left)/b.width)));
  zeigen(true,false);
 });
 haus.pic.addEventListener('lostpointercapture',()=>{griff=null});
 haus.pic.addEventListener('pointermove',beruehren);
 haus.pic.addEventListener('pointerdown',beruehren);
 haus.pic.addEventListener('click',e=>{if(!e.detail)beruehren()});
 haus.pic.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();beruehren()}};
 const spruenge=node('div',haus.left,'','spruenge');
 node('h4',spruenge,t('Im Film ansehen|Revoir dans le film|Rivedi nel film|Jump to a scene'));
 const liste=node('div',spruenge,'','phasen');
 for(const [nr,wert,wort] of [
  [0,215,'Aushub|Excavation|Scavo|Excavation'],[0,503,'Rohbecken|Structure|Struttura|Pool shell'],
  [0,877,'Füllung|Remplissage|Riempimento|Filling'],[0,1000,'Abendlicht|Soirée|Sera|Dusk'],
  [1,711,'Technik im Detail|Détail technique|Dettaglio tecnico|Equipment detail']
 ]){
  knopf(liste,t(wort),()=>{fuehrung.filmziel(nr,wert/1000);el('progress').focus({preventScroll:true})});
 }
 const form=el('controls');
 const art=feld('Becken|Bassin|Vasca|Pool','Fertigbecken,Beton|Monobloc,Béton|Prefabbricata,Calcestruzzo|Prefabricated,Concrete');
 const flaeche=feld('Wasserfläche|Surface de l’eau|Superficie dell’acqua|Water surface',['24 m²','32 m²','40 m²']);
 const ausstattung=feld('Ausstattung|Équipement|Dotazione|Equipment','Basis,Beleuchtung,Beleuchtung und Heizung|Base,Éclairage,Éclairage et chauffage|Base,Illuminazione,Illuminazione e riscaldamento|Standard,Lighting,Lighting and heating');
 const termin=filmtermin({feld,t,sprache,tagwort,zeitwort,aenderung:()=>rechnen()});
 const summen=node('dl',el('plan').querySelector('.group'),'','kosten');
 const positionen=[art,flaeche,ausstattung].map(()=>[node('dt',summen),node('dd',summen)]);
 const total=el('summary'),info=el('result'),fragen=el('ask');
 const tarif=x=>'CHF '+x.toLocaleString('de-CH');
 const felder=[art,flaeche,ausstattung];
 const code=()=>[...felder.map(s=>s.selectedIndex+1),termin.wert()].join('-');
 const modell=()=>felder.map(s=>s.selectedIndex);
 const positionenFuer=([a,f,p])=>[grund[a],stufe*f,pakete[p]];
 const begriffe=wahl=>wahl.map((n,i)=>felder[i].options[n].text);
 const summe=werte=>werte.reduce((betrag,x)=>betrag+x,0);
 let basis=null;
 const zustand={
  ergaenzen(h){
   const b=adresse();
   return h+(!h.startsWith('#becken-')&&b!=='0-0-0'?'~b'+b:'')+
    (!h.startsWith('#pool-')&&geplant?'~p'+code():'')+(basis?'~m'+basis.join('-'):'');
  },
  lesen(h){
   const [ziel,...rest]=h.split(/~(?=[bpm])/);
   const werte=b=>rest.find(e=>e.startsWith(b))?.slice(1).split('-').map(Number);
   basis=werte('m')||null;
   if(!ziel.startsWith('#becken-')){
    [zeit,farbe,teilung]=werte('b')||[0,0,0];
    zeigen(false);
   }
   const plan=werte('p');
   geplant=!!plan||ziel.startsWith('#pool-');
   if(plan)setzen(...plan);
   else if(!geplant){
    for(const feld of felder)feld.selectedIndex=0;
    termin.anfang();rechnen(false);
   }
   return ziel;
  }
 };
 function setzen(a,f,p,d,u){
  art.selectedIndex=a-1;flaeche.selectedIndex=f-1;ausstattung.selectedIndex=p-1;
  termin.setzen(d,u);rechnen(false);
 }
 const vergleichspreis=node('div',form,'','vergleichspreis');
 form.insertBefore(vergleichspreis,fragen);
 const kosteninfo=node('p',vergleichspreis,'','abstand');
 kosteninfo.setAttribute('aria-live','polite');
 const tasten=node('div',vergleichspreis);
 const merken=knopf(tasten,t('Variante merken|Retenir cette variante|Salva variante|Save option'),()=>{
  basis=modell();rechnen();tauschen.focus({preventScroll:true});
 });
 merken.className='merken';
 const tauschen=knopf(tasten,t('Varianten tauschen|Permuter les variantes|Scambia varianti|Swap options'),()=>{
  if(!basis)return;
  const bisher=modell();
  felder.forEach((s,i)=>s.selectedIndex=basis[i]);
  basis=bisher;rechnen();
 });
 tauschen.className='tauschen';
 const loeschen=knopf(tasten,t('Vergleich beenden|Fermer la comparaison|Chiudi confronto|End comparison'),()=>{
  basis=null;rechnen();merken.focus({preventScroll:true});
 });
 loeschen.className='loeschen';
 function vergleichen(betrag){
  merken.hidden=!!basis;
  tauschen.hidden=loeschen.hidden=kosteninfo.hidden=!basis;
  if(!basis){kosteninfo.textContent='';return}
  const preis=summe(positionenFuer(basis)),delta=betrag-preis;
  const wert=delta?(delta>0?'+ ':'− ')+tarif(Math.abs(delta)):t('gleicher Preis|même prix|stesso prezzo|same price');
  kosteninfo.textContent=t('Gemerkt|Variante retenue|Variante salvata|Saved')+' · '+begriffe(basis).join(' · ')+' · '+tarif(preis)+'\n'+
   t('Aktuelle Variante|Variante actuelle|Variante attuale|Current option')+' · '+begriffe(modell()).join(' · ')+' · '+tarif(betrag)+'\n'+
   t('Differenz|Écart|Differenza|Difference')+' · '+wert;
 }
 let auftrag;
 function rechnen(merken=true){
  termin.pruefen();
  const werte=positionenFuer(modell()),namen=begriffe(modell());
  positionen.forEach(([titel,wert],i)=>{
   titel.textContent=namen[i];
   wert.textContent=!werte[i]?t('Inbegriffen|Inclus|Incluso|Included'):(i?'+ ':'')+tarif(werte[i]);
  });
  const zeit=termin.text(),betrag=summe(werte);
  vergleichen(betrag);if(merken)geplant=true;
  info.textContent=zeit?'':termin.abgelaufen;
  fragen.disabled=!zeit;
  total.textContent=zeit?namen.join(' · ')+'\n'+zeit+'\n'+t('Musterpreis|Prix indicatif|Prezzo di esempio|Sample price')+' · '+tarif(betrag):'';
  cancelAnimationFrame(auftrag);
  if(merken)auftrag=requestAnimationFrame(()=>{
   const b=form.getBoundingClientRect();
   if(form.contains(document.activeElement)||(b.top<innerHeight*.65&&b.bottom>0))fuehrung.melden('#pool-'+code());
  });
 }
 form.onsubmit=e=>e.preventDefault();aktualisiere(()=>rechnen());
 rechnen(false);
 knopf(haus.left,t('Zur Musterrechnung|Voir le calcul|Vai al calcolo|Sample estimate'),()=>{
  fuehrung.vorOrt(el('plan'),'#pool-'+code());art.focus({preventScroll:true});
 }).className='rechnen';
 fuehrung.verbinden([
  {art:'becken',bereich:haus.left.parentNode,wert:adresse,setzen:(u,c,n)=>{zeit=u;farbe=c;teilung=n;zeigen(false)}},
  {art:'pool',bereich:el('plan'),wert:code,setzen}
 ],zustand);
 fragen.addEventListener('click',e=>{
  if(termin.pruefen())rechnen();
  if(!termin.text()){e.stopImmediatePropagation();e.preventDefault();termin.zeit.focus()}
 },true);
}
  acquaviva({t:o,el:s,bau:re,knopf:W,node:p,foto:se,feld:C,sprache:P,tagwort:Q,zeitwort:_,bilder:I,
    grund:[71000,91000],stufe:8500,pakete:[0,2350,9980],fuehrung,aktualisiere:fn=>{N=fn}});
  })();
