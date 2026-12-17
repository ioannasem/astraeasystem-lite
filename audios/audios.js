'use strict';
const q=(selector)=>document.querySelector(selector);
const pageSize=3;
const words={
 es:{title:'Índice de audios', pageTitle:'Audios', intro:'Pulsa Escuchar o abre la ficha original. El audio se carga bajo demanda.', queryLabel:'Buscar por título', placeholder:'Ej.: Enoc, agua…', type:'Tipo', previous:'Página anterior', next:'Página siguiente', empty:'No hay coincidencias. Prueba otra palabra o tipo.', skip:'Ir al contenido', exegesis:'Ir a Exégesis', rights:'© AstraeaSystem. Todos los derechos reservados.', night:'Modo noche', play:'Escuchar', close:'Cerrar', listenTo:'Escuchar:', closeFor:'Cerrar reproductor:', player:'Reproductor de audio:', error:'No se pudo reproducir. Cierra y prueba otra vez o abre la ficha original.', language:'Read in English', results:['audio','audios']},
 en:{title:'Audio directory', pageTitle:'Audio', intro:'Select Listen or open the original entry. Audio loads on demand.', queryLabel:'Search by title', placeholder:'E.g. Enoch, water…', type:'Type', previous:'Previous page', next:'Next page', empty:'No matches. Try a different word or type.', skip:'Skip to content', exegesis:'Open Exegesis', rights:'© AstraeaSystem. All rights reserved.', night:'Night mode', play:'Listen', close:'Close', listenTo:'Listen to:', closeFor:'Close player:', player:'Audio player:', error:'Could not play this recording. Close and try again or open its original entry.', language:'Leer en español', results:['recording','recordings']},
};
const groups={
 '':['Todos','All'],
 recorridos:['Recorridos','Reading paths'],
 pasajes:['Pasajes','Passages'],
 estudios:['Estudios','Studies'],
 cotejos:['Cotejos','Comparisons'],
 guematria:['Guematría','Gematria']
};
function read(key){
 try{return localStorage.getItem(key);}catch{return null;}
}
function save(key,value){
 try{localStorage.setItem(key,value);}catch{}
}
const normalize = str => str.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const rows=AUDIO_DIRECTORY.map(entry=>({...entry,lookup:normalize(entry.title.join(' ')+' '+entry.key+' '+groups[entry.group].join(' '))}));
let lang=read('astro-locale')==='en'?'en':'es';
let theme=read('astro-theme');
if(theme!=='day' && theme!=='night') theme=matchMedia('(prefers-color-scheme: dark)').matches?'night':'day';
let page=0, selected='';
const language=q('#language'), list=q('#results'), group=q('#group'), input=q('#query'), prev=q('#prev'), next=q('#next');
const formatTime = seconds => `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
const durations = entry => ['es','en'].filter(key=>entry.durations[key]!==undefined).map(key=>key.toUpperCase()+' '+formatTime(entry.durations[key])).join(' · ');
function node(tag,text){const element=document.createElement(tag);element.textContent=text;return element;}
const playbackStatus=q('#playback-status');
let active=null;
function resetPlayback(){
 if(!active)return;
 const previous=active;
 active=null;
 previous.audio.pause();
 previous.audio.removeAttribute('src');
 previous.audio.load();
 previous.wrapper.remove();
 previous.button.setAttribute('aria-expanded','false');
 previous.button.removeAttribute('aria-controls');
 previous.button.textContent=previous.copy.play;
 previous.button.setAttribute('aria-label',previous.copy.listenTo+' '+previous.title);
 playbackStatus.textContent='';
}
function openPlayback(entry,button,item){
 const current=active?.button===button;
 resetPlayback();
 if(current)return;
 const copy=words[lang], title=entry.title[Number(lang==='en')];
 const path=entry.tracks[lang];
 if(!path)return;
 const resource=new URL('../'+path,location.href);
 if(resource.origin!==location.origin)return;
 const wrapper=node('div',''), audio=document.createElement('audio');
 wrapper.className='player-dock';
 wrapper.id='player-'+entry.key;
 const status=node('p','');
 status.className='player-error';
 status.hidden=true;
 audio.controls=true;
 audio.preload='none';
 audio.lang=lang;
 audio.setAttribute('aria-label',copy.player+' '+title);
 wrapper.append(audio,status);
 item.append(wrapper);
 active={audio,button,copy,title,wrapper};
 button.setAttribute('aria-expanded','true');
 button.setAttribute('aria-controls',wrapper.id);
 button.setAttribute('aria-label',copy.closeFor+' '+title);
 button.textContent=copy.close;
 function failed(){
  if(active?.audio!==audio)return;
  status.hidden=false;
  status.textContent=copy.error;
  playbackStatus.textContent=copy.error;
 }
 audio.addEventListener('error',failed);
 audio.addEventListener('playing',()=>{if(active?.audio===audio){status.hidden=true;playbackStatus.textContent='';}});
 audio.src=resource.href;
 audio.play().catch(failed);
}
function renderRows(){
 resetPlayback();
 const index=Number(lang==='en'), copy=words[lang];
 const tokens=normalize(input.value).split(' ').filter(Boolean);
 const result=rows.filter(entry=>(!selected||entry.group===selected)&&tokens.every(token=>entry.lookup.includes(token)));
 const pages=Math.max(1,Math.ceil(result.length/pageSize));
 page=Math.min(page,pages-1);
 list.replaceChildren();
 for(const entry of result.slice(page*pageSize,page*pageSize+pageSize)){
   const item=node('li',''), row=node('div',''), link=node('a','');
   row.className='audio-card-row';
   link.href='../'+entry.path;
   link.dataset.key=entry.key;
   link.addEventListener('click',resetPlayback);
   const title=node('span',entry.title[index]);
   title.id='title-'+entry.key;
   const details=node('small',groups[entry.group][index]+' · '+durations(entry));
   details.id='meta-'+entry.key;
   link.setAttribute('aria-labelledby',title.id);
   link.setAttribute('aria-describedby',details.id);
   link.append(title,details);
   row.append(link);
   if(entry.tracks[lang]){
     const listen=node('button',copy.play);
     listen.type='button';
     listen.className='listen';
     listen.setAttribute('aria-label',copy.listenTo+' '+entry.title[index]);
     listen.setAttribute('aria-expanded','false');
     listen.addEventListener('click',()=>openPlayback(entry,listen,item));
     row.append(listen);
   }
   item.append(row);
   list.append(item);
 }
 const count=result.length;
 q('#status').textContent=`${count} ${copy.results[Number(count!==1)]} · ${page+1}/${pages}`;
 prev.disabled=page===0;
 next.disabled=page+1===pages;
 q('#empty').hidden=count!==0;
}
function renderCopy(){
 const copy=words[lang], index=Number(lang==='en');
 document.documentElement.lang=lang;
 applyTheme();
 document.title=copy.pageTitle+' · AstraeaSystem Lite';
 q('#home').href='../#'+lang+'/textos';
 language.textContent=index?'ES':'EN'; language.lang=index?'es':'en';
 language.setAttribute('aria-label',copy.language);
 for(const [selector,key] of [['#heading','title'],['#intro','intro'],['#query-label','queryLabel'],['#kind-label','type'],['#empty','empty'],['#skip','skip'],['#exegesis','exegesis'],['#rights','rights']]) q(selector).textContent=copy[key];
 input.placeholder=copy.placeholder;
 prev.setAttribute('aria-label',copy.previous);
 next.setAttribute('aria-label',copy.next);
 group.replaceChildren();
 for(const [key,caption] of Object.entries(groups)){
   const option=node('option',caption[index]);option.value=key;group.append(option);
 }
 group.value=selected;
 renderRows();
}
function applyTheme(){
 document.documentElement.dataset.theme=theme;
 const themeControl=q('#theme');
 themeControl.textContent=theme==='night'?'☾':'☀';
 themeControl.setAttribute('aria-pressed',String(theme==='night'));
 themeControl.setAttribute('aria-label',words[lang].night);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetPlayback();});
window.addEventListener('pagehide',resetPlayback);
window.addEventListener('hashchange',resetPlayback);
language.addEventListener('click',()=>{lang=lang==='es'?'en':'es';save('astro-locale',lang);renderCopy();});
q('#theme').addEventListener('click',()=>{theme=theme==='night'?'day':'night';save('astro-theme',theme);applyTheme();});
input.addEventListener('input',()=>{page=0;renderRows();});
group.addEventListener('change',()=>{selected=group.value;page=0;renderRows();});
prev.addEventListener('click',()=>{page--;renderRows();if(prev.disabled&&!next.disabled)next.focus({preventScroll:true});});
next.addEventListener('click',()=>{page++;renderRows();if(next.disabled&&!prev.disabled)prev.focus({preventScroll:true});});
renderCopy();
