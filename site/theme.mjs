import * as cloud from './cloud.mjs';
export const fields=[["General","page","Page background","#090b0e"],["General","header","Navigation background","#101215"],["General","banner","Banner background","#181d24"],["General","toolbar","Action toolbar","#191d22"],["General","panel","Default panel","#121518"],["General","border","General borders","#2d3238"],["General","text","Main text","#eff3f7"],["General","muted","Secondary text","#abb1b8"],["General","accent","Main accent & links","#86cafa"],["General","price","Price text","#a7edab"],["General","controls","Control background","#191d22"],["General","activeControl","Selected control","#303b45"],["General","primary","Primary button","#b7defa"],["General","primaryText","Primary button text","#141c23"],["Preview & Appearance","preview","Preview panel","#1b2025"],["Preview & Appearance","stage","Preview canvas background","#1a2026"],["Preview & Appearance","appearance","Appearance background","#202833"],["Preview & Appearance","appearanceAccent","Appearance accent & connector","#9aafc4"],["Assembly","build","Build sheet background","#121518"],["Assembly","buildAccent","Build sheet accent","#9eb5a6"],["Assembly","assembly","Component list background","#121518"],["Assembly","assemblyAccent","Assembly accent","#86cafa"],["Assembly","cards","Component cards","#191e24"],["Assembly","insights","Specifications & upgrades","#171d24"],["Assembly","notes","Assembly notes background","#1c2626"],["Assembly","notesAccent","Assembly notes accent & connector","#9eb5a6"],["Estimate & power","estimate","Estimate background","#23232c"],["Estimate & power","estimateAccent","Estimate accent & connector","#b9b1ce"],["Estimate & power","estimateHero","Estimate total & budget surface","#302e3c"],["Estimate & power","power","Power background","#272621"],["Estimate & power","powerAccent","Power accent & connector","#d0bb93"],["Estimate & power","powerHero","Power metric surfaces","#342f25"],["Dialogs & charts","dialog","Dialog & saved library","#111417"],["Dialogs & charts","chart","Price chart background","#171f28"],["Dialogs & charts","callout","Information callouts","#1c2c3c"]];
export const defaults=Object.fromEntries(fields.map(([,key,,color])=>[key,color]));
export function cleanTheme(value){
  if(!value||typeof value!=='object'||Array.isArray(value))return {};
  return Object.fromEntries(Object.entries(value).filter(([key,color])=>Object.hasOwn(defaults,key)&&typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color)).map(([key,color])=>[key,color.toLowerCase()]));
}
export function applyTheme(value,root=document.documentElement){
  const colors=cleanTheme(value);
  for(const [,key] of fields){
    const prop='--theme-'+key,attr='data-theme-'+key.toLowerCase();
    if(Object.hasOwn(colors,key)){root.style.setProperty(prop,colors[key]);root.setAttribute(attr,'');}
    else{root.style.removeProperty(prop);root.removeAttribute(attr);}
  }
}
let saved={},draft={},saving=false,initialized=false,ready=false;
const el=id=>document.getElementById(id);
export function syncThemeAccess(){
  if(!initialized)return;
  el('theme-settings').hidden=!cloud.hasLink()||!ready;
  if(!cloud.hasLink()&&el('theme-dialog').open){el('theme-dialog').close();applyTheme(saved);}
}
export function initTheme(){
  if(initialized)return;initialized=true;
  const dialog=el('theme-dialog'),form=el('theme-form'),message=el('theme-message'),container=el('theme-fields');
  const groups=new Map();
  for(const [group,key,label,initial] of fields){
    if(!groups.has(group)){const fieldset=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=group;fieldset.append(legend);container.append(fieldset);groups.set(group,fieldset);}
    const row=document.createElement('label'),name=document.createElement('span'),input=document.createElement('input'),code=document.createElement('span');name.textContent=label;input.type='color';input.value=initial;input.dataset.themeKey=key;code.textContent=initial;code.className='theme-hex';row.append(name,input,code);groups.get(group).append(row);
    input.addEventListener('input',()=>{draft[key]=input.value;code.textContent=input.value;applyTheme(draft);});
  }
  function refresh(){for(const input of container.querySelectorAll('input')){input.value=draft[input.dataset.themeKey]||defaults[input.dataset.themeKey];input.nextElementSibling.textContent=input.value;}}
  const select=el('theme-revision'),restore=el('theme-restore'),more=el('theme-history-more'),historyMessage=el('theme-history-message'),current=el('theme-current-revision'),reload=el('theme-history-reload');
  let revisions=[],historyBusy=false,historyGeneration=0,hasMore=false,activeRevision=null;
  const formatRevision=row=>'Revision '+row.revision+' · '+new Date(row.saved_at).toLocaleString('en-CA',{dateStyle:'medium',timeStyle:'short'})+(Object.keys(cleanTheme(row.colors)).length===0?' · Default':'');
  function historyControls(){select.disabled=saving||historyBusy||!revisions.length;restore.disabled=saving||historyBusy||!select.value;reload.disabled=saving||historyBusy;more.disabled=saving||historyBusy;more.hidden=!hasMore;}
  function renderRevisions(){
    const chosen=select.value;
    select.replaceChildren(new Option('Select a revision…',''),...revisions.map(row=>new Option(formatRevision(row)+(row.revision===activeRevision?' · Current':''),String(row.revision))));
    if(revisions.some(row=>String(row.revision)===chosen))select.value=chosen;
    historyControls();
  }
  async function fetchHistory(append=false){
    const generation=++historyGeneration;historyBusy=true;historyMessage.textContent='Loading revisions…';historyControls();
    try{
      const page=await cloud.themeHistory(append?revisions.at(-1)?.revision:null);
      if(generation!==historyGeneration||!dialog.open||!cloud.hasLink())return;
      if(!Array.isArray(page))throw Error('Revision history is unavailable.');
      revisions=append?[...revisions,...page]:page;hasMore=page.length===100;
      if(!append){activeRevision=revisions[0]?.revision??null;current.textContent=activeRevision?'Current · '+formatRevision(revisions[0]):'No saved revisions';}
      historyMessage.textContent='';renderRevisions();
    }catch(error){if(generation===historyGeneration)historyMessage.textContent=error.message;}
    finally{if(generation===historyGeneration){historyBusy=false;historyControls();}}
  }
  select.onchange=historyControls;
  reload.onclick=()=>fetchHistory();
  more.onclick=()=>fetchHistory(true);
  restore.onclick=()=>{const revision=revisions.find(row=>String(row.revision)===select.value);if(!revision||saving)return;draft=cleanTheme(revision.colors);refresh();applyTheme(draft);message.textContent='Previewing revision '+revision.revision+'. Save theme to publish as a new revision.';};
  function busy(value){saving=value;for(const control of form.querySelectorAll('button,input'))control.disabled=value;historyControls();}
  const cancel=()=>{if(saving)return;draft={...saved};applyTheme(saved);dialog.close();};
  el('theme-settings').onclick=async()=>{if(!cloud.hasLink()||dialog.open)return;draft={...saved};refresh();message.textContent='';revisions=[];hasMore=false;activeRevision=null;current.textContent='Loading revisions…';renderRevisions();dialog.showModal();fetchHistory();};
  el('theme-close').onclick=cancel;el('theme-cancel').onclick=cancel;
  dialog.addEventListener('cancel',event=>{event.preventDefault();cancel();});
  dialog.addEventListener('close',()=>{if(!dialog.open){historyGeneration++;historyBusy=false;applyTheme(saved);}});
  el('theme-reset').onclick=()=>{draft={};refresh();applyTheme(draft);message.textContent='Default colors previewed. Save to publish the reset.';};
  form.onsubmit=async event=>{event.preventDefault();if(saving||!cloud.hasLink())return;busy(true);message.textContent='Saving theme…';try{await cloud.saveTheme(cleanTheme(draft));saved=cleanTheme(draft);dialog.close();}catch(error){message.textContent=error.message;}finally{busy(false);}};
  cloud.loadTheme().then(value=>{saved=cleanTheme(value);if(!dialog.open)applyTheme(saved);ready=true;syncThemeAccess();}).catch(()=>{console.warn('Theme unavailable; using default colors.');});
  syncThemeAccess();
}
