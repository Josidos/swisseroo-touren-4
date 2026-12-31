"use strict";(()=>{const{n:R,tracks:p,img:W}=DATA,L=Math.max(0,["de","fr","it","en"].indexOf(new URLSearchParams(location.search).get("l"))),o=e=>e.includes("|")?e.split("|")[L]:e,u=e=>document.getElementById(e),d=(e,t,a="",n="")=>{const i=document.createElement(e);return n&&(i.className=n),i.textContent=a,t.append(i),i},j=(e,t,a)=>{const n=d("button",e,t);return n.type="button",n.onclick=a,n},y=(e,t)=>u(e).textContent=o(t),X=e=>"CHF "+Math.round(e).toLocaleString("de-CH"),k=e=>String(e).padStart(2,"0"),J=o("Auswahl|S\xE9lection|Selezione|Explore"),Q=o("Muster|Exemple|Esempio|Demo"),_=o("Datum|Date|Data|Date"),$=o("Uhrzeit|Heure|Ora|Time"),ee=o("Zum Anfang|Au d\xE9but|All\u2019inizio|Back to top"),Y=o("Vorher|Avant|Prima|Before"),K=o("Nachher|Apr\xE8s|Dopo|After"),te=o("Anfrage|Demande|Richiesta|Enquiry"),ne=()=>parent.document.getElementById("anfrage").click();document.documentElement.lang=["de-CH","fr","it","en"][L];document.body.style.setProperty("--tone",DATA.tone);y("genre",DATA.topic[L]);y("type",DATA.title);y("sub",DATA.txt);y("stitle",DATA.topic[L]);y("hop",J+" \u2193");y("top","\u2191 "+ee);const s=u("clip"),x=u("progress"),ae=document.querySelector(".sticky"),T=u("film"),N=u("still"),z=u("play"),ie=matchMedia("(prefers-reduced-motion: reduce)").matches;let m=-1,P=0,A=!1,g=0;let I=!1,O=0;
  let sollzeit=-1,versuche=0,suchlauf=0,prueflauf=0;
  const bildnr=sek=>Math.floor(sek*25+1e-6);
  function bildzeit(zeit){
    if(zeit!==sollzeit){clearTimeout(suchlauf);suchlauf=0;sollzeit=zeit;versuche=0}
    const setzen=()=>{
      suchlauf=0;
      if(A||zeit!==sollzeit||s.readyState<1||versuche>=2)return;
      if(bildnr(s.currentTime)===bildnr(zeit)&&Math.abs(s.currentTime-zeit)<=(versuche ? .085 : .014))return;
      versuche++;s.currentTime=zeit;
      clearTimeout(prueflauf);
      if(swBuffer)prueflauf=setTimeout(()=>{
       // Auch nach seeked kann WebKit bereits das folgende Bild melden.
       const daneben=bildnr(s.currentTime)!==bildnr(zeit);
       if(!A&&zeit===sollzeit&&(s.seeking||daneben)&&s.readyState>=2&&versuche===1){
        versuche++;s.currentTime=zeit+.003;
       }
      },185);
    };
    // Unter WebKit schnell folgende Reglerwerte vor dem Dekodieren zusammenfassen.
    if(!suchlauf){if(swBuffer)suchlauf=setTimeout(setzen,150);else setzen()}
  }
  function prozent(){
    if(g<.995||g>=1)return Math.round(g*100);
    return (Math.min(999,Math.round(g*1000))/10).toFixed(1).replace('.',L===1||L===2?',':'.');
  }
  let pflegeschritt=()=>{};
  const fuehrung=filmsteuerung({
    projekt:"lac-brillant",erlaubt:/^(?:#film-1(?:~(?:[1-9]\d{0,2}|1000))?|#lack-(?:\d|[1-9]\d|100)|#wasser-[12]|#pflege-[1-3]{3})(?:~d[1-3]{3}-(?:\d|[1-9]\d|100)-[12]-[0-3]-\d{8}-[0-4])?$/,t:o,el:u,btn:j,tracks:p,
    v:s,bar:x,lead:ae,frame:T,still:N,stop:E,start:U,jump:F,setTrack:M,
    lesen:()=>({track:m,live:A,current:g,desired:P}),anker:()=>O=scrollY,
    original:()=>ne(),speicher:()=>swBuffer,quelle:swSource
  });
  function filmsteuerung({projekt,erlaubt,t,el,btn,tracks,v,bar,lead,frame,still,stop,start,jump,setTrack,lesen,anker,original,speicher,quelle}){
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 const urspruenge=[location.origin,'https://swisseroo.ch','https://www.swisseroo.ch'];
 const ref=document.referrer?new URL(document.referrer).origin:'';
 let ziel=urspruenge.includes(ref)?ref:location.origin;
 let eigeneWahl=false,ort='',folge=0,bereit=false,abgleich=0,sperre=false,letzteZeit=0;
 const gueltig=h=>typeof h==='string'&&(h===''||erlaubt.test(h));
 const ruhe=()=>sperre||performance.now()<abgleich;
 let entwurf;const melden=(h,wahl=false)=>{if(bereit&&!sperre)h=entwurf.ergaenzen(h);
  if(!bereit||sperre||h===ort||!gueltig(h))return;
  ort=h;eigeneWahl=true;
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
   bereit=false;ort=h;h=entwurf.lesen(h);
   if(!h||h.startsWith('#film-')){
    const [nr,wert]=h.slice(6).split('~');filmziel((+nr||1)-1,(+wert||0)/1000,false);
   }else{
    const station=szenen.find(s=>h.startsWith('#'+s.art+'-'));
    station.setzen(Number(h.split('-')[1]));vorOrt(station.bereich,h,false);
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
   if(d.lackzug&&d.folge===folge){
    const {x,y,w,h}=d.lackzug;
    if(![x,y,w,h,d.x].every(Number.isFinite)||Math.abs(innerWidth-w)>1||Math.abs(innerHeight-h)>1)return;
    const bild=el('scenes').querySelector('.block .picture');
    if(!bild?.contains(document.elementFromPoint(x,y)))return;
    const b=bild.getBoundingClientRect(),linie=el('scenes').querySelector('.block input');
    const anteil=Math.round((d.x-b.left)*100/b.width);
    if(+linie.value===anteil)return;
    linie.value=anteil;
    linie.dispatchEvent(new Event('input',{bubbles:true}));return;
   }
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
  
const re=p.map((e,t)=>j(u("chapters"),o(e.label),()=>{fuehrung.filmziel(t)}));function S(e){g=Math.min(1,Math.max(0,e)),x.value=1e3*g,u("counter").textContent=k(m+1)+" / "+k(p.length)+" \xB7 "+prozent()+" %";let t=p[m],a=t.stops.length?t.stops:[0,t.count-1],n=a.filter(r=>r<=Math.min(t.count-1,Math.floor(g*t.count+1e-6))).length,i=o(t.label)+" \xB7 "+k(n)+" / "+k(a.length);R===35&&(i+=" \xB7 "+k(Math.floor(g*(t.count-1)/25))+" s"),R===37&&m===0&&(i=o("Woche|Semaine|Settimana|Week")+" "+n),u("step").textContent=i,x.setAttribute("aria-valuetext",i+" \xB7 "+prozent()+" %"),ae.classList.toggle("compact",A||g>.035||m>0);pflegeschritt(n-1,x.getAttribute("aria-valuetext"));fuehrung.fortschritt()}function H(){if(A||s.readyState<1||!Number.isFinite(s.duration)||s.seeking&&!swBuffer)return;const e=Math.max(0,Math.min(s.duration-.025,P*s.duration));const nr=bildnr(e);
   bildzeit(e===0?0:nr===p[m].count-1?s.duration-.025:swBuffer?(nr+.04)/25:Math.min((nr+.74)/25,Math.max(e,(nr+.04)/25)))}function M(e,t=0){if(m!==e){m=e;const a=p[e];N.src="./"+a.cover,N.alt=o(a.label),s.poster="./"+a.cover,re.forEach((n,i)=>n.setAttribute("aria-pressed",i===e)),s.classList.remove("ready"),swSource(s,fuehrung.datei(e)),s.setAttribute("aria-label",o(a.label)),u("nr").textContent=k(e+1)+" / "+k(p.length)}P=t,S(t),H()}let swLocal='',swRequest=null;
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
 const movie=s;
 movie.muted=true;movie.defaultMuted=true;movie.playsInline=true;
 const coast=()=>{swQuiet=performance.now()+410};
 addEventListener('resize',coast,{passive:true});
 const wake=()=>{swQuiet=0};
 for(const name of ['wheel','touchmove','keydown','pointerdown'])addEventListener(name,wake,{passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){swResume=A&&!movie.ended;if(swResume)movie.pause()}
  else if(swResume&&A&&!movie.ended){swResume=false;const t=swEpoch;movie.play().catch(()=>{if(t===swEpoch)E()})}
 });
 movie.addEventListener('pause',()=>{if(document.hidden||movie.ended||!movie.paused||!swActive())return;
  const epoch=swEpoch;
  setTimeout(()=>{if(epoch!==swEpoch||document.hidden||movie.ended||!movie.paused||!swActive())return;movie.play().catch(()=>{if(epoch===swEpoch)E()})},230);
 });
 function swActive(){return A}
}
function E(){swEpoch++;swResume=false;const lief=A;A=!1;s.pause();
   if(lief&&!s.ended&&!s.seeking&&s.readyState>=1&&Number.isFinite(s.duration)&&s.duration>0)
    P=g=Math.max(0,Math.min(1,s.currentTime/s.duration));
   clearTimeout(suchlauf);suchlauf=0;sollzeit=-1;
   z.textContent="\u25B6\uFE0E "+o("Start|Lecture|Avvia|Play"),S(g)}async function U(){
   if(g>=.997&&g<1){fuehrung.filmziel(m,1,false);return}
   if(g>=1){
    P=0;S(0);
    if(swBuffer)swSource(s,fuehrung.datei(m));else s.currentTime=0;
   }
   z.textContent="\u2161 "+o("Pause|Pause|Pausa|Pause"),A=!0,S(g);const ticket=++swEpoch;
if(s.swReady)await s.swReady;
if(ticket!==swEpoch||!A)return;

swQuiet=performance.now()+180;
try{await s.play()}catch(err){if(A&&ticket===swEpoch){if(err.name==="AbortError"&&document.visibilityState==="visible"){try{await s.play();return}catch{}}
if(ticket===swEpoch)E()}}}function F(e){E(),scrollTo({top:Math.ceil(Math.min(1,e)*(T.offsetHeight-innerHeight)),behavior:"instant"}),O=scrollY}z.onclick=()=>A?E():U();s.oncanplay=H;s.onloadedmetadata=()=>{sollzeit=-1;H()};s.onseeked=()=>{s.classList.add("ready"),H()};s.onloadeddata=()=>{s.classList.add("ready"),H()};s.ontimeupdate=()=>{A&&s.duration&&(P=s.currentTime/s.duration,S(P))};s.onended=()=>{if(!A)return;if(m<p.length-1){let e=m+1;F(e/p.length),M(e),U()}else P=1,E(),S(1)};x.setAttribute("aria-label",o("Filmposition|Position du film|Posizione del film|Film position"));x.oninput=()=>{let e=x.value/1e3,t=m;fuehrung.filmziel(t,e,false)};u("hop").onclick=()=>{fuehrung.auswahl()};u("top").onclick=()=>{fuehrung.filmziel(0)};const oe=e=>{let t=Math.min(p.length-1,Math.max(0,m+e));fuehrung.filmziel(t)};addEventListener("keydown",e=>{e.target.matches("input,select,button,textarea")||scrollY>T.offsetHeight-innerHeight+10||u("light").open||[" ","ArrowRight","ArrowLeft"].includes(e.key)&&(e.preventDefault(),e.key===" "?z.click():p.length>1?oe(e.key==="ArrowRight"?1:-1):(x.value=+x.value+(e.key==="ArrowRight"?50:-50),x.dispatchEvent(new Event("input"))))});function G(){I=!1;
   if(scrollY>T.offsetHeight-innerHeight+2){O=scrollY;if(A)E();return}
   if(fuehrung.ruhe()||(A&&(performance.now()<swQuiet||Math.abs(scrollY-O)<4))||Math.abs(scrollY-O)<1)return;let e=Math.min(1,scrollY/Math.max(1,T.offsetHeight-innerHeight));O=scrollY,A&&E();let t=Math.min(p.length-1,Math.max(0,Math.floor(e*p.length)));M(t,Math.min(1,Math.max(0,e*p.length-t)))}addEventListener("scroll",()=>{I||(requestAnimationFrame(G),I=!0)},{passive:!0});T.style.height=100+Math.min(620,Math.max(160,p.length*144))+"svh";M(0);E();G();function Z(e,t=""){const a=d("article",u("scenes"),"","block"),n=d("div",a),i=d("div",a,"","panel");d("h3",n,o(e)),t&&d("p",n,o(t));const r=d("div",n,"","choices"),c=d("div",i,"","picture");return{left:n,right:i,choices:r,pic:c,title:o(e)}}function q(e,t,a){const n=d("img",e);return n.alt=a,n.loading="lazy",bildquelle(n,typeof t=="string"?t:W[t]),n}function se(e,t,a,n,i,r,c=1){const l=d("input",e);return Object.assign(l,{type:"range",min:t,max:a,step:c,value:n}),l.setAttribute("aria-label",i),l.oninput=()=>r(+l.value),l.oninput(),l}function le(e,t,a,n=0){const i=t.map((c,l)=>j(e,c,()=>r(l)));function r(c){i.forEach((l,h)=>l.setAttribute("aria-pressed",c===h)),a(c,t[c])}return r(n),i}function ce(e,t,a,n=Y,i=K){let r=Z(e,o("Verschieben Sie die Trennlinie.|D\xE9placez le s\xE9parateur.|Sposti il divisore.|Drag the divider."));q(r.pic,a,i);let c=q(r.pic,t,n),l=d("div",r.pic,"","line");const h=d("div",r.right,"","values");d("span",h,n),d("span",h,i);const v=se(r.right,0,100,47,r.title,f=>{c.style.clipPath="inset(0 "+(100-f)+"% 0 0)",l.style.left=f+"%"});function b(f){let B=r.pic.getBoundingClientRect();v.value=(f.clientX-B.x)*100/B.width,v.oninput()}return r.pic.style.touchAction="pan-y",r.pic.style.cursor="ew-resize",r.pic.onpointerdown=f=>{r.pic.setPointerCapture(f.pointerId),b(f)},r.pic.onpointermove=f=>{r.pic.hasPointerCapture(f.pointerId)&&b(f)},r}const ue=o("Keine Buchung oder Zahlung. Ihre Eingaben bleiben auf dieser Seite. \xDCber \xABAnfrage\xBB \xF6ffnen Sie den Kontakt.|Aucune r\xE9servation ni paiement. Les donn\xE9es restent sur cette page. Le bouton \xAB Demande \xBB ouvre le contact.|Nessuna prenotazione o pagamento. I dati restano su questa pagina. \xABRichiesta\xBB apre il contatto.|No booking or payment takes place. Your entries remain on this page. Enquiry opens the contact option.");y("sample",Q+" \xB7 Swisseroo");y("hint",ue);y("calc","Musterrechnung|Exemple de calcul|Esempio di calcolo|Sample estimate");y("ask",te+" \u2197\uFE0E");const de=u("controls"),pe=u("fields"),he=u("summary");let V=()=>{};de.onsubmit=e=>{e.preventDefault(),ne()};function D(e,t,a="select"){const n=d("label",pe,o(e)),i=d(a==="select"?"select":"input",n);return a==="select"?(Array.isArray(t)?t:o(t).split(",")).forEach((r,c)=>i.add(new Option(r,""+c))):(i.type=a,Object.assign(i,t)),i.oninput=i.onchange=()=>V(),i}const w=e=>e.selectedIndex;function me(e=!1){const t=new Date,a=[];for(let r=0;r<7;r++){const c=new Date(t);c.setDate(t.getDate()+r),a.push(c)}const n=D(_,a.map(r=>r.toLocaleDateString(["de-CH","fr-CH","it-CH","en-GB"][L],{weekday:"short",day:"numeric",month:"short"}))),i=D($,e?["08:10","09:20","11:40","15:15","16:30"]:["08:00","10:00","13:30","16:00"]);return()=>({weekday:a[w(n)].getDay(),late:w(i)>2,value:n.selectedOptions[0].text+" \xB7 "+i.selectedOptions[0].text})}const Pe=o("Musterpreis|Prix indicatif|Prezzo di esempio|Sample price"),fe=o("Fahrzeug|V\xE9hicule|Veicolo|Vehicle"),ge=o("Limousine,Kombi,Gel\xE4ndewagen|Berline,Break,4\xD74|Berlina,Familiare,Fuoristrada|Saloon,Estate,SUV"),ye=o("Paket|Formule|Pacchetto|Package"),ve=(e,t="")=>he.textContent=(t?t+" \xB7 ":"")+X(e);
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
  pruefen,abgelaufen,zeit,
  wert:()=>[tag.value,stunden.indexOf(zeit.value)+1].join('-'),
  setzen:(datum,nr)=>aufbauen(String(datum),stunden[nr-1]),
  text:()=>zeit.value?tag.selectedOptions[0].text+' · '+zeit.value+' ('+ort+')':''
 };
}
  // Nach einem Sprachwechsel mitten im Film hat das gewählte Bild Vorrang.
// Sobald die Ansicht unterhalb des Films näher kommt, sofort freigeben.
function pflegebilder(clip,studio){
 let warten=/^#(?:ziel-)?film-1~[1-9]/.test(location.hash);
 const bilder=new Map();
 function frei(){
  if(!warten)return;
  warten=false;
  for(const [foto,pfad] of bilder){
   foto.fetchPriority='low';foto.loading='eager';foto.src=pfad;
  }
  bilder.clear();
  clip.removeEventListener('seeked',frei);
  removeEventListener('scroll',sicht);
 }
 function sicht(){if(studio.getBoundingClientRect().top<innerHeight*1.4)frei()}
 if(warten){
  clip.addEventListener('seeked',frei);
  addEventListener('scroll',sicht,{passive:true});
  setTimeout(frei,5000);
 }
 return (foto,pfad)=>{
  if(warten)bilder.set(foto,pfad);else foto.src=pfad;
 };
}

function brillant({t,el,block,knopf,vergleich,wahl,liste,lang,datum,zeit,schritt,aktualisiere,fahrzeug,typen,paket,vorher,nachher,bild,fuehrung}){
 const sprache=['de-CH','fr-CH','it-CH','en-GB'][lang];
 const kennung='swisseroo:lac-brillant:beispiel';
 let alt={};
 try{alt=JSON.parse(sessionStorage.getItem(kennung))||{}}catch{}
 const num=(n,ende,sonst=0)=>Number.isInteger(n)&&n>=0&&n<=ende?n:sonst;
 const absatz=(e,inhalt='',klasse='erlaeuterung')=>{
  const p=document.createElement('p');p.textContent=t(inhalt);p.className=klasse;e.append(p);return p;
 };
 const film=DATA.tracks[0],titel=[
  'Vorher|Avant|Prima|Before',
  'Schaum|Mousse|Schiuma|Foam',
  'Abspülen|Rinçage|Risciacquo|Rinse',
  'Trocknen|Séchage|Asciugatura|Drying',
  'Felge|Jante|Cerchio|Wheel',
  'Einsprühen|Pulvérisation|Spruzzo|Spray',
  'Bürsten|Brossage|Spazzola|Brushing',
  'Felge spülen|Rincer la roue|Getto d’acqua|Wheel rinse',
  'Reifen|Pneu|Pneumatico|Tyre',
  'Saugen|Aspiration|Aspirazione|Vacuuming',
  'Armaturen|Tableau de bord|Cruscotto|Dashboard',
  'Ergebnis|Résultat|Risultato|Result'
 ].map(t);
 const menue=document.createElement('select');menue.id='schritte';
 menue.setAttribute('aria-label',t('Filmszene|Scène du film|Scena del film|Film scene'));
 titel.forEach((s,i)=>menue.add(new Option(String(i+1).padStart(2,'0')+' · '+s,i)));
 el('chapters').append(menue);
 menue.onchange=()=>fuehrung.filmziel(0,Math.ceil(film.stops[menue.selectedIndex]*1000/film.count)/1000);
 // Die Filmfläche bleibt stehen. In der frei werdenden Textfläche wechseln
 // nur Titel und Sprungziele, nicht das Startbild oder der Regler.
 const szenen=document.createElement('nav');
 szenen.id='filmfolge';
 szenen.setAttribute('aria-label',menue.getAttribute('aria-label'));
 el('board').before(szenen);
 const nummer=document.createElement('span'),nameSzene=document.createElement('strong');
 const balken=document.createElement('span');
 balken.setAttribute('aria-hidden','true');
 balken.className='abschnitte';
 const marken=titel.map(()=>balken.appendChild(document.createElement('i')));
 szenen.append(nummer,nameSzene,balken);
 const springen=i=>{
  if(i<0||i>=titel.length)return;
  menue.selectedIndex=i;menue.onchange();
  if(!szenen.offsetHeight)el('play').focus({preventScroll:true});
  else if(i===titel.length-1)links.focus({preventScroll:true});
 };
 let aktiv=-1;
 const links=knopf(szenen,'',()=>springen(aktiv-1));
 const rechts=knopf(szenen,'',()=>springen(aktiv+1));
 function folge(i){
  if(i===aktiv)return;
  aktiv=i;
  // Die zweite Szene beginnt bereits vor dem Ende der Startansicht.
  szenen.closest('.sticky').classList.toggle('mit-folge',i>0);
  nummer.textContent=menue.getAttribute('aria-label')+' '+String(i+1).padStart(2,'0')+' / '+titel.length;
  nameSzene.textContent=titel[i];
  marken.forEach((m,j)=>m.classList.toggle('erreicht',j<=i));
  const ziel=(taste,index,richtung)=>{
   taste.disabled=index<0||index>=titel.length;
   taste.textContent=taste.disabled?'':titel[index];
   taste.setAttribute('aria-label',t(richtung)+' · '+taste.textContent);
  };
  ziel(links,i-1,'Vorige Szene|Scène précédente|Scena precedente|Previous scene');
  ziel(rechts,i+1,'Nächste Szene|Scène suivante|Scena successiva|Next scene');
 }
 folge(0);
 schritt((i,position)=>{
  folge(i);
  const wert=titel[i]+' · '+position;
  const leiste=el('progress');
  leiste.setAttribute('aria-valuetext',wert);
  leiste.style.setProperty('--filmstand',leiste.valueAsNumber/10+'%');
  if(menue.selectedIndex!==i)menue.selectedIndex=i;
  el('clip').setAttribute('aria-label',t(film.label)+' · '+titel[i]);
 });
 const lack=vergleich('Lack im Vergleich|Comparaison de la peinture|Vernice a confronto|Paint comparison',0,1);
 const reg=lack.right.querySelector('input'),ziehen=reg.oninput;
 const beschreibung=[
  'Limousine vor der Pflege, matte Türflächen und dunkle Felgen|Berline avant le nettoyage, portières ternes et jantes sombres|Berlina prima della pulizia, portiere opache e cerchi scuri|Saloon before cleaning, dull doors and dark wheels',
  'Gepflegte Limousine mit Spiegelungen an den Türen und eingeschalteten Scheinwerfern|Berline après le nettoyage, reflets sur les portières et phares allumés|Berlina dopo la pulizia, riflessi sulle portiere e fari accesi|Clean saloon with reflections on the doors and headlights on'
 ].map(t);
 const fotos=lack.pic.querySelectorAll('img');
 fotos[0].alt=beschreibung[1];fotos[1].alt=beschreibung[0];
 // Die Maske bleibt im Bildrahmen, beide Fotos haben denselben Ausschnitt.
 const maske=document.createElement('div');
 maske.className='trennung';fotos[1].before(maske);maske.append(fotos[1]);
 const details=document.createElement('div');
 details.className='lupe';details.setAttribute('role','group');
 details.setAttribute('aria-label',t('Bildausschnitt|Cadrage|Inquadratura|Detail view'));
 lack.right.append(details);
 const zonen=[
  ['Gesamt|Ensemble|Intera auto|Full view',50,50],
  ['Türen|Portières|Portiere|Doors',34,55],
  ['Vorderrad|Roue avant|Ruota anteriore|Front wheel',53,70],
  ['Haube|Capot|Cofano|Bonnet',65,50]
 ];
 let ausschnitt=0;
 const ansichten=zonen.map(([wort],i)=>knopf(details,t(wort),()=>{
  vergroessern(i);fuehrung.melden('#lack-'+reg.value,true);
 }));
 function vergroessern(i){
  ausschnitt=i;
  const faktor=i?2.35:1,[wort,x,y]=zonen[i];
  fotos.forEach((bild,k)=>{
   bild.style.transform='translate('+(50-x*faktor)+'%, '+(50-y*faktor)+'%) scale('+faktor+')';
   bild.alt=beschreibung[1-k]+(i?' · '+t(wort):'');
  });
  ansichten.forEach((kn,j)=>kn.setAttribute('aria-pressed',String(i===j)));
 }
 vergroessern(0);
 const anteil=absatz(lack.left,'','anteil');
 const schnell=[100,50,0].map((n,i)=>knopf(lack.choices,[vorher,'50 / 50',nachher][i],()=>setzen(n,true)));
 function setzen(n,wahl=false){
  reg.value=n;ziehen();
  maske.style.clipPath=fotos[1].style.clipPath;fotos[1].style.clipPath='none';
  const wert=vorher+' '+reg.value+' % · '+nachher+' '+(100-reg.value)+' %';
  reg.setAttribute('aria-valuetext',wert);anteil.textContent=wert;
  schnell.forEach((e,i)=>e.setAttribute('aria-pressed',String([100,50,0][i]===n)));
  fuehrung.melden('#lack-'+n,wahl);
 }
 reg.oninput=()=>setzen(+reg.value);
 setzen(47);
 absatz(lack.left,'Die Fotos zeigen auch anderes Licht. Im zweiten Bild sind die Scheinwerfer an. Der Glanz lässt sich deshalb nur eingeschränkt vergleichen.|La lumière change aussi entre les photos. Les phares sont allumés sur la seconde. La comparaison de la brillance reste donc indicative.|Anche la luce cambia tra le foto. Nella seconda i fari sono accesi. Il confronto della brillantezza è quindi indicativo.|The lighting also changes between photos. The headlights are on in the second shot, so the gloss comparison is only a guide.');
 const wasser=block('Wasser auf dem Lack|Eau sur la carrosserie|Acqua sulla vernice|Water on the paint','Über das Bild streichen oder die Eingabetaste drücken. Die Tropfen veranschaulichen den Unterschied. Sie zeigen keinen Messwert.|Glissez sur la photo ou appuyez sur Entrée. Les gouttes illustrent la différence sans mesure réelle.|Scorra sulla foto o prema Invio. Le gocce illustrano la differenza senza misurazioni reali.|Swipe across the picture or press Enter. The droplets illustrate the difference. They do not show measured results.');
 const foto=bild(wasser.pic,1,beschreibung[1]);
 let variante=1;
 const neu=regen(wasser.pic,t,()=>variante===1);
 const wechseln=n=>{
  variante=n;foto.alt=beschreibung[n];bildquelle(foto,DATA.img[n]);neu();
  [...wasser.choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 };
 wahl(wasser.choices,[vorher,nachher],i=>{wechseln(i);fuehrung.melden('#wasser-'+(i+1),true)},1);
 const auto=liste(fahrzeug,typen),pflege=liste(paket,'Reinigung,Politur,Keramikversiegelung|Nettoyage,Polissage,Protection céramique|Pulizia,Lucidatura,Protezione ceramica|Wash,Polish,Ceramic coating');
 const zusatz=liste('Zusatz|Option|Extra|Extra','Ohne,Felgen,Leder|Aucun,Jantes,Cuir|Nessuno,Cerchi,Pelle|None,Wheels,Leather');
 const felder=[auto,pflege,zusatz];
 felder.forEach((e,i)=>e.selectedIndex=num(alt.werte?.[i],2));
 const ort=()=>Number(felder.map(e=>e.selectedIndex+1).join(''));
 const preis=n=>'CHF '+n.toLocaleString(sprache);
 const text=e=>e.selectedOptions[0].text;
 const jetzt=absatz(el('controls'),'','auswahl');el('controls').prepend(jetzt);
 jetzt.setAttribute('aria-live','polite');
 const teile=absatz(el('controls'),'','teile');el('summary').before(teile);
 const gruppe=el('plan').querySelector('.group');
 absatz(gruppe,'Der Film zeigt die Pflege einer Limousine. Fahrzeug und Paket ändern die Musterrechnung. Alle Beispielzeiten gelten für die Schweiz.|Le film montre le nettoyage d’une berline. Le véhicule et la formule modifient le calcul. Les horaires sont donnés à titre indicatif, à l’heure suisse.|Il film mostra la pulizia di una berlina. Veicolo e pacchetto modificano il calcolo. Gli orari di esempio si riferiscono alla Svizzera.|The film shows a saloon being cleaned. Your vehicle and package change the estimate. All sample times are in Swiss local time.');
 const optionen=document.createElement('div');
 optionen.className='pakete';optionen.setAttribute('role','group');
 const bezeichnung=absatz(gruppe,'','vergleichstitel');
 bezeichnung.id='pakettitel';optionen.setAttribute('aria-labelledby',bezeichnung.id);
 gruppe.append(optionen);
 const preise=Array.from(pflege.options,(opt,i)=>{
  const taste=knopf(optionen,'',()=>{
   pflege.selectedIndex=i;update();fuehrung.melden('#pflege-'+ort(),true);
  });
  const name=document.createElement('span'),summe=document.createElement('strong'),differenz=document.createElement('span');
  name.textContent=opt.text;taste.append(name,summe,differenz);
  return {taste,summe,differenz};
 });
 const term=filmtermin({feld:liste,t,sprache:lang,tagwort:datum,zeitwort:zeit,aenderung:()=>{
  update();fuehrung.melden('#pflege-'+ort());
 }});
 if(typeof alt.datum==='string'&&/^\d{4}-\d{1,2}-\d{1,2}$/.test(alt.datum)){
  const tag=alt.datum.split('-').map(z=>z.padStart(2,'0')).join('');
  term.setzen(tag,['','08:00','10:00','13:30','16:00'].indexOf(alt.zeit));
 }else if(typeof alt.termin==='string'&&/^\d{8}-[0-4]$/.test(alt.termin)){
  term.setzen(...alt.termin.split('-'));
 }
 function update(){
  term.pruefen();
  const werte=felder.map(e=>e.selectedIndex);
  const [a,p,z]=werte,grund=i=>Math.round([149,389,1290][i]*[1,1.11,1.2][a]),extra=[0,45,65][z];
  jetzt.textContent=felder.map(text).join(' · ');
  teile.textContent=text(pflege)+' · '+text(auto)+'   '+preis(grund(p))+'\n'+t('Zusatz|Option|Extra|Extra')+' · '+text(zusatz)+'   + '+preis(extra);
  const termin=term.text();
  el('summary').textContent=(termin?termin+'\n':'')+t('Gesamt|Total|Totale|Total')+'   '+preis(grund(p)+extra);
  el('result').textContent=termin?'':term.abgelaufen;
  bezeichnung.textContent=t('Musterpreise vergleichen|Comparer les prix indicatifs|Confronto dei prezzi di esempio|Compare sample prices')+' · '+text(auto)+' · '+(z?text(zusatz):t('ohne Zusatz|sans option|senza extra|no extras'));
  preise.forEach(({taste,summe,differenz},i)=>{
   const abstand=grund(i)-grund(p);
   summe.textContent=preis(grund(i)+extra);
   differenz.textContent=abstand?(abstand>0?'+ ':'− ')+preis(Math.abs(abstand)):t('Gewählt|Sélection|Scelto|Selected');
   taste.setAttribute('aria-pressed',String(p===i));
  });
  try{sessionStorage.setItem(kennung,JSON.stringify({werte,termin:term.wert()}))}catch{}
 }
 aktualisiere(()=>{update();fuehrung.melden('#pflege-'+ort())});
 const entwurf={
  ergaenzen:h=>h+'~d'+[ort(),reg.value,variante+1,ausschnitt,term.wert()].join('-'),
  lesen(h){
   const [ziel,daten]=h.split('~d');
   if(daten){
    const [wahl,lack,wasser,zone,tag,nr]=daten.split('-');
    felder.forEach((e,i)=>e.selectedIndex=wahl[i]-1);
    setzen(+lack);wechseln(wasser-1);vergroessern(+zone);
    term.setzen(tag,nr);update();
   }
   return ziel;
  }
 };
 update();
 knopf(wasser.left,t('Musterpreis berechnen|Calculer le prix indicatif|Calcola il prezzo di esempio|Calculate sample price'),()=>{
  fuehrung.vorOrt(el('plan'),'#pflege-'+ort());auto.focus({preventScroll:true});
 }).className='rechnen';
 el('controls').onsubmit=e=>e.preventDefault();
 fuehrung.verbinden([
  {art:'lack',bereich:lack.left.parentNode,wert:()=>reg.value,setzen},
  {art:'wasser',bereich:wasser.left.parentNode,wert:()=>variante+1,setzen:n=>wechseln(n-1)},
  {art:'pflege',bereich:el('plan'),wert:ort,setzen:n=>{
   felder.forEach((e,i)=>e.selectedIndex=Number(String(n)[i])-1);update();
  }}
 ],entwurf);
 // Wenn beim Drehen die Ganzansicht aktiv war, auch den Schaltzustand
 // zurücksetzen. So bleiben Eingabefokus und Beschriftung synchron.
 const hoch=matchMedia('(orientation:portrait)');
 hoch.addEventListener('change',()=>{
  const ganz=el('einpassen');
  if(hoch.matches&&ganz.getAttribute('aria-pressed')==='true')ganz.click();
 });
}

// Der Effekt ist eine Illustration über dem jeweils gewählten Foto.
// Bei reduzierter Bewegung bleibt das Muster statisch, auch per Tastatur.
function regen(bereich,t,perlen){
 const canvas=document.createElement('canvas');
 canvas.width=960;canvas.height=540;canvas.setAttribute('aria-hidden','true');
 canvas.style.pointerEvents='none';bereich.append(canvas);
 bereich.tabIndex=0;bereich.setAttribute('role','button');
 bereich.setAttribute('aria-label',t('Wassertropfen zeigen|Afficher les gouttes|Mostra le gocce|Show droplets'));
 const kontext=canvas.getContext('2d'),ruhe=matchMedia('(prefers-reduced-motion: reduce)');
 let tropfen=[],ausgabe=0,zuletzt=0;
 function leer(){
  cancelAnimationFrame(ausgabe);ausgabe=0;tropfen=[];kontext.clearRect(0,0,960,540);
 }
 function male(zeit){
  ausgabe=0;
  kontext.clearRect(0,0,960,540);
  const rund=perlen();
  tropfen=tropfen.filter(p=>zeit-p.start<1850);
  for(const p of tropfen){
   const sek=ruhe.matches?0:Math.max(0,(zeit-p.start)/1000);
   const x=p.x+sek*p.drift,y=p.y+sek*sek*(rund?146:14);
   const r=p.radius*(rund?1:1.55),h=r*(rund?1.08:.54);
   if(y-h>540)continue;
   kontext.globalAlpha=Math.min(1,Math.max(0,(1.85-sek)*2));
   kontext.beginPath();kontext.ellipse(x,y,r,h,-.16,0,Math.PI*2);
   kontext.fillStyle='rgba(13,42,58,.34)';kontext.fill();
   kontext.lineWidth=1.8;kontext.strokeStyle='rgba(214,241,255,.87)';kontext.stroke();
   kontext.beginPath();kontext.ellipse(x-r*.3,y-h*.3,r*.32,h*.21,-.48,0,Math.PI*2);
   kontext.fillStyle='white';kontext.fill();
  }
  if(tropfen.length&&!ruhe.matches)ausgabe=requestAnimationFrame(male);
 }
 function zeigen(e){
  const zeit=performance.now(),b=bereich.getBoundingClientRect();
  if(e?.type==='pointermove'&&(ruhe.matches||zeit-zuletzt<65))return;
  zuletzt=zeit;if(ruhe.matches)leer();
  const x=e?(e.clientX-b.x)*960/b.width:480,y=e?(e.clientY-b.y)*540/b.height:257;
  for(let i=0;i<9;i++){
   const winkel=i*2.4,abstand=Math.sqrt(i)*26;
   tropfen.push({x:x+abstand*Math.cos(winkel),y:y+abstand*Math.sin(winkel),radius:6+i%4*1.6,start:zeit,drift:i*2-9});
  }
  tropfen=tropfen.slice(-72);
  if(!ausgabe)male(zeit);
 }
 bereich.addEventListener('pointerdown',zeigen);
 bereich.addEventListener('pointermove',zeigen);
 bereich.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zeigen()}});
 ruhe.addEventListener('change',leer);
 return leer;
}
  const bildquelle=pflegebilder(s,u("studio"));
  brillant({t:o,el:u,block:Z,knopf:j,vergleich:ce,wahl:le,liste:D,lang:L,datum:_,zeit:$,
    schritt:fn=>{pflegeschritt=fn},aktualisiere:fn=>{V=fn},fahrzeug:fe,typen:ge,paket:ye,
    vorher:Y,nachher:K,bild:q,fuehrung});
  })();
