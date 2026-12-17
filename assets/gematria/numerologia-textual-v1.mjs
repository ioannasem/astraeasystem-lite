const letters=[...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];
const ordinal=Object.fromEntries(letters.map((l,i)=>[l,i+1]));
const pit=Object.fromEntries(letters.map((l,i)=>[l,l==='Ñ'?5:1+(i-(i>14?1:0))%9]));
const masters=[11,22,33];
export function reduce(n){
 const path=[n];
 while(n>9){n=[...String(n)].reduce((s,d)=>s+Number(d),0);path.push(n)}
 return {path,root:n,master:path.find(x=>masters.includes(x))};
}
export function calculate(raw){
 const words=raw.normalize('NFC').replace(/[a-záéíóúüñ]/g,c=>c.toUpperCase()).replace(/[ÁÉÍÓÚÜ]/g,c=>'AEIOUU'['ÁÉÍÓÚÜ'.indexOf(c)]).match(/[A-ZÑ]+/g)||[];
 if(!words.length)return null;
 const rows=words.map(word=>{
  const values=[...word].map(l=>({l,p:pit[l],o:ordinal[l]}));
  return {word,values,p:values.reduce((n,v)=>n+v.p,0),o:values.reduce((n,v)=>n+v.o,0)};
 });
 return {rows,p:reduce(rows.reduce((n,r)=>n+r.p,0)),o:reduce(rows.reduce((n,r)=>n+r.o,0))};
}
const themes={
 es:['','iniciativa','cooperación','expresión','estructura','exploración','cuidado','observación','gestión de recursos','cierre de ciclos'],
 en:['','initiative','cooperation','expression','structure','exploration','care','observation','resource management','bringing cycles to a close']
};
const actions={
 es:['','dar un primer paso que puedas revisar','contrastar tu perspectiva con la de otra persona','poner una idea en palabras','darle un orden sencillo a una tarea','probar una alternativa pequeña','cuidar un compromiso concreto','observar antes de sacar conclusiones','decidir dónde dedicar tu tiempo o tus recursos','cerrar algo pendiente antes de empezar otra cosa'],
 en:['','take a first step you can review','compare your perspective with someone else’s','put an idea into words','give a task a simple structure','try one small alternative','tend to one specific commitment','observe before drawing conclusions','decide where to put your time or resources','finish one loose end before starting something else']
};
const masterTheme={es:{11:'sensibilidad y escucha',22:'convertir una idea en un plan realizable',33:'cuidado con límites'},en:{11:'sensitivity and listening',22:'turning an idea into a practical plan',33:'care with boundaries'}};
const examples=['Luz','Luna y Sol','Sueño','Día'];
const el=(tag,txt)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;return a};
const label=r=>r.master?r.master+'/'+r.root:String(r.root);
const chain=r=>r.path.slice(0,r.master?r.path.indexOf(r.master)+1:undefined).join(' → ')+(r.master?' ('+label(r)+')':'');
function mount(shell){
 if(shell.querySelector('#numerologia-textual'))return;
 const box=el('details');box.id='numerologia-textual';box.className='workbench text-number-lab';
 const summary=el('summary'),intro=el('p'),form=el('form'),lbl=el('label'),input=el('textarea'),controls=el('div'),submit=el('button'),example=el('select'),opt=el('option'),status=el('p'),out=el('div'),link=el('a');
 input.id='texto-guematria';input.rows=2;input.maxLength=240;input.dir='auto';input.autocomplete='off';input.spellcheck=false;lbl.htmlFor=input.id;submit.type='submit';controls.className='tn-controls';opt.value='';example.append(opt);
 for(const x of examples){const item=el('option',x);item.value=x;example.append(item)}
 status.setAttribute('role','status');link.href='../numerologia/';controls.append(submit,example);form.append(lbl,input,controls);box.append(summary,intro,form,status,out,link);
 box.open=location.hash==='#numerologia-textual';
 const point=shell.querySelector('main')||shell.querySelector('.workbench')?.parentElement;
 if(!point)return;
 const existing=point.querySelector('.workbench');if(existing)existing.before(box);else point.prepend(box);
 let result=null,invalid=false,part=0,mode='reading';
 const lang=()=>document.documentElement.lang==='en'?'en':'es';
 const tr=(es,en)=>lang()==='en'?en:es;
 function draw(){
  summary.textContent=tr('Guematría en español y lectura numerológica','Spanish gematria and numerology reading');
  intro.textContent=tr('Escribe un texto en alfabeto español. El cálculo es local y no se guarda. Para letras hebreas, usa el taller que aparece debajo.','Enter text written in the Spanish alphabet. It is calculated locally and never saved. For Hebrew letters, use the workshop below.');
  lbl.textContent=tr('Palabra, nombre o frase','Word, name or phrase');
  submit.textContent=tr('Calcular y leer','Calculate and read');opt.textContent=tr('Probar un ejemplo','Try an example');example.setAttribute('aria-label',opt.textContent);
  link.textContent=tr('Explorar Numerología por fecha','Explore date-based Numerology');
  status.textContent=invalid?tr('Introduce al menos una letra del alfabeto español.','Enter at least one letter from the Spanish alphabet.'):result?tr('Cálculo listo.','Calculation complete.'):'';
  out.replaceChildren();
  if(!result)return;
  const {p,o,rows}=result, langNow=lang(), t=themes[langNow], a=actions[langNow];
  const totals=el('p');totals.append(el('strong',tr('Pitagórica: ','Pythagorean: ')+chain(p)),el('br'),el('strong',tr('Ordinal española: ','Spanish ordinal: ')+chain(o)));out.append(totals);
  const controls=el('div');controls.className='tn-controls';
  for(const [key,name] of [['reading',tr('Interpretación','Interpretation')],['analysis',tr('Desglose','Breakdown')]]){
   const b=el('button',name);b.type='button';b.setAttribute('aria-pressed',String(mode===key));b.onclick=()=>{mode=key;part=0;draw();out.querySelector('h3')?.focus()};controls.append(b);
  }out.append(controls);
  const first=rows[0],last=rows.at(-1),f=reduce(first.p).root,l=reduce(last.p).root;
  const match=examples.filter(x=>x.toUpperCase()!==rows.map(r=>r.word).join(' ')).map(x=>[x,calculate(x).p]).find(([,z])=>z.path[0]===p.path[0]||z.root===p.root);
  const sections=[
   [tr('Valor total','Total values'),tr('El sistema pitagórico repite valores para las letras; el ordinal conserva su posición en el alfabeto español. Por eso el mismo texto suma '+p.path[0]+' en el primero y '+o.path[0]+' en el segundo. La suma es exacta; su lectura es simbólica.','The Pythagorean system cycles through letter values; the ordinal system keeps their place in the Spanish alphabet. The same text therefore totals '+p.path[0]+' and '+o.path[0]+' respectively. The calculation is exact; its reading is symbolic.')],
   [tr('Raíces y números maestros','Roots and master numbers'),tr('La raíz pitagórica '+p.root+' se lee aquí desde '+t[p.root]+'. La ordinal '+o.root+' aporta '+t[o.root]+'.','Here the Pythagorean root '+p.root+' suggests '+t[p.root]+'. The ordinal root '+o.root+' adds '+t[o.root]+'.')+[...new Set([p.master,o.master].filter(Boolean))].map(m=>tr(' El '+m+' se conserva como número maestro y propone reflexionar sobre '+masterTheme.es[m]+'.',' '+m+' is kept as a master number and invites reflection on '+masterTheme.en[m]+'.')).join('')],
   [tr('Lectura por palabras','Reading the words'),rows.length===1?tr('«'+first.word+'» es una sola palabra: '+first.p+' en pitagórica y '+first.o+' en ordinal. No hay un contraste entre palabras; observa cómo cambia el enfoque al cambiar de método.','“'+first.word+'” stands alone: '+first.p+' in Pythagorean and '+first.o+' in ordinal. There is no contrast between words; notice how changing the method changes the reading.') :tr('El texto abre con «'+first.word+'» ('+first.p+' → '+f+', '+t[f]+') y cierra con «'+last.word+'» ('+last.p+' → '+l+', '+t[l]+'). '+(f===l?'Ambas raíces repiten el mismo tema.':'Puedes leer el contraste como dos maneras distintas de abordar la frase.')+' Las palabras intermedias también suman.','The text opens with “'+first.word+'” ('+first.p+' → '+f+', '+t[f]+') and closes with “'+last.word+'” ('+last.p+' → '+l+', '+t[l]+'). '+(f===l?'Both roots repeat the same theme.':'You can read the contrast as two approaches to the phrase.')+' Words in between also count.')],
   [tr('Resonancias','Resonances'),match?tr('«'+match[0]+'» comparte '+(match[1].path[0]===p.path[0]?'el total pitagórico '+p.path[0]:'la raíz pitagórica '+p.root)+'. Es una coincidencia de cálculo, no una relación entre significados.','“'+match[0]+'” shares '+(match[1].path[0]===p.path[0]?'the Pythagorean total '+p.path[0]:'the Pythagorean root '+p.root)+'. This is a numerical match, not a relationship between meanings.') :tr('El motivo de '+t[p.root]+' es una asociación numerológica moderna. Puedes contrastarlo con el de '+t[o.root]+' sin atribuirles un significado cabalístico.','The theme of '+t[p.root]+' is a modern numerological association. Compare it with '+t[o.root]+' without treating either as a Kabbalistic claim.')],
   [tr('Síntesis práctica','A practical reflection'),tr('Si tomas la raíz '+p.root+' como punto de partida, ¿cómo podrías '+a[p.root]+'? Usa la lectura como pregunta de reflexión, no como pronóstico.','Taking root '+p.root+' as a starting point, how might you '+a[p.root]+'? Use this as a prompt for reflection, not a prediction.')]
  ];
  let count;
  if(mode==='reading'){
   count=sections.length;const [head,copy]=sections[part];const h=el('h3',head);h.tabIndex=-1;out.append(h,el('p',copy));
  } else {
   const size=2;count=Math.ceil(rows.length/size);const h=el('h3',tr('Letras y subtotales','Letters and subtotals'));h.tabIndex=-1;out.append(h);
   for(const r of rows.slice(part*size,(part+1)*size)){
    const dl=el('dl');dl.append(el('dt',r.word),el('dd',tr('Pitagórica: ','Pythagorean: ')+r.values.map(v=>v.l+'='+v.p).join(' · ')+' → '+r.p),el('dd',tr('Ordinal: ','Ordinal: ')+r.values.map(v=>v.l+'='+v.o).join(' · ')+' → '+r.o));out.append(dl);
   }
  }
  if(count>1){
   const nav=el('div');nav.className='tn-controls';
   const pager=(d,name)=>{const b=el('button',name);b.type='button';b.disabled=part+d<0||part+d>=count;b.onclick=()=>{part+=d;draw();out.querySelector('h3')?.focus()};return b};
   nav.append(pager(-1,tr('Anterior','Previous')),el('span',(part+1)+' / '+count),pager(1,tr('Siguiente','Next')));out.append(nav);
  }
 }
 function update(){result=calculate(input.value);invalid=!result;mode='reading';part=0;draw();(out.querySelector('h3')||input).focus()}
 form.addEventListener('submit',e=>{e.preventDefault();update()});
 example.addEventListener('change',()=>{if(example.value){input.value=example.value;example.value='';update()}});
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 draw();
}
if(typeof document!=='undefined'){
 const ready=()=>{const shell=document.querySelector('#root .shell');if(!shell)return false;mount(shell);return Boolean(document.getElementById('numerologia-textual'));};
 if(!ready()){const wait=new MutationObserver(()=>{if(ready())wait.disconnect()});wait.observe(document.getElementById('root'),{childList:true,subtree:true});}
}
