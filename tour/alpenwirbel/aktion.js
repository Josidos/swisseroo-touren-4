"use strict";(()=>{const{n:F,tracks:l,img:B}=DATA,w=Math.max(0,["de","fr","it","en"].indexOf(new URLSearchParams(location.search).get("l"))),n=e=>e.includes("|")?e.split("|")[w]:e,s=e=>document.getElementById(e),c=(e,t,i="",a="")=>{const r=document.createElement(e);return a&&(r.className=a),r.textContent=i,t.append(r),r},O=(e,t,i)=>{const a=c("button",e,t);return a.type="button",a.onclick=i,a},p=(e,t)=>s(e).textContent=n(t),N=e=>"CHF "+Math.round(e).toLocaleString("de-CH"),y=e=>String(e).padStart(2,"0"),W=n("Auswahl|S\xE9lection|Selezione|Explore"),U=n("Muster|Exemple|Esempio|Demo"),ve=n("Datum|Date|Data|Date"),be=n("Uhrzeit|Heure|Ora|Time"),J=n("Zum Anfang|Au d\xE9but|All\u2019inizio|Back to top"),xe=n("Vorher|Avant|Prima|Before"),ke=n("Nachher|Apr\xE8s|Dopo|After"),X=n("Anfrage|Demande|Richiesta|Enquiry"),Z=()=>parent.document.getElementById("anfrage").click();document.documentElement.lang=["de-CH","fr","it","en"][w];document.body.style.setProperty("--tone",DATA.tone);p("genre",DATA.topic[w]);p("type",DATA.title);p("sub",DATA.txt);p("stitle",DATA.topic[w]);p("hop",W+" \u2193");p("top","\u2191 "+J);const o=s("clip"),g=s("progress"),Q=document.querySelector(".sticky"),D=s("film"),H=s("still"),E=s("play"),Ae=matchMedia("(prefers-reduced-motion: reduce)").matches;let d=-1,k=0,v=!1,f=0;let C=!1,z=0;
  let suchziel=-1,suchlauf=0,auftrag=0,zuletzt=-Infinity,abnahme=0;
  const bildnummer=zeit=>Math.floor(zeit*25+1e-6);
  function parkprozent(){
   if(f<.995||f>=1)return Math.round(f*100);
   return (Math.min(999,Math.round(f*1000))/10).toFixed(1).replace('.',w===1||w===2?',':'.');
  }
  // Die drei gewählten Attraktionen bekommen das Originalbild der Zielzeit.
  // Auch ein noch nicht angesprungener Decoder zeigt so keine andere Szene.
  const parkframes=[0,101,65,69];
  let standzeit=0,vorlauf=false;
  function parkbild(i,anteil){
   const nr=parkframes[i];
   if(!v&&nr&&Math.floor(anteil*l[i].count+1e-6)===nr){
    const bild='./klein/ziel'+i+'.webp';
    standzeit=nr/25;vorlauf=false;
    if(H.getAttribute('src')!==bild)H.src=bild;
    o.style.opacity='0';
   }else if(standzeit){
    standzeit=0;o.style.opacity='';
    H.src='./'+l[i].cover;
   }
  }
  function parkstart(){
   if(!standzeit||!v||o.seeking)return;
   if(o.currentTime<standzeit-.04&&!vorlauf){
    vorlauf=true;o.currentTime=standzeit;return;
   }
   standzeit=0;
   o.style.opacity='';
  }
  o.addEventListener('playing',parkstart);
  o.addEventListener('seeked',parkstart);
  function parkposition(zeit){
   // Einzelne Decoder verändern die Position nochmals NACH seeked.
   // Das gewählte Bild einmal nachprüfen, ohne laufende Eingaben zu stören.
   if(zeit!==suchziel)clearTimeout(abnahme);
   if(zeit!==suchziel){clearTimeout(auftrag);auftrag=0;suchziel=zeit;suchlauf=0}
   if(swBuffer&&o.readyState<2&&zeit>0){
    // Der Metadatenabruf allein liefert auf WebKit noch kein suchbares Bild.
    o.preload="auto";return;
   }
   const setzen=()=>{
    auftrag=0;
    if(v||zeit!==suchziel||o.readyState<1||suchlauf>=2)return;
    if(bildnummer(o.currentTime)===bildnummer(zeit))return;
    suchlauf++;o.currentTime=zeit;
    if(swBuffer&&suchlauf===1){
     clearTimeout(abnahme);
     abnahme=setTimeout(()=>{if(!o.seeking)setzen()},180);
    }
   };
   if(!auftrag){
    // Nur bei schneller Folge zusammenfassen. Ein einzelner Sprung kann
    // bei bereitstehendem ersten Bild sofort an den Decoder gehen.
    const jetzt=performance.now(),folge=jetzt-zuletzt<110;
    zuletzt=jetzt;
    if(swBuffer&&(folge||o.seeking))auftrag=setTimeout(setzen,65);
    else setzen();
   }
  }
  const fuehrung=filmsteuerung({
   projekt:"alpenwirbel",erlaubt:/^(?:#film-[1-4](?:~(?:[1-9]\d{0,2}|1000))?|#park-(?:[89]\d|1\d\d|200)-[1-8]|#pass-[1-3]-(?:\d|1[0-2]))(?:!p[1-3]-(?:\d|1[0-2]))?(?:!r(?:[89]\d|1\d\d|200)-[1-8])?$/,t:n,el:s,btn:O,tracks:l,
   v:o,bar:g,lead:Q,frame:D,still:H,stop:x,start:q,jump:S,setTrack:b,
   lesen:()=>({track:d,live:v,current:f,desired:k}),anker:()=>z=scrollY,
   original:()=>Z(),speicher:()=>swBuffer,quelle:swSource
  });
  function filmsteuerung({projekt,erlaubt,t,el,btn,tracks,v,bar,lead,frame,still,stop,start,jump,setTrack,lesen,anker,original,speicher,quelle}){
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 const urspruenge=[location.origin,'https://swisseroo.ch','https://www.swisseroo.ch'];
 const ref=document.referrer?new URL(document.referrer).origin:'';
 let ziel=urspruenge.includes(ref)?ref:location.origin;
 let eigeneWahl=false,ort='',folge=0,bereit=false,abgleich=0,sperre=false,letzteZeit=0;
 const gueltig=h=>typeof h==='string'&&(h===''||erlaubt.test(h));
 const ruhe=()=>sperre||performance.now()<abgleich;
 let parkfrist=0,parkmeldung,entwurf;const melden=(h,wahl=false)=>{if(bereit&&!sperre)h=entwurf.ergaenzen(h);
  if(!bereit||sperre||h===ort||!gueltig(h))return;
  ort=h;eigeneWahl=true;
  
   clearTimeout(parkmeldung);
   const nummer=folge;
   const sende=()=>{
    if(h!==ort||nummer!==folge||parent===window)return;
    parkfrist=performance.now()+170;
    parent.postMessage({projekt,ort,folge,wahl},ziel);
   };
   const rest=parkfrist-performance.now();
   if(!wahl&&h.startsWith('#park-')&&rest>0)parkmeldung=setTimeout(sende,rest);
   else sende();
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
  erneut.hidden=true;quelle(v,datei(lesen().track));start();
 });
 erneut.className='nochmal';erneut.hidden=true;
 let laden;
 function fehler(){
  clearTimeout(laden);stop();hinweis.textContent='';erneut.hidden=false;
 }
 function warte(){
  clearTimeout(laden);
  if(v.error)return;
  erneut.hidden=true;
  const {live,desired}=lesen();
  if(!v.seeking&&(v.readyState>=(live?3:2)||(!live&&!desired))){hinweis.textContent='';return}
  laden=setTimeout(()=>{
   if(!v.error&&(v.seeking||v.readyState<(lesen().live?3:2)))
    hinweis.textContent=t('Film lädt …|Chargement …|Caricamento …|Loading …');
  },200);
 }
 for(const typ of ['loadstart','seeking','seeked','playing','canplay','waiting','pause','loadeddata','stalled'])v.addEventListener(typ,warte);
 still.addEventListener('error',()=>{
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
 });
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
   clearTimeout(parkmeldung);bereit=false;ort=h;h=entwurf.lesen(h);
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
    if(!bereit||ruhe()||!frame.offsetHeight||!innerHeight||scrollY<=frame.offsetHeight-innerHeight+2)return;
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
   if(Number.isSafeInteger(d.pruefung)){if(!frame.offsetHeight||!innerHeight||!innerWidth)return;parent.postMessage({projekt,antwort:d.pruefung},ziel);return}
   if(gueltig(d.setzen)){
    if(d.folge===folge&&(eigeneWahl||lesen().live||d.setzen===ort))return;
    eigeneWahl=false;folge=d.folge;setzen(d.setzen);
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
 const steuerung={datei,ruhe,fehler,filmziel,fortschritt,vorOrt,melden,verbinden};
 return steuerung;
}
  
const _=l.map((e,t)=>O(s("chapters"),n(e.label),()=>{fuehrung.filmziel(t)}));function A(e){f=Math.min(1,Math.max(0,e)),g.value=1e3*f,s("counter").textContent=y(d+1)+" / "+y(l.length)+" \xB7 "+parkprozent()+" %";let t=l[d],i=t.stops.length?t.stops:[0,t.count-1],a=i.filter(h=>h<=Math.min(t.count-1,Math.floor(f*t.count+1e-6))).length,r=n(t.label)+" \xB7 "+y(a)+" / "+y(i.length);F===35&&(r+=" \xB7 "+y(Math.floor(f*(t.count-1)/25))+" s"),F===37&&d===0&&(r=n("Woche|Semaine|Settimana|Week")+" "+a),s("step").textContent=r,g.setAttribute("aria-valuetext",r+" \xB7 "+parkprozent()+" %"),Q.classList.toggle("compact",v||f>.035||d>0);fuehrung.fortschritt()}function T(){if(v||o.readyState<1||!Number.isFinite(o.duration))return;const e=Math.max(0,Math.min(o.duration-.025,k*o.duration));const nr=Math.min(l[d].count-1,bildnummer(e));
   parkposition(e===0?0:nr===l[d].count-1?o.duration-.025:swBuffer?(nr+.04)/25:Math.max((nr+.04)/25,Math.min(e,(nr+.80)/25)))}function b(e,t=0){if(d!==e){d=e;const i=l[e];H.src="./"+i.cover,H.alt=n(i.label),o.poster="./"+i.cover,_.forEach((a,r)=>a.setAttribute("aria-pressed",r===e)),o.classList.remove("ready"),swSource(o,fuehrung.datei(e)),o.setAttribute("aria-label",n(i.label)),s("nr").textContent=y(e+1)+" / "+y(l.length)}k=t,A(t),parkbild(e,t),T()}let swLocal='',swRequest=null;
const swBuffer=(navigator.vendor.startsWith('Apple')||(/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent)))&&location.protocol!=='file:';
function swSource(m,url,puffern=false){
 const playButton=document.getElementById('play');
 if(swRequest)swRequest.abort();
 if(swLocal){URL.revokeObjectURL(swLocal);swLocal=''}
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
 const movie=o;
 movie.muted=true;movie.defaultMuted=true;movie.playsInline=true;
 const coast=()=>{swQuiet=performance.now()+410};
 addEventListener('resize',coast,{passive:true});
 const wake=()=>{swQuiet=0};
 for(const name of ['wheel','touchmove','keydown','pointerdown'])addEventListener(name,wake,{passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){swResume=v&&!movie.ended;if(swResume)movie.pause()}
  else if(swResume&&v&&!movie.ended){swResume=false;const t=swEpoch;movie.play().catch(()=>{if(t===swEpoch)x()})}
 });
 movie.addEventListener('pause',()=>{if(document.hidden||movie.ended||!movie.paused||!swActive())return;
  const epoch=swEpoch;
  setTimeout(()=>{if(epoch!==swEpoch||document.hidden||movie.ended||!movie.paused||!swActive())return;movie.play().catch(()=>{if(epoch===swEpoch)x()})},230);
 });
 function swActive(){return v}
}
function x(){swEpoch++;swResume=false;const lief=v;
v=!1;o.pause();
if(lief&&!o.ended&&!o.seeking&&o.readyState>=1&&Number.isFinite(o.duration)&&o.duration>0){
 k=f=Math.max(0,Math.min(1,o.currentTime/o.duration));
}
clearTimeout(auftrag);auftrag=0;suchziel=-1;
E.textContent="\u25B6\uFE0E "+n("Start|Lecture|Avvia|Play"),A(f)}async function q(){
   // Beim letzten Bild bis zum Kapitelwechsel weiterlaufen. Ein explizit
   // gewählter Endwert von 1000 startet hingegen das gleiche Kapitel neu.
   clearTimeout(auftrag);auftrag=0;
   let zurueck=false;
   if(f<1&&Math.floor(f*l[d].count+1e-6)>=l[d].count-1){
    if(d+1===l.length){fuehrung.filmziel(d,1,false);return}
    fuehrung.filmziel(d+1,0,false);
   }else if(f>=1){
    k=0;A(0);
    if(o.error||o.readyState<1)swSource(o,fuehrung.datei(d));
    else{zurueck=swBuffer;o.currentTime=0}
   }else if(standzeit&&o.readyState>=1&&Math.abs(o.currentTime-standzeit)>.04)o.currentTime=standzeit;
   else if(suchziel>=0&&o.readyState>=1&&bildnummer(o.currentTime)!==bildnummer(suchziel))o.currentTime=suchziel;
   E.textContent="\u2161 "+n("Pause|Pause|Pausa|Pause"),v=!0,A(f);const ticket=++swEpoch;
if(o.swReady)await o.swReady;
   // Ein unmittelbares play() am Endanschlag übernimmt in WebKit
   // bisweilen noch die alte Endzeit und überspringt das ganze Kapitel.
   if(zurueck){
    if(o.seeking)await new Promise(fertig=>{
     const weiter=()=>{clearTimeout(frist);o.removeEventListener('seeked',weiter);fertig()};
     const frist=setTimeout(weiter,420);
     o.addEventListener('seeked',weiter);
    });
    if(ticket!==swEpoch||!v)return;
    if(o.seeking||o.ended||o.currentTime>.1)swSource(o,fuehrung.datei(d));
   }
if(ticket!==swEpoch||!v)return;

swQuiet=performance.now()+180;
try{await o.play()}catch(err){if(v&&ticket===swEpoch){if(err.name==="AbortError"&&document.visibilityState==="visible"){try{await o.play();return}catch{}}
if(ticket===swEpoch)x()}}}function S(e){x(),scrollTo({top:Math.ceil(Math.min(1,e)*(D.offsetHeight-innerHeight)),behavior:"instant"}),z=scrollY}E.onclick=()=>v?x():q();o.oncanplay=T;o.onloadedmetadata=()=>{suchziel=-1;T()};o.onseeked=()=>{o.classList.add("ready"),T()};o.onloadeddata=()=>{o.classList.add("ready"),T()};o.ontimeupdate=()=>{v&&o.duration&&(k=o.currentTime/o.duration,A(k))};o.onended=()=>{if(!v)return;if(d<l.length-1){let e=d+1;S(e/l.length),b(e),q()}else k=1,x(),A(1)};g.setAttribute("aria-label",n("Filmposition|Position du film|Posizione del film|Film position"));g.oninput=()=>{let e=g.value/1e3,t=d;fuehrung.filmziel(t,e,false)};s("hop").onclick=()=>{fuehrung.auswahl()};s("top").onclick=()=>{fuehrung.filmziel(0);E.focus({preventScroll:true})};const $=e=>{let t=Math.min(l.length-1,Math.max(0,d+e));fuehrung.filmziel(t)};addEventListener("keydown",e=>{e.target.matches("input,select,button,textarea")||scrollY>D.offsetHeight-innerHeight+10||s("light").open||[" ","ArrowRight","ArrowLeft"].includes(e.key)&&(e.preventDefault(),e.key===" "?E.click():l.length>1?$(e.key==="ArrowRight"?1:-1):(g.value=+g.value+(e.key==="ArrowRight"?50:-50),g.dispatchEvent(new Event("input"))))});function G(){if(C=!1,fuehrung.ruhe()||(v&&(performance.now()<swQuiet||Math.abs(scrollY-z)<4))||Math.abs(scrollY-z)<1)return;let e=Math.min(1,scrollY/Math.max(1,D.offsetHeight-innerHeight));z=scrollY,v&&x();let t=Math.min(l.length-1,Math.max(0,Math.floor(e*l.length)));b(t,Math.min(1,Math.max(0,e*l.length-t)))}addEventListener("scroll",()=>{C||(requestAnimationFrame(G),C=!0)},{passive:!0});D.style.height=100+Math.min(620,Math.max(160,l.length*144))+"svh";b(0);x();G();function ee(e,t=""){const i=c("article",s("scenes"),"","block"),a=c("div",i),r=c("div",i,"","panel");c("h3",a,n(e)),t&&c("p",a,n(t));const h=c("div",a,"","choices"),u=c("div",r,"","picture");return{left:a,right:r,choices:h,pic:u,title:n(e)}}function te(e,t,i){const a=c("img",e);return a.alt=i,a.src=typeof t=="string"?t:B[t],a.loading="lazy",a}function ne(e,t,i,a,r,h,u=1){const m=c("input",e);return Object.assign(m,{type:"range",min:t,max:i,step:u,value:a}),m.setAttribute("aria-label",r),m.oninput=()=>h(+m.value),m.oninput(),m}function ie(e,t,i,a=0){const r=t.map((u,m)=>O(e,u,()=>h(m)));function h(u){r.forEach((m,K)=>m.setAttribute("aria-pressed",u===K)),i(u,t[u])}return h(a),r}const ae=n("Keine Buchung oder Zahlung. Ihre Eingaben bleiben auf dieser Seite. \xDCber \xABAnfrage\xBB \xF6ffnen Sie den Kontakt.|Aucune r\xE9servation ni paiement. Les donn\xE9es restent sur cette page. Le bouton \xAB Demande \xBB ouvre le contact.|Nessuna prenotazione o pagamento. I dati restano su questa pagina. \xABRichiesta\xBB apre il contatto.|No booking or payment takes place. Your entries remain on this page. Enquiry opens the contact option.");p("sample",U+" \xB7 Swisseroo");p("hint",ae);p("calc","Musterrechnung|Exemple de calcul|Esempio di calcolo|Sample estimate");p("ask",X+" \u2197\uFE0E");const re=s("controls"),oe=s("fields"),se=s("summary");let L=()=>{};re.onsubmit=e=>{e.preventDefault(),Z()};function V(e,t,i="select"){const a=c("label",oe,n(e)),r=c(i==="select"?"select":"input",a);return i==="select"?(Array.isArray(t)?t:n(t).split(",")).forEach((h,u)=>r.add(new Option(h,""+u))):(r.type=i,Object.assign(r,t)),r.oninput=r.onchange=()=>L(),r}function le(e,t,i,a){return V(e,{min:t,max:i,value:a},"number")}const ce=e=>Math.min(+e.max,Math.max(+e.min,+e.value||0)),ue=e=>e.selectedIndex;const de=n("Musterpreis|Prix indicatif|Prezzo di esempio|Sample price"),Me=n("Fahrzeug|V\xE9hicule|Veicolo|Vehicle"),Se=n("Limousine,Kombi,Gel\xE4ndewagen|Berline,Break,4\xD74|Berlina,Familiare,Fuoristrada|Saloon,Estate,SUV"),pe=n("Paket|Formule|Pacchetto|Package"),he=(e,t="")=>se.textContent=(t?t+" \xB7 ":"")+N(e);const P=ee("Attraktionen|Attractions|Attrazioni|Rides","Die Gr\xF6ssen dienen nur zur Demonstration des Filters.|Les tailles servent uniquement \xE0 illustrer le filtre.|Le altezze servono solo a mostrare il filtro.|Heights are for demonstrating the filter only."),j=n("Looping,R\xF6hrenrutsche,Holzachterbahn,Kettenkarussell,Str\xF6mungskanal,Riesenrad,Wildwasser,Kinderbahn|Grand huit,Toboggan,Montagnes russes,Chaises volantes,Rivi\xE8re calme,Grande roue,Rapides,Petit train|Giro della morte,Scivolo,Montagne russe,Giostra,Fiume lento,Ruota panoramica,Rapide,Trenino|Loop coaster,Tube slide,Wooden coaster,Swings,Lazy river,Ferris wheel,Rapids,Mini coaster").split(","),M=[138,122,133,122,0,0,107,92];
p("calc","Musterkarten|Billets de d\xE9monstration|Biglietti di esempio|Sample tickets");const ge=V(pe,"Tageskarte,Tageskarte Plus,Saisonkarte|Journ\xE9e,Journ\xE9e Plus,Saison|Giornaliero,Giornaliero Plus,Stagionale|Day pass,Day pass Plus,Season pass"),ye=le("Personen|Personnes|Persone|People",1,12,2);
  function alpenwirbel({t,el,knopf,bau,namen,grenzen,bild,fotos,regler,paket,zahl,lang,preis,ansaetze,fuehrung,aktualisiere}){
 const lokal=['de-CH','fr-CH','it-CH','en-GB'][lang];
 const schluessel='swisseroo:alpenwirbel:auswahl';
 let alt={},speicher=true;
 try{alt=JSON.parse(sessionStorage.getItem(schluessel))||{}}catch{speicher=false}
 const ganz=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 const hinweis=(ort,art,klasse,inhalt='')=>{
  const e=document.createElement(art);e.className=klasse;e.textContent=inhalt;ort.append(e);return e;
 };
 const befund=[
  'Rote Achterbahnschienen im Gegenlicht|Rails rouges du grand huit à contre-jour|Binari rossi delle montagne russe in controluce|Red roller coaster track against the sun',
  'Blaue Rutschen zwischen Palmen|Toboggans bleus entre les palmiers|Scivoli blu tra le palme|Blue water slides between palm trees',
  'Wagen auf einer Holzbahn am Waldrand|Wagon sur un circuit en bois en lisière de forêt|Vagone su una pista in legno al margine del bosco|Cars on a wooden track at the edge of the forest',
  'Schaukeln hoch über dem See bei Sonnenuntergang|Balançoires au-dessus du lac au coucher du soleil|Seggiolini sospesi sul lago al tramonto|Swings high above the lake at sunset',
  'Bunte Schwimmringe im Wasserkanal|Bouées colorées dans le canal|Salvagenti colorati nel canale|Colourful inflatable rings on the water',
  'Beleuchtetes Riesenrad mit Spiegelung im Wasser|Grande roue éclairée et reflets sur le lac|Ruota panoramica illuminata e riflessa sul lago|Illuminated Ferris wheel reflected in the lake',
  'Rundes Boot mit einer Gruppe im Wildwasser|Bouée de groupe au milieu des rapides|Gruppo su un gommone circolare tra le rapide|Group in a circular raft in the rapids',
  'Kinder in gelben und blauen Wagen|Enfants dans des wagons jaunes et bleus|Bambini su vagoni gialli e blu|Children in yellow and blue cars'
 ].map(t);
 const filme={0:[1,101],1:[2,65],5:[3,69]};
 const minimum=i=>grenzen[i]?'≥ '+grenzen[i]+' cm':t('Alle Grössen|Toutes tailles|Tutte le altezze|All heights');
 const motiv=bild(bau.pic,0,befund[0]);
 const beschreibung=hinweis(bau.right,'output','values');
 const zahltext=hinweis(bau.left,'p','parkstand');
 const spiel=knopf(bau.right,t('Im Film zeigen|Voir dans le film|Vedi nel film|Show in film'),()=>{
  const ziel=filme[fahrt];if(!ziel)return;
  fuehrung.filmziel(ziel[0],ziel[1]/DATA.tracks[ziel[0]].count);
  el('play').focus({preventScroll:true});
 });
 spiel.className='rechnen filmsprung';
 let cm=ganz(alt.cm,80,200)?alt.cm:145,fahrt=ganz(alt.fahrt,0,7)?alt.fahrt:0;
 const aktuelleFahrt=()=>cm+'-'+(fahrt+1);
 const tasten=namen.map((name,i)=>knopf(bau.choices,name,()=>setzen(cm,i,true)));
 const hoehe=regler(bau.left,80,200,cm,t('Körpergrösse|Taille|Altezza|Height'),()=>{});
 hoehe.autocomplete='off';hoehe.id='koerper';
 const vergleich=document.createElement('details');vergleich.className='alleFahrten';bau.left.append(vergleich);
 hinweis(vergleich,'summary','',t('Alle acht vergleichen|Comparer les huit attractions|Confronta le otto attrazioni|Compare all eight rides'));
 const liste=hinweis(vergleich,'ul','fahrten');
 // Die Zahl der sichtbaren Tasten darf den laufenden Regler nicht verschieben.
 bau.choices.before(zahltext,hoehe,vergleich);
 const reihen=namen.map((name,i)=>{
  const li=hinweis(liste,'li','');
  const waehlen=knopf(li,name,()=>{
   // Zum Prüfen einer noch gesperrten Fahrt den Beispielwert nur
   // nach ausdrücklicher Wahl der angezeigten Mindestgrösse ändern.
   setzen(Math.max(cm,grenzen[i]),i,true);
   vergleich.open=false;
   tasten[i].focus({preventScroll:true});
   tasten[i].scrollIntoView({block:'nearest',behavior:'instant'});
  });
  return {waehlen,text:hinweis(li,'span','abstand')};
 });
 const karten=()=>paket.selectedIndex+1+'-'+(gueltig()?zahl.valueAsNumber:0);
 function merken(){
  try{sessionStorage.setItem(schluessel,JSON.stringify({cm,fahrt,art:paket.selectedIndex,personen:gueltig()?zahl.valueAsNumber:0}))}catch{speicher=false}
 }
 function setzen(neu,index,wahl=false){
  cm=neu;hoehe.value=cm;
  fahrt=grenzen[index]<=cm?index:grenzen.findIndex(wert=>wert<=cm);
  let anzahl=0;
  tasten.forEach((taste,i)=>{
   const fehlt=grenzen[i]-cm;
   taste.hidden=fehlt>0;
   taste.setAttribute('aria-pressed',String(i===fahrt));
   if(!taste.hidden)anzahl++;
   const extra=fehlt>0?' · '+t('noch |encore |mancano |needs ')+fehlt+' cm':'';
   const {waehlen,text}=reihen[i];
   text.textContent=minimum(i)+extra;
   waehlen.textContent=namen[i]+(fehlt>0?' · '+t('mit |avec |con |at ')+grenzen[i]+' cm':'');
   text.parentNode.classList.toggle('erreicht',fehlt<=0);
  });
  const status=cm+' cm · '+anzahl+' '+t('von|sur|su|of')+' 8';
  zahltext.textContent=status;
  hoehe.setAttribute('aria-valuetext',status);
  motiv.alt=namen[fahrt]+' · '+befund[fahrt];
  if(motiv.getAttribute('src')!==fotos[fahrt])motiv.src=fotos[fahrt];
  beschreibung.textContent=namen[fahrt]+' · '+minimum(fahrt);
  spiel.hidden=!filme[fahrt];
  merken();fuehrung.melden('#park-'+aktuelleFahrt(),wahl);
 }
 hoehe.oninput=()=>setzen(+hoehe.value,fahrt);
 const geld=x=>'CHF '+x.toLocaleString(lokal);
 const ursprung=el('summary');
 const meldung=hinweis(zahl.parentNode,'span','grenze');
 meldung.id='personenhinweis';meldung.setAttribute('role','status');
 zahl.setAttribute('aria-describedby',meldung.id);
 zahl.inputMode='numeric';zahl.step='1';zahl.required=true;
 el('progress').setAttribute('autocomplete','off');
 if(ganz(alt.art,0,2))paket.selectedIndex=alt.art;
 if(ganz(alt.personen,0,12))zahl.value=alt.personen||'';
 function gueltig(){return zahl.validity.valid&&ganz(zahl.valueAsNumber,1,12)}
 function rechnen(melden=true){
  const korrekt=gueltig(),tarif=ansaetze[paket.selectedIndex],anzahl=zahl.valueAsNumber;
  zahl.setAttribute('aria-invalid',String(!korrekt));
  meldung.textContent=korrekt?'':t('Ganze Zahl von 1 bis 12 eingeben.|Saisissez un nombre entier de 1 à 12.|Inserisca un numero intero da 1 a 12.|Enter a whole number from 1 to 12.');
  ursprung.hidden=!korrekt;
  ursprung.textContent=korrekt?paket.selectedOptions[0].text+' · '+anzahl+' × '+geld(tarif)+'\n'+preis+' · '+geld(tarif*anzahl):'';
  merken();
  knoepfe.forEach((taste,i)=>{
   const wert=geld(ansaetze[i]),summe=korrekt?anzahl+' × '+wert+' = '+geld(anzahl*ansaetze[i]):wert;
   taste.textContent=paket.options[i].text+' · '+summe.replaceAll('CHF ','CHF\u00a0');
  });
  if(melden)fuehrung.melden('#pass-'+karten());
 }
 el('controls').onsubmit=e=>e.preventDefault();
 const zumPlan=()=>{
  fuehrung.vorOrt(el('plan'),'#pass-'+karten());
  const eingabe=gueltig()?paket:zahl;
  eingabe.focus({preventScroll:true});
  eingabe.scrollIntoView({behavior:'instant',block:'nearest'});
 };
 const ziel=knopf(bau.left,t('Musterkarten vergleichen|Comparer les billets|Confronta i biglietti|Compare passes'),zumPlan);
 ziel.className='rechnen zumPlan';
 const direkt=knopf(el('chapters'),t('Karten|Billets|Biglietti|Passes'),zumPlan);
 direkt.id='direkt';
 const tarife=hinweis(el('plan').querySelector('.group'),'div','tarife');
 const knoepfe=ansaetze.map((preis,i)=>knopf(tarife,paket.options[i].text+' · '+geld(preis),()=>{
  paket.selectedIndex=i;auswahl();
  if(!gueltig())zahl.focus();
 }));
 function auswahl(){
  rechnen();
  knoepfe.forEach((e,j)=>e.setAttribute('aria-pressed',String(j===paket.selectedIndex)));
 }
 aktualisiere(auswahl);
 setzen(cm,fahrt);auswahl();
 fuehrung.verbinden([
  {art:'park',bereich:bau.left.parentNode,wert:aktuelleFahrt,setzen:(h,n)=>setzen(h,n-1)},
  {art:'pass',bereich:el('plan'),wert:karten,setzen:kartenLesen}
 ],{ergaenzen,lesen});
 function kartenLesen(p,n){
  paket.selectedIndex=p-1;zahl.value=n||'';auswahl();
 }
 function ergaenzen(h){
  // Bleibt die Sitzung gesperrt, muss ein Sprachwechsel auch die
  // zweite Auswahl mitnehmen. Es gibt nur die begrenzten Beispielwerte.
  if(speicher||!h)return h;
  if(!h.startsWith('#pass-')&&karten()!=='1-2')h+='!p'+karten();
  if(!h.startsWith('#park-')&&aktuelleFahrt()!=='145-1')h+='!r'+aktuelleFahrt();
  return h;
 }
 function lesen(h){
  const [ort,...werte]=h.split('!');
  for(const teil of werte){
   const [a,b]=teil.slice(1).split('-').map(Number);
   if(teil[0]==='r'&&!ort.startsWith('#park-'))setzen(a,b-1);
   if(teil[0]==='p'&&!ort.startsWith('#pass-'))kartenLesen(a,b);
  }
  return ort;
 }
}
  alpenwirbel({t:n,el:s,knopf:O,bau:P,namen:j,grenzen:M,bild:te,fotos:B,regler:ne,paket:ge,zahl:ye,
    lang:w,preis:de,ansaetze:[69,109,149],fuehrung,aktualisiere:fn=>{L=fn}});
  })();
