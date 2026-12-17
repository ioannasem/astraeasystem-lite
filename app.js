'use strict';
const q=(selector)=>document.querySelector(selector);
const sections=['calendarios','textos','oraculos','ayuda'];
const chart='https://astraeasystem-beta-350-c8a9d.containers.snapdeploy.app/carta-natal';
const cards = {
  calendarios:{
    title:['Cartas y Calendarios','Charts and Calendars'],
    info:['Compara maneras de contar el tiempo y experimenta con modelos del cielo. Los cálculos de cartas personales siguen en Beta.','Compare ways of measuring time and experiment with sky models. Personal chart calculations remain on Beta.'],
    links:[['./calendarios/','Calendarios antiguos','Ancient calendars'],['./astronomia-practica/','Astronomía práctica','Practical astronomy'],[chart,'Carta natal en Beta ↗','Natal chart on Beta ↗']],
  },
  textos:{
    title:['Textos','Texts'],
    info:['Lee los 95 estudios de Exégesis, busca referencias o analiza una tablilla sin salir de Lite.','Read all 95 Exegesis studies, look up references or analyse a tablet without leaving Lite.'],
    links:[['./exegesis-biblica/','Exégesis bíblica','Biblical Exegesis'],['./exegesis-biblica/consultas/','Estudios de Exégesis','Exegesis studies'],['./audios/','Índice de audios','Audio directory'],['./exegesis-biblica/fuentes/','Fuentes de Exégesis','Exegesis sources'],['./bibliografia/','Bibliografía','Bibliography'],['./filologia-sumeria/','Filología sumeria','Sumerian philology']],
  },
  oraculos:{
    title:['Oráculos','Oracles'],
    info:['Talleres de lectura simbólica. Escucha tonos, compara paletas y explora numerología y guematría.','Symbolic reading workshops. Listen to tones, compare colour palettes and explore numerology and gematria.'],
    links:[['./oraculos/musica/','Oráculo de Música','Music Oracle'],['./oraculos/colores/','Oráculo de Color','Colour Oracle'],['./guematria/','Guematría','Gematria'],['./numerologia/','Numerología','Numerology'],['./i-ching/','I Ching','I Ching'],['./runas/','Runas','Runes'],['./ogham/','Ogham','Ogham'],[ './tarot/','Tarot Rider–Waite–Smith','Rider–Waite–Smith Tarot'],['./tarot-marsella/','Tarot de Marsella','Tarot de Marseille'],['./lenormand/','Petit Lenormand','Petit Lenormand'],['./suenos/','Sueños','Dreams'],['./quiromancia/','Atlas de la mano','Hand atlas'],['./fisiognomia/','Atlas del rostro','Face atlas']],
  },
  ayuda:{
    title:['Ayuda','Help'],
    info:['Lite es la edición educativa. Los talleres se ejecutan en tu navegador. No hay cuentas ni cobros en Lite; las cartas personales abren Beta.','Lite is the educational edition. Workshops run in your browser. Lite has no accounts or payments; personal charts open Beta.'],
    links:[['./bibliografia/','Consultar la bibliografía','Browse the bibliography'],['./exegesis-biblica/fuentes/','Consultar las fuentes de Exégesis','Browse Exegesis sources'],[chart,'Ir a Carta natal en Beta ↗','Open the natal chart on Beta ↗']],
  },
};
function remember(){try{localStorage.setItem('astro-locale',lang)}catch{}}
function readHash(){
  const m=/^#(es|en)\/(calendarios|textos|fuentes|oraculos|ayuda)$/.exec(location.hash);
  let pref='es';try{if(localStorage.getItem('astro-locale')==='en')pref='en'}catch{}
  return m?{lang:m[1],section:m[2]==='fuentes'?'textos':m[2]}:{lang:pref,section:'textos'};
}
let {lang,section}=readHash();
function add(root, tag, content, attr={}){
  const element=document.createElement(tag); if(content)element.textContent=content;
  for(const [k,v] of Object.entries(attr))element.setAttribute(k,v);
  root.appendChild(element); return element;
}
function render(){
  const i=Number(lang==='en'), card=cards[section];
  document.documentElement.lang=lang;
  document.title='AstraeaSystem Lite · '+card.title[i];
  const toggle=q('#language');
  toggle.textContent=i?'ES':'EN'; toggle.lang=i?'es':'en';
  toggle.setAttribute('aria-label',i?'Leer en español':'Read in English');
  q('#skip').textContent=i?'Skip to content':'Ir al contenido';
  q('#rights').textContent=i?'© AstraeaSystem. All rights reserved.':'© AstraeaSystem. Todos los derechos reservados.';
  q('#beta').textContent=i?'Natal chart on Beta ↗':'Carta natal en Beta ↗';
  q('#tabs').setAttribute('aria-label',i?'Lite sections':'Secciones de Lite');
  for(const key of sections){const btn=q('#top-'+key);btn.textContent=cards[key].title[i];btn.setAttribute('aria-pressed',String(section===key));}
  const panel=q('#panel');panel.replaceChildren();
  add(panel,'p',i?'Educational edition':'Edición educativa',{class:'kicker'});
  add(panel,'h1',card.title[i],{id:'heading'});
  add(panel,'p',card.info[i]);
  const list=add(panel,'ul',null,{class:'lite-links'});
  for(const [href,es,en] of card.links)add(add(list,'li'),'a',i?en:es,{href}).addEventListener('click',remember);
}
function go(l,s){lang=l;section=s;remember();history.replaceState(null,'','#'+l+'/'+s);render();}
q('#language').addEventListener('click',()=>go(lang==='es'?'en':'es',section));
q('#tabs').addEventListener('click',e=>{const btn=e.target.closest('button[data-section]');if(btn)go(lang,btn.dataset.section);});
window.addEventListener('hashchange',()=>{({lang,section}=readHash());render();});
render();

const routeKeywords = {
 './calendarios/':'juliano gregoriano bisiesto samoa haab tzolkin cholqij dreamspell leap year',
 './astronomia-practica/':'cielo estrellas luna eclipse constelacion constelaciones telescopio horizonte astronomy stars moon eclipses constellation sky telescope horizon',
 './exegesis-biblica/':'biblia manuscritos henoc enoc enoch genesis daniel canopo qumran scripture bible',
 './exegesis-biblica/consultas/':'estudios biblia henoc enoc enoch diluvio genesis qumran daniel audios narraciones locucion canopo studies flood audio',
 './exegesis-biblica/fuentes/':'referencias manuscritos biblia qumran citas textos testigos biblical witnesses manuscripts',
 './audios/':'audios escucha locucion narracion guia voz pasaje estudio cotejo duracion grabacion audio directory hearing narration guide voice spoken recordings listen',
 './bibliografia/':'libros autores citas tratados bibliografía bibliography books references reading',
 './filologia-sumeria/':'cuneiforme signos transliteracion tablilla arcilla gudea cuneiform sumerian tablet',
 './oraculos/':'talleres oraculos simbolos oracle hub workshop symbols',
 './oraculos/musica/':'sonido nota tono notas solfeggio 432 528 hz frecuencia music sound frequency',
 './oraculos/colores/':'paleta contraste color colores aura chakra chromatic colour palette',
 './guematria/':'gematria ghematria hebreo letras numero suma hebrew numerical values',
 './numerologia/':'numero numeros ciclos personales camino vida matriz destiny matrix life path numbers',
 './i-ching/':'yijing yi jing hexagrama hexagram moneda monedas trigrama coins change',
 './runas/':'runa futhark germánico antiguo rune elder germanic inscriptions',
 './ogham/':'ogam celta irlandes irlanda piedra letras celtic irish stone',
 './tarot/':'rws rider waite smith pamela colman arcanos carta cartas baraja upright',
 './tarot-marsella/':'marsella marseille arcano cartas baraja tirada justicia fuerza',
 './lenormand/':'anillo carta montaña juego de esperanza baraja 36 ring letter game of hope',
 './suenos/':'sueño dream diccionario onirico relato imagenes dream dictionary bridge',
 './quiromancia/':'palma pliegue pliegues monte montes anatomia mano hand palmistry crease',
 './fisiognomia/':'cara rostro nariz ceja cejas frente boca ojos retrato perfil face portrait physiognomy',
};
const extras = [
 ['oraculos','./oraculos/','Talleres de Oráculos','Oracle workshops'],
 ['calendarios','./calendarios/#calendario-maya','Explorador del calendario maya','Maya calendar explorer','maya cuenta larga tzolkin haab kin nawales chol qij dreamspell'],
 ['oraculos','./numerologia/#matriz-del-destino','Matriz del Destino','Destiny Matrix','22 arcanos fecha birth date numerologia numeros arcana numerology'],
 ['textos','./exegesis-biblica/consultas/#henoc-canopo-y-los-dias-complementarios','Henoc y Canopo','Enoch and Canopus','canopo dias complementarios calendario egipcio henoc enoc audio guide egyptian calendar epagomenal'],
 ['textos','./exegesis-biblica/#cita-de-enoc','Cómo cita Judas a Enoc','How Jude quotes Enoch','judas enoch judas cita pasaje epistle jude enoc henoc']
];
const normalize = value => String(value).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const searchEntries=[];
const seenRoutes=new Set();
for(const group of sections){
 for(const [href,es,en] of cards[group].links){
  if(!href.startsWith('./')||seenRoutes.has(href))continue;
  seenRoutes.add(href);
  searchEntries.push({group,href,titles:[es,en],head:normalize(es+' '+en),terms:normalize(routeKeywords[href]??'')});
 }
}
for(const [group,href,es,en,terms] of extras)searchEntries.push({group,href,titles:[es,en],head:normalize(es+' '+en),terms:normalize(terms??routeKeywords[href]??'')});
const finder=q('#finder'), queryBox=q('#finder-query'), filterBox=q('#finder-filter');
const finderStart=q('#search-open'), finderList=q('#finder-results'), finderCount=q('#finder-count');
const finderPrev=q('#finder-prev'), finderNext=q('#finder-next'), finderSize=4;
let finderPage=0;
function scoreResult(entry,phrase,tokens,languageIndex){
 const title=normalize(entry.titles[languageIndex]);
 const searchable=entry.head+' '+entry.terms;
 if(!tokens.every(token=>searchable.includes(token)))return -1;
 if(!phrase)return 0;
 return (title===phrase?100:title.startsWith(phrase)?48:title.includes(phrase)?28:0)+tokens.reduce((n,term)=>n+(title.includes(term)?12:entry.head.includes(term)?7:1),0);
}
function showFindings(){
 const i=Number(lang==='en'), phrase=normalize(queryBox.value), tokens=phrase.split(' ').filter(Boolean);
 const sorted=searchEntries
  .filter(row=>!filterBox.value||row.group===filterBox.value)
  .map(row=>({row,score:scoreResult(row,phrase,tokens,i)}))
  .filter(item=>item.score>=0).sort((a,b)=>b.score-a.score);
 const pageCount=Math.max(1,Math.ceil(sorted.length/finderSize));
 finderPage=Math.max(0,Math.min(finderPage,pageCount-1));
 finderList.replaceChildren();
 for(const {row} of sorted.slice(finderPage*finderSize,(finderPage+1)*finderSize)){
  const link=add(add(finderList,'li'),'a',null,{href:row.href});
  add(link,'span',row.titles[i]);
  add(link,'small',cards[row.group].title[i],{'aria-hidden':'true'});
  link.addEventListener('click',remember);
 }
 const count=sorted.length;
 finderCount.textContent=i?`${count} ${count===1?'match':'matches'} · ${finderPage+1}/${pageCount}`:`${count} ${count===1?'resultado':'resultados'} · ${finderPage+1}/${pageCount}`;
 finderPrev.disabled=finderPage===0;
 finderNext.disabled=finderPage+1>=pageCount;
 q('#finder-clear').disabled=!queryBox.value;
 q('#finder-empty').hidden=!!count;
}
function finderCopy(){
 const i=Number(lang==='en');
 const strings={
  '#search-open-label':['Buscar en Lite','Search Lite'],
  '#finder-title':['Buscar en Lite','Search Lite'],
  '#finder-label':['Taller, texto o fuente','Workshop, reading or source'],
  '#finder-filter-label':['Sección','Section'],
  '#finder-clear':['Borrar','Clear'],
  '#finder-empty':['No hay coincidencias. Prueba otra palabra o elige todas las secciones.','No matches. Try another word or choose all sections.'],
  '#finder-privacy':['La búsqueda se hace en tu navegador y no se guarda.','Search runs in your browser and is not saved.'],
 };
 for(const [key,val] of Object.entries(strings))q(key).textContent=val[i];
 queryBox.placeholder=i?'E.g. Enoch, tarot, Maya…':'Ej.: Enoc, tarot, maya…';
 q('#finder-close').setAttribute('aria-label',i?'Close search':'Cerrar buscador');
 finderList.setAttribute('aria-label',i?'Results':'Resultados');
 finderPrev.setAttribute('aria-label',i?'Previous results':'Resultados anteriores');
 finderNext.setAttribute('aria-label',i?'Next results':'Resultados siguientes');
 filterBox.replaceChildren();
 add(filterBox,'option',i?'All Lite':'Todo Lite',{value:''});
 for(const key of sections.filter(x=>x!=='ayuda'))add(filterBox,'option',cards[key].title[i],{value:key});
}
finderStart.hidden=false;
finderStart.addEventListener('click',()=>{
 finderCopy();finderPage=0;showFindings();finder.showModal();queryBox.focus();
});
q('#finder-close').addEventListener('click',()=>finder.close());
finder.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();finder.close();}});
finder.addEventListener('close',()=>{queryBox.value='';filterBox.value='';finderStart.focus();});
queryBox.addEventListener('input',()=>{finderPage=0;showFindings()});
queryBox.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();finderList.querySelector('a')?.focus();}});
filterBox.addEventListener('change',()=>{finderPage=0;showFindings()});
q('#finder-clear').addEventListener('click',()=>{queryBox.value='';finderPage=0;showFindings();queryBox.focus();});
finderPrev.addEventListener('click',()=>{finderPage--;showFindings();(finderPrev.disabled?finderNext:finderPrev).focus()});
finderNext.addEventListener('click',()=>{finderPage++;showFindings();(finderNext.disabled?finderPrev:finderNext).focus()});
const originalFinderRender=render;
render=function(){ originalFinderRender();finderCopy();if(finder.open)showFindings();};
try{const theme=localStorage.getItem('lite-theme');if(theme==='day'||theme==='night')document.documentElement.dataset.theme=theme;}catch{}
finderCopy();
