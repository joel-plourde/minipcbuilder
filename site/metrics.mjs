import {items,estimateBreakdown,componentFees,catalog,categories,validate,fit,shroudAllowance} from './model.mjs';
const labels={case:'Chassis',gpu:'GPU',cpu:'CPU',board:'Motherboard',ram:'RAM',storage:'SSD',cooler:'Cooling',psu:'PSU'};
export const palette={gpu:'#86cafa',case:'#758ca8',ram:'#91aaa0',cpu:'#a69bc1',board:'#d0a16e',storage:'#7b9cbb',cooler:'#8c9aab',psu:'#5b788e',reserve:'#354451'};
export function budgetDistribution(build){
  const rows=items(build).map(item=>{const extra=item.key==='case'?shroudAllowance(build):0;return {key:item.key,label:labels[item.key],value:item.price+extra};}).sort((a,b)=>b.value-a.value);
  return {rows,total:rows.reduce((s,x)=>s+x.value,0)};
}
// Planning allowances, not measurements or guaranteed maximums. Reference GPUs: 360/575 W; CPU TDP: 120/170 W.
export function powerDistribution(build){
  const rows=items(build).flatMap(({key,sku})=>{
    const value=key==='gpu'?(build.parts.gpu==='5090'?600:400):key==='cpu'?(sku==='100-100000719WOF'?230:162):key==='board'?35:key==='ram'?(sku.includes('G32GX2')?12:8):key==='storage'?(sku.includes('VAP')?12:9):key==='cooler'?5:0;
    return value?[{key,label:labels[key],value}]:[];
  }).sort((a,b)=>b.value-a.value);
  const load=rows.reduce((s,x)=>s+x.value,0);
  const capacity=build.parts.psu===catalog.psu[1][0]?1200:build.parts.psu===catalog.psu[0][0]?1000:0;
  const recommended=build.parts.gpu==='5090'?1000:build.parts.gpu==='5080'?850:0;
  return {rows,load,capacity,recommended,reserve:capacity?capacity-load:null,utilization:capacity?Math.round(100*load/capacity):null};
}
export function compatibility(build){
  const required=Object.keys(catalog);
  const missing=required.filter(k=>!build.parts[k]).map(k=>categories[k]);
  const power=powerDistribution(build);
  const warnings=[];
  if(power.capacity&&power.capacity<power.recommended)warnings.push('PSU below reference recommendation');
  if(power.capacity&&power.load>power.capacity)warnings.push('Estimated load exceeds PSU rating');
  if(build.parts.gpu==='5090'&&power.capacity===1000)warnings.push('5090 reference build prefers 1200 W');
  if(build.parts.ram&&build.parts.cooler)warnings.push('Verify RAM and cooler clearance');
  if(build.finish==='silver')warnings.push('Verify included PSU shroud');
  if(build.gpuFinish==='black'&&build.parts.gpu)warnings.push('Graphite is a finish study');
  return {state:missing.length?'incomplete':warnings.length?'review':'pass',missing,warnings};
}
export function snapshot(build){const normalized=validate(build);const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;return JSON.stringify(stable(normalized));}
export function compareBuilds(left,right){
  const rows=[...new Set(['case',...Object.keys(catalog)])].map(key=>{
    const a=items(left).find(x=>x.key===key),b=items(right).find(x=>x.key===key);
    const fee=(build,item)=>item?componentFees(build,item.sku):{shipping:0,duties:0};
    const af=fee(left,a),bf=fee(right,b);
    return {key,label:labels[key],left:a?.name||'Empty slot',right:b?.name||'Empty slot',different:a?.sku!==b?.sku||a?.name!==b?.name||af.shipping!==bf.shipping||af.duties!==bf.duties,leftPrice:a?.price??null,rightPrice:b?.price??null,leftFees:af.shipping+af.duties,rightFees:bf.shipping+bf.duties};
  });
  const a=estimateBreakdown(left),b=estimateBreakdown(right);
  const delta=[Math.round((b.total[0]-a.total[1])*100)/100,Math.round((b.total[1]-a.total[0])*100)/100];
  return {rows,left:a,right:b,delta,leftPower:powerDistribution(left),rightPower:powerDistribution(right)};
}

// Preserve the model's note text, changing only presentation and classification.
export function assemblyNotes(build){
  return fit(build).map(note=>{
    const split=note.indexOf(' · ');
    const title=split<0?note:note.slice(0,split),description=split<0?'':note.slice(split+3);
    const tone=['Power headroom','Platform match'].includes(title)?'positive':['Check RAM clearance','Power target','Case option','Open slots'].includes(title)?'warning':'info';
    return {title,description,tone};
  });
}

const quickLabels={cpu:['9800X3D','9950X3D'],gpu:['5080','5090'],ram:['32 GB','64 GB'],storage:['9100','990'],psu:['1000 W','1200 W']};
export function quickChoices(key){return (catalog[key]?.length>1?catalog[key]:[]).map(([id,name],i)=>({id,label:quickLabels[key]?.[i]||name,name}));}
export function configurationName(build){const ram=quickChoices('ram').find(x=>x.id===build.parts.ram)?.label,psu=quickChoices('psu').find(x=>x.id===build.parts.psu)?.label;return [build.parts.gpu?'RTX '+build.parts.gpu:null,build.parts.cpu==='100-100000719WOF'?'9950X3D':null,ram,psu].filter(Boolean).join(' · ')||'Custom configuration';}
export function suggestedBuildName(build){return 'FF07 · '+configurationName(build);}
export function canSaveBuild(build,id,savedSnapshot,saving=false){return !saving&&(!id||snapshot(build)!==savedSnapshot);}
export function namedSave(build,name,mode,id){if(mode!=='new'&&mode!=='update')throw Error('Invalid save mode.');if(mode==='update'&&!id)throw Error('Open a saved build before updating it.');return {build:validate({...build,name:name.trim()}),id:mode==='update'?id:null};}

/* Overview reflects installed catalog selections, not the default preset. */
export function buildSpecifications(build){
  const p=build.parts,ram=quickChoices('ram').find(x=>x.id===p.ram)?.label,psu=quickChoices('psu').find(x=>x.id===p.psu)?.label;
  return [
    {key:'cpu',label:'Processor',value:p.cpu==='100-100000719WOF'?'16C / 32T':p.cpu?'8C / 16T':'Not selected'},
    {key:'gpu',label:'VRAM',value:p.gpu==='5090'?'32 GB':p.gpu==='5080'?'16 GB':'Not selected'},
    {key:'ram',label:'Memory',value:ram||'Not selected'},
    {key:'storage',label:'Storage',value:p.storage?'2 TB':'Not selected'},
    {key:'board',label:'Form factor',value:p.board?'Mini-ITX':'Not selected'},
    {key:'psu',label:'PSU',value:psu||'Not selected'}
  ];
}
// Published GPU-class averages from Tweakers' Expedition 33 benchmark table.
export const expedition33Fps=Object.freeze({
  '5080':Object.freeze({ultra:37.6,medium:62.5}),
  '5090':Object.freeze({ultra:56.4,medium:91.2})
});
export function expedition33GpuComparison(current,target){
  const before=expedition33Fps[current],after=expedition33Fps[target];
  if(!before||!after||current===target)return null;
  const vram={'5080':16,'5090':32};
  return {performance:Math.round((after.ultra/before.ultra-1)*100),vram:vram[target]-vram[current]};
}
export function expedition33Impact(build,key,nextId){
  const current=build.parts[key];
  if(key==='gpu'){
    const before=expedition33Fps[current],after=expedition33Fps[nextId];
    if(!before)return {kind:'measured',text:after.ultra+' FPS · 4K Ultra average'};
    const change=Math.round((after.ultra/before.ultra-1)*100);
    return {kind:'measured',text:before.ultra+' → '+after.ultra+' FPS · 4K Ultra ('+(change>0?'+':'')+change+'%)'};
  }
  if(key==='cpu')return {kind:'expected',text:nextId===catalog.cpu[1][0]?'Mostly GPU-bound at 4K; more cores for other workloads.':'Mostly GPU-bound at 4K; fewer cores for other workloads.'};
  if(key==='ram')return {kind:'expected',text:nextId===catalog.ram[1][0]?'32 GB already exceeds the 16 GB recommendation; extra multitasking headroom.':'32 GB still exceeds the 16 GB recommendation; less multitasking headroom.'};
  if(key==='storage')return {kind:'unverified',text:nextId===catalog.storage[0][0]?'Faster rated SSD; same 2 TB. Game load-time gain unverified.':'Same 2 TB; game load-time difference unverified.'};
  if(key==='psu'){
    const before=powerDistribution(build),after=powerDistribution({...build,parts:{...build.parts,psu:nextId}});
    const direction=before.capacity?(after.capacity>before.capacity?'More':'Less'):'Added';
    return {kind:'headroom',text:direction+' power headroom: '+after.reserve+' W estimated reserve; no direct FPS gain.'};
  }
  return {kind:'unverified',text:'No verified game-specific comparison.'};
}
export function upgradePaths(build){
  return ['gpu','cpu','ram','storage','psu'].flatMap(key=>{
    const choices=quickChoices(key),current=choices.find(x=>x.id===build.parts[key]);
    const price=id=>id?items({...build,parts:{...build.parts,[key]:id}}).find(x=>x.key===key)?.price??0:0;
    const label=x=>key==='gpu'?'RTX '+x.label:key==='storage'?x.label+' PRO':x.label;
    return choices.filter(x=>x.id!==current?.id).map(next=>{
      const delta=Math.round((price(next.id)-price(current?.id))*100)/100;
      return {key,from:current?label(current):'Empty slot',to:label(next),delta:[delta,delta],impact:expedition33Impact(build,key,next.id)};
    });
  });
}
