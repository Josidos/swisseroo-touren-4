window.SwLabels={"Gallery":["Galerie","Galerie","Galleria"],"Project images":["Projektbilder","Images du projet","Immagini del progetto"],"Architecture film":["Architekturfilm","Film d’architecture","Film di architettura"],"Film":["Film","Film","Film"],"Play clip":["Clip abspielen","Lire la séquence","Riproduci il video"],"Pause clip":["Clip anhalten","Mettre en pause","Pausa"],"Film controls":["Filmsteuerung","Commandes de lecture","Controlli video"],"Lobby & lounge":["Empfang und Lounge","Accueil et salon","Ingresso e salotto"],"coffee bar with a green marble counter":["Kaffeebar mit einer Theke aus grünem Marmor","Bar à café avec comptoir en marbre vert","caffetteria con bancone in marmo verde"],"Full screen":["Vollbild","Plein écran","Schermo intero"],"Exit full screen":["Vollbild beenden","Quitter le plein écran","Esci da schermo intero"],"Playback position":["Abspielposition","Position de lecture","Posizione di riproduzione"],"@a2872352":["Empfangstheke aus Marmor vor der Stadtkulisse","Comptoir en marbre avec vue sur la ville","lobby con reception in marmo e vista sulla città"],"@4063228e":["Lounge mit Bücherwand und rundem Teppich am Fenster","Salon avec bibliothèque et tapis rond face à la ville","lounge con libreria e tappeto rotondo affacciata sullo skyline"],"@c540a82b":["Offener Besprechungsbereich mit Videokonferenz auf dem Grossbildschirm","Coin de réunion ouvert avec visioconférence sur grand écran","area riunioni informale con una videochiamata su grande schermo"],"@9f925f7d":["Sessel im Sonnenlicht vor verglasten Büros","Fauteuils au soleil devant des bureaux vitrés","spazio di lavoro con uffici vetrati e poltrone al sole"]};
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
