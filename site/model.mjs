export const categories = {gpu:'Graphics card', cpu:'Processor', board:'Motherboard', ram:'Memory', storage:'Storage', cooler:'CPU cooler', psu:'Power supply', frame:'Contact frame'};
export const catalog = {
  gpu: [['5080','ROG Astral RTX 5080 OC · 16 GB',2509.99],['5090','ROG Astral RTX 5090 OC · 32 GB',6019.99]],
  cpu: [['100-100001084WOF','AMD Ryzen 7 9800X3D',549.99]],
  board: [['ROG STRIX X870-I GAMING WIFI','ASUS ROG Strix X870-I Gaming WiFi',475]],
  ram: [['F5-6000J3038F16GX2-TZ5NR','G.Skill Trident Z5 Neo RGB · 32 GB',800],
    ['F5-6000J3040G32GX2-TZ5NR','G.Skill Trident Z5 Neo RGB · 64 GB (2×32) CL30',1699.99]],
  storage: [['MZ-VAP2T0B/AM','Samsung 9100 PRO · 2 TB',400],['MZ-V9P2T0B/AM','Samsung 990 PRO · 2 TB',280]],
  cooler: [['IS-67-XT','ID-Cooling IS-67-XT · 67 mm',80]],
  psu: [['ROG-LOKI-1000P-SFX-L-GAMING','ASUS Loki SFX-L · 1000 W Platinum',340],['ROG-LOKI-1200T-SFX-L-GAMING','ASUS Loki SFX-L · 1200 W Titanium',450]],
  frame: [['AM5-frame','Thermalright AM5 contact frame',15]]
};
export function preset(gpu='5080') {
  const parts = Object.fromEntries(Object.entries(catalog).map(([key,options])=>[key,options[0][0]]));
  parts.gpu = gpu;
  parts.psu = catalog.psu[gpu==='5090'?1:0][0];
  return {version:1,name:'FF07 / RTX '+gpu,finish:'black',gpuFinish:'grey',parts,budget:0,extras:0,tax:false};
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
  for (const field of ['budget','extras']) if (!Number.isFinite(input[field]) || input[field]<0 || input[field]>1000000) throw Error('Enter a valid CAD amount.');
  const {version,name,finish,gpuFinish,budget,extras,tax}=input;
  return {version,name:name.trim(),finish,gpuFinish,budget,extras,tax,parts};
}
export function items(build) {
  const rows=[{key:'case',name:'XIKII FF07 · '+build.finish,sku:'FF07-'+build.finish,price:build.finish==='silver'?1370:1190}];
  for (const [key, choices] of Object.entries(catalog)) {
    const choice=choices.find(([id])=>id===build.parts[key]);
    if (!choice) continue;
    const [id,name,price]=choice;
    const sku=key==='gpu'?'ROG-ASTRAL-RTX'+id+'-O'+(id==='5090'?'32':'16')+'G-'+(build.gpuFinish==='white'?'WHITE':'GAMING'):id;
    rows.push({key,sku,name:name+(key==='gpu'?' · '+build.gpuFinish:''),price});
  }
  return rows;
}
export function estimate(build) {
  const base=items(build).reduce((sum,item)=>sum+item.price,0);
  const white=build.parts.gpu && build.gpuFinish==='white';
  const low=base+(white?100:0)+(build.finish==='silver'?50:0);
  const high=base+(white?200:0)+(build.finish==='silver'?100:0);
  return [low,high].map(value=>Math.round((value*(build.tax?1.14975:1)+build.extras)*100)/100);
}
export function fit(build) {
  const notes=[];
  if(build.parts.gpu && build.gpuFinish==='black') notes.push('Finish study · Graphite uses the standard metal grey / black card’s SKU and planning price.');
  const missing=Object.entries(categories).filter(([key])=>key!=='frame'&&!build.parts[key]).map(([,name])=>name);
  if (missing.length) notes.push('Open slots · '+missing.join(', '));
  if(build.parts.ram && build.parts.cooler) notes.push('Check RAM clearance · Orient the IS-67-XT fins away from the 44 mm DIMMs. Confirm clearance on assembly.');
  if(build.parts.gpu==='5090' && build.parts.psu===catalog.psu[0][0]) notes.push('Power target · Your 5090 plan specifies the 1200 W Loki. The selected unit is 1000 W.');
  if(build.finish==='silver') notes.push('Case option · Confirm the Loki shroud is included. The estimate allows $50–100 CAD for it.');
  if(build.parts.board && build.parts.cpu) notes.push('Platform match · AM5 processor, Mini-ITX board and DDR5 memory platform.');
  return notes;
}
export const money=value=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(value);

