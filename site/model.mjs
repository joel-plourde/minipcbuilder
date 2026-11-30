import {latestGpuReference,referencesFor} from './price-references.mjs';
export const categories = {gpu:'Graphics card', cpu:'Processor', board:'Motherboard', ram:'Memory', storage:'Storage', cooler:'CPU cooler', psu:'Power supply'};
export const catalog = {
  gpu: [['5080','ROG Astral RTX 5080 OC · 16 GB',2509.99],['5090','ROG Astral RTX 5090 OC · 32 GB',6019.99]],
  cpu: [['100-100001084WOF','AMD Ryzen 7 9800X3D',549.99],['100-100000719WOF','AMD Ryzen 9 9950X3D',804.99]],
  board: [['ROG STRIX X870-I GAMING WIFI','ASUS ROG Strix X870-I Gaming WiFi',475]],
  ram: [['F5-6000J3038F16GX2-TZ5NR','G.Skill Trident Z5 Neo RGB · 32 GB',800],
    ['F5-6000J3040G32GX2-TZ5NR','G.Skill Trident Z5 Neo RGB · 64 GB (2×32) CL30',1699.99]],
  storage: [['MZ-VAP2T0B/AM','Samsung 9100 PRO · 2 TB',400],['MZ-V9P2T0B/AM','Samsung 990 PRO · 2 TB',280]],
  cooler: [['IS-67-XT','ID-Cooling IS-67-XT · 67 mm',80]],
  psu: [['ROG-LOKI-1000P-SFX-L-GAMING','ASUS Loki SFX-L · 1000 W Platinum',340],['ROG-LOKI-1200T-SFX-L-GAMING','ASUS Loki SFX-L · 1200 W Titanium',450]]
};
export function preset(gpu='5080') {
  const highPower=gpu==='5080-1200';
  if(highPower)gpu='5080';
  const parts = Object.fromEntries(Object.entries(catalog).map(([key,options])=>[key,options[0][0]]));
  parts.gpu = gpu;
  parts.psu = catalog.psu[gpu==='5090'||highPower?1:0][0];
  return {version:1,name:'FF07 / RTX '+gpu+(highPower?' / 1200 W':''),finish:'black',gpuFinish:'grey',parts,charges:{},tax:false};
}
export function validate(input) {
  if (!input || input.version!==1 || typeof input.name!=='string' || !input.name.trim() || input.name.length>100 ||
      !['black','silver'].includes(input.finish) || !['black','grey','white'].includes(input.gpuFinish) || typeof input.tax!=='boolean') throw Error('Choose a MiniPCBuilder version 1 JSON file.');
  const parts = {};
  for (const [key,choices] of Object.entries(catalog)) {
    const value = input.parts?.[key];
    if (value!=='' && !choices.some(([id])=>id===value)) throw Error('Unsupported component in '+categories[key]+'.');
    parts[key]=value;
  }
  const amount=value=>Number.isFinite(value)&&value>=0&&value<=1000000;
  if(input.budget!==undefined&&!amount(input.budget))throw Error('Invalid amount in legacy build.');
  const legacyFees=input.legacyFees??input.extras??0;
  if(!amount(legacyFees))throw Error('Invalid imported fees.');
  const charges={};
  if(input.charges!==undefined){
    if(!input.charges||typeof input.charges!=='object'||Array.isArray(input.charges))throw Error('Invalid component charges.');
    const validSkus=new Set(['FF07-black','FF07-silver',...Object.values(catalog).flat().map(([id])=>id)]);
    for(const tier of ['5080','5090'])for(const finish of ['grey','white']){
      validSkus.add(items({...preset(tier),gpuFinish:finish}).find(row=>row.key==='gpu').sku);
    }
    for(const [sku,fees] of Object.entries(input.charges)){
      // Retired optional accessory from older version 1 builds.
      if(sku==='AM5-frame')continue;
      if(!validSkus.has(sku)||!amount(fees?.shipping)||!amount(fees?.duties))throw Error('Enter a valid CAD amount for shipping and duties.');
      if(fees.enabled!==undefined&&typeof fees.enabled!=='boolean')throw Error('Invalid fee selection.');
      if(fees.shipping||fees.duties||fees.enabled)charges[sku]={shipping:fees.shipping,duties:fees.duties,...(fees.enabled!==undefined?{enabled:fees.enabled}:{})};
    }
  }
  const {version,name,finish,gpuFinish,tax}=input;
  return {version,name:name.trim(),finish,gpuFinish,parts,charges,tax,...(legacyFees?{legacyFees}:{})};
}
export function items(build) {
  const rows=[{key:'case',name:'XIKII FF07 · '+build.finish,sku:'FF07-'+build.finish,price:build.finish==='silver'?1370:1190}];
  for (const [key, choices] of Object.entries(catalog)) {
    const choice=choices.find(([id])=>id===build.parts[key]);
    if (!choice) continue;
    const [id,name,price]=choice;
    const sku=key==='gpu'?'ROG-ASTRAL-RTX'+id+'-O'+(id==='5090'?'32':'16')+'G-'+(build.gpuFinish==='white'?'WHITE':'GAMING'):id;
    const reference=key==='gpu'?latestGpuReference(sku):sku==='100-100000719WOF'?referencesFor(sku).sort((a,b)=>b.date.localeCompare(a.date))[0]||null:null;
    rows.push({key,sku,name:name+(key==='gpu'?' · '+build.gpuFinish:''),price:reference?reference.price_cents/100:price,...(key==='gpu'||reference?{priceReference:reference}:{})});
  }
  return rows;
}
export function componentFees(build,sku){
  const fees=build.charges?.[sku];
  return fees && fees.enabled!==false?fees:{shipping:0,duties:0};
}
export function totalFees(build){
  return items(build).reduce((sum,{sku})=>{
    const fees=componentFees(build,sku);
    return sum+fees.shipping+fees.duties;
  },build.legacyFees??build.extras??0);
}
export const shroudAllowance=build=>build.finish==='silver'?75:0;
export function estimateBreakdown(build) {
  const base=items(build).reduce((sum,item)=>sum+item.price,0);
  // GPU price already reflects its selected retail SKU.
  const planned=base+shroudAllowance(build);
  const fees=totalFees(build);
  const round=value=>Math.round(value*100)/100;
  // Preserve the existing two-element API for exports and comparisons; both endpoints now agree.
  const components=[planned,planned].map(round);
  const total=[planned,planned].map(value=>round(value*(build.tax?1.14975:1)+fees));
  const shipping=round(fees);
  const taxes=total.map((value,i)=>build.tax?round(value-components[i]-shipping):0);
  return {components,shipping,taxes,total};
}
export function estimate(build) {return estimateBreakdown(build).total;}
export function fit(build) {
  const notes=[];
  if(build.parts.gpu && build.gpuFinish==='black') notes.push('Finish study · Graphite uses the standard metal grey / black card’s SKU and planning price.');
  const missing=Object.entries(categories).filter(([key])=>!build.parts[key]).map(([,name])=>name);
  if (missing.length) notes.push('Open slots · '+missing.join(', '));
  if(build.parts.ram && build.parts.cooler) notes.push('Check RAM clearance · Orient the IS-67-XT fins away from the 44 mm DIMMs. Confirm clearance on assembly.');
  if(build.parts.gpu==='5080' && build.parts.psu===catalog.psu[1][0]) notes.push('Power headroom · 1200 W Loki is a valid option with the RTX 5080.');
  if(build.parts.gpu==='5090' && build.parts.psu===catalog.psu[0][0]) notes.push('Power target · Your 5090 plan specifies the 1200 W Loki. The selected unit is 1000 W.');
  if(build.finish==='silver') notes.push('Case option · Confirm the Loki shroud is included. The estimate includes a $75 CAD planning allowance for it.');
  if(build.parts.board && build.parts.cpu) notes.push('Platform match · AM5 processor, Mini-ITX board and DDR5 memory platform. Use the stock CPU retention mechanism and the cooler’s included AM5 mounting hardware.');
  return notes;
}
export const money=value=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(value);

