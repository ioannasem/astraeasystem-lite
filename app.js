"use strict";
const sections = ["textos", "fuentes", "oraculos"];
const panel = document.getElementById("panel");
const exegesis = Object.entries(READING_DATA).filter(([id]) => id.startsWith("exegesis-"));
const gem = READING_DATA["general-guematria-nazir-treinta"];
const src = (es, en, refs) => ({title:[es,en],refs});
const refs = [
  src("Henoc: el trono y el calendario","Enoch: throne and calendar",[
    ["1 Henoc / 1 Enoch 14 · R. H. Charles","https://en.wikisource.org/wiki/The_Book_of_Enoch_(Charles)/Chapter_14"],
    ["1 Henoc / 1 Enoch 72 · R. H. Charles","https://en.wikisource.org/wiki/The_Book_of_Enoch_(Charles)/Chapter_72"],
    ["1 Henoc / 1 Enoch 82 · R. H. Charles","https://en.wikisource.org/wiki/The_Book_of_Enoch_(Charles)/Chapter_82"],
    ["Daniel 7:9–10 · Sefaria","https://www.sefaria.org/Daniel.7.9-10"]
  ]),
  src("Azazel, Edén y Tiro","Azazel, Eden and Tyre",[
    ["1 Henoc / 1 Enoch 10 · R. H. Charles","https://en.wikisource.org/wiki/The_Book_of_Enoch_(Charles)/Chapter_10"],
    ["Levítico / Leviticus 16 · Sefaria","https://www.sefaria.org/Leviticus.16"],
    ["Génesis / Genesis 3:22–24 · Sefaria","https://www.sefaria.org/Genesis.3.22-24"],
    ["Ezequiel / Ezekiel 28:11–19 · Sefaria","https://www.sefaria.org/Ezekiel.28.11-19"]
  ]),
  src("Guematría: un caso documentado","Gematria: a documented case",[
    ["Números / Numbers 6:5 · Sefaria","https://www.sefaria.org/Numbers.6.5"],
    ["Talmud, Nazir 5a · Sefaria","https://www.sefaria.org/Nazir.5a"]
  ])
];
const labels = {
  es:["Exégesis","Bibliografía","Guematría","Edición de lectura","Elige un estudio","Anterior","Siguiente","Secciones de lectura","© AstraeaSystem. Todos los derechos reservados.","Carta natal en Beta ↗","Ir al contenido","Selecciona un grupo de fuentes","Fuentes opcionales. Se abren al pulsarlas; ninguna es necesaria para leer la edición.","Sumar letra","Reiniciar","Acumulado","Empieza por la primera letra, a la derecha.", "Lectura del texto", "Suma solo las letras: los signos vocálicos no cuentan."],
  en:["Exegesis","Bibliography","Gematria","Reading edition","Choose a study","Previous","Next","Reading sections","© AstraeaSystem. All rights reserved.","Natal chart on Beta ↗","Skip to content","Choose a group of sources","Optional source links open when selected. The readings do not depend on them.","Add letter","Reset","Running total","Start with the first letter, on the right.", "Text study", "Add the letters only: vowel marks do not count."]
};
const q = (selector) => document.querySelector(selector);
const readHash = () => {
  const match = /^#(es|en)\/(textos|fuentes|oraculos)$/.exec(location.hash);
  return match ? {lang:match[1],section:match[2]} : {lang:"es",section:"textos"};
};
let {lang,section} = readHash();
let study=0, step=0, source=0, added=0;
const langIndex=()=> Number(lang==="en");
const tr=(id)=> labels[lang][id];
const local=(tuple)=>tuple[langIndex()];
function add(root, tag, content, attr={}) {
  const el=document.createElement(tag);
  if(content) el.textContent=content;
  for(const [key,value] of Object.entries(attr)) el.setAttribute(key,value);
  root.appendChild(el);
  return el;
}
function button(root, label, handler, attr={}) {
  const el=add(root,"button",label,{type:"button",...attr});
  el.addEventListener("click",handler);
  return el;
}
function pick(labelId, selectId, options, selected, handler) {
  add(panel,"label",tr(labelId),{class:"select-label",for:selectId});
  const el=add(panel,"select",null,{id:selectId});
  options.forEach((value,i)=> add(el,"option",value,{value:String(i)}));
  el.value=String(selected);
  el.addEventListener("change",()=>{handler(Number(el.value)); render(selectId);});
}
function reading(root,item) {
  const area=add(root,"div",null,{class:"reading"});
  add(area,"h2",local(item[0]),{id:"current-step",tabindex:"-1"});
  add(area,"p",local(item[1]));
  return area;
}
function render(focus) {
  document.documentElement.lang=lang;
  document.title="AstraeaSystem · "+tr(3);
  const langBtn=q("#language");
  langBtn.textContent=lang==="es"?"EN":"ES";
  langBtn.lang=lang==="es"?"en":"es";
  langBtn.setAttribute("aria-label",lang==="es"?"Read in English":"Leer en español");
  q("#skip").textContent=tr(10);q("#rights").textContent=tr(8);q("#beta").textContent=tr(9);
  q("#tabs").setAttribute("aria-label",tr(7));
  sections.forEach((name,i)=>{
    const el=q("#top-"+name);
    el.setAttribute("aria-pressed",String(name===section));
    el.textContent=tr(i);
  });
  panel.replaceChildren();
  add(panel,"p",tr(3),{class:"kicker"});
  add(panel,"h1",section==="oraculos"?local(gem.title):tr(sections.indexOf(section)),{id:"heading",tabindex:"-1"});
  if(section==="textos"){
    pick(4,"study",exegesis.map(([,d])=>local(d.title)),study,(i)=>{study=i;step=0;});
    const pages=exegesis[study][1].pages;
    const area=reading(panel,pages[step]);
    const controls=add(area,"div",null,{class:"controls"});
    const prev=button(controls,tr(5),()=>{step--;render("current-step");},{id:"previous"});
    prev.disabled=step===0;
    add(controls,"span",(step+1)+" / "+pages.length,{class:"status","aria-label":tr(17)+": "+(step+1)+" / "+pages.length});
    const next=button(controls,tr(6),()=>{step++;render("current-step");},{id:"next"});
    next.disabled=step===pages.length-1;
  }
  if(section==="fuentes"){
    pick(11,"source",refs.map(d=>local(d.title)),source,(i)=>{source=i;});
    add(panel,"p",tr(12),{class:"reading"});
    const list=add(panel,"ul");
    refs[source].refs.forEach(([title,url])=>add(add(list,"li"),"a",title,{href:url,rel:"noreferrer"}));
  }
  if(section==="oraculos"){
    const letters=[[ "י",10 ],[ "ה",5 ],[ "י",10 ],[ "ה",5 ]];
    add(panel,"bdi","יִהְיֶה",{class:"word",lang:"he",dir:"rtl"});
    add(panel,"p",tr(18));
    const active=letters.slice(0,added);
    const total=active.reduce((a,[,n])=>a+n,0);
    const sum=add(panel,"div",null,{class:"sum",role:"status"});
    if(added){
      add(sum,"bdi",active.map(([letter])=>letter).join(""),{lang:"he",dir:"rtl"});
      add(sum,"span"," · "+active.map(([,n])=>n).join(" + ")+" = "+total);
    }else sum.textContent=tr(15)+": 0";
    const controls=add(panel,"div",null,{class:"controls"});
    const addLetter=button(controls,tr(13),()=>{added++;render(added===letters.length?"gem-reset":"gem-add");},{id:"gem-add"});
    addLetter.disabled=added===letters.length;
    const reset=button(controls,tr(14),()=>{added=0;render("gem-add");},{id:"gem-reset"});
    reset.disabled=added===0;
    add(panel,"p",added===letters.length?local(["El versículo no da el número 30. Rav Mattana lo obtiene al interpretar la palabra.","The verse does not state the number 30. Rav Mattana derives it by interpreting the word."]):tr(16),{class:"reading",id:"gem-instruction"});
    if(added===letters.length){
      const detail=add(panel,"details");
      add(detail,"summary",local(gem.pages[4][0]));
      add(detail,"p",local(gem.pages[4][1]));
      add(detail,"p",local(gem.pages[5][1]));
    }
  }
  if(focus) document.getElementById(focus)?.focus({preventScroll:true});
}
function navigate(nextLang,nextSection) {
  lang=nextLang;section=nextSection;
  history.replaceState(null,"","#"+lang+"/"+section);
  render();
}
q("#language").addEventListener("click",()=>navigate(lang==="es"?"en":"es",section));
q("#tabs").addEventListener("click",e=>{
  const selected=e.target.closest("[data-section]");
  if(selected) navigate(lang,selected.dataset.section);
});
window.addEventListener("hashchange",()=>{({lang,section}=readHash());render();});
render();
