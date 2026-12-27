window.SwLabels={"Gallery":["Galerie","Galerie","Galleria"],"Project images":["Projektbilder","Images du projet","Immagini del progetto"],"Film":["Film","Film","Film"],"Play clip":["Clip abspielen","Lire la séquence","Riproduci il video"],"Pause clip":["Clip anhalten","Mettre en pause","Pausa"],"Film controls":["Filmsteuerung","Commandes de lecture","Controlli video"],"Woodland house":["Waldhaus","Maison en forêt","Casa nel bosco"],"aerial view of the house among the redwoods":["Haus zwischen hohen Mammutbäumen aus der Luft","Vue aérienne de la maison parmi les séquoias","vista dall'alto della casa tra le sequoie"],"Full screen":["Vollbild","Plein écran","Schermo intero"],"Exit full screen":["Vollbild beenden","Quitter le plein écran","Esci da schermo intero"],"Playback position":["Abspielposition","Position de lecture","Posizione di riproduzione"],"@66b242f5":["Zweigeschossiger Wohnraum mit Steinkamin und Glastreppe","Séjour en double hauteur avec cheminée en pierre et escalier vitré","soggiorno a doppia altezza con camino in pietra e scala in vetro"],"@e626eab4":["Schwimmbecken am verglasten Gebäudeflügel im Wald","Bassin de nage le long de l’aile vitrée en forêt","piscina lunga accanto all'ala vetrata, circondata dal bosco"],"@2a849485":["Schlafzimmer mit raumhohen Fenstern zum Wald","Chambre avec baies toute hauteur ouvertes sur la forêt","camera da letto con vetrate a tutta altezza sul bosco"],"@c85ff2b9":["Ankleide mit beleuchteten Vitrinen und Mittelinsel","Dressing avec vitrines éclairées et îlot central","cabina armadio con vetrine illuminate e isola centrale"],"@83206623":["Bar mit grüner Steintheke und gemustertem Teppich","Bar avec comptoir en pierre verte et tapis à motifs","bar con bancone in pietra verde e tappeto decorato"],"@05678a09":["Runder Esstisch am Fenster mit Blick auf die Mammutbäume","Table ronde devant la fenêtre face aux séquoias","angolo pranzo con tavolo rotondo affacciato sulle sequoie"],"@a667c45e":["Haus und Bäume spiegeln sich im Teich","Reflet de la maison et des arbres dans l’étang","la casa riflessa in uno specchio d'acqua tra gli alberi"]};
// Local view adapter. Loaded only in collection 14–19. The viewer keeps every internal ID and camera state.
(()=>{
'use strict';
const labels=window.SwLabels;
const codes=['de','fr','it','en'], pref='swisseroo.14-19.language';
const attrs=['title','alt','aria-label','placeholder','aria-valuetext'];
const nodes=new WeakMap(), values=new WeakMap();
const query=new URLSearchParams(location.search);
const main=document.currentScript.dataset.mode==='shell';
const standalone=window===window.parent;
let stored='',peer='';
try{stored=localStorage.getItem(pref);peer=standalone?'':parent.SwLocale?.code}catch{}
const preferred=query.get('l')||'de';
let code=codes.includes(preferred)?preferred:'de';
const normalized=s=>s.replace(/\s+/g,' ').trim();
function key(s){
  if(s.length<=44)return s;
  let n=0;
  for(const c of s)n=(Math.imul(n,31)+c.codePointAt(0))>>>0;
  return '@'+n.toString(16).padStart(8,'0');
}
function t(s){
  if(code==='en'||!s||typeof s!=='string')return s;
  const a=normalized(s);
  if(!a||!/[\p{L}]/u.test(a))return s;
  const i=codes.indexOf(code), label=labels[key(a)]?.[i];
  if(label)return s.replace(/\S[\s\S]*\S|\S/,()=>label);
  let m=a.match(/^Level (\d+)$/);
  if(m)return t('Level')+' '+m[1];
  if(a.includes(' / yr'))return a.replace('/ yr',['/ Jahr','/ an','/ anno'][i]);
  if(a.endsWith(' (original)'))return t(a.slice(0,-11))+' ('+t('original')+')';
  if(a.includes(' · '))return a.split(' · ').map(t).join(' · ');
  if((m=/^(Exterior|Interior) (.+)$/.exec(a)))return t(m[1])+' '+t(m[2]);
  if((m=/^(.+?) (?:· )?(\d+%)$/.exec(a)))return t(m[1])+' '+m[2];
  if(a.startsWith('Saved '))return t('Saved')+' '+a.slice(6);
  if(a==='[m²]')return '·';
  if(a.toUpperCase()===a&&a!==a.toLowerCase()&&a.length<58){
    const lower=a[0]+a.slice(1).toLowerCase();
    if(labels[lower])return labels[lower][i].toUpperCase();
  }
  return s;
}
function text(n){
  if(!n.parentElement||n.parentElement.closest('style,script,noscript,textarea,code,pre,[contenteditable="true"],[data-sw-skip]'))return;
  const seen=nodes.get(n),src=seen&&n.data===seen.out?seen.src:n.data;
  if(!src.trim())return;
  const out=t(src);
  if(out!==n.data)n.data=out;
  if(src!==out||seen)nodes.set(n,{src,out});
}
function prop(el,k){
  if(!el.hasAttribute(k))return;
  const records=values.get(el)||{}, curr=el.getAttribute(k), old=records[k];
  const src=old&&old.out===curr?old.src:curr;
  const out=t(src);
  if(curr!==out)el.setAttribute(k,out);
  if(src!==out||old){records[k]={src,out};values.set(el,records)}
}
function walk(n){
  if(n.nodeType===3)return text(n);
  if(n.nodeType!==1||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(n.tagName))return;
  for(const a of attrs)prop(n,a);
  for(let child=n.firstChild;child;child=child.nextSibling)walk(child);
}
function repaint(){
  document.documentElement.lang=code==='de'?'de-CH':code;
  if(document.body)walk(document.body);
  if(main){
    document.querySelectorAll('[data-language]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.language===code)));
    const bar=document.querySelector('[data-sw-bar]');
    if(bar)bar.setAttribute('aria-label',t('Language'));
  }
}
function change(lang){
  if(!codes.includes(lang))return;
  code=lang;
  if(main){
    const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
    try{localStorage.setItem(pref,lang)}catch{}
    try{document.querySelector('#experience')?.contentWindow?.SwLocale?.change(lang)}catch{}
  }
  repaint();
}
window.SwLocale={t,key,change,get code(){return code}};
function init(){
  repaint();
  if(main){
    document.querySelectorAll('[data-language]').forEach(el=>el.addEventListener('click',()=>change(el.dataset.language)));
    document.querySelector('#experience')?.addEventListener('load',()=>{try{document.querySelector('#experience').contentWindow.SwLocale?.change(code)}catch{}});
  }
  new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='characterData')text(r.target);
      else if(r.type==='attributes')prop(r.target,r.attributeName);
      else for(const n of r.addedNodes)if(n.isConnected)walk(n);
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
}
document.documentElement.lang=code==='de'?'de-CH':code;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
