import {productMedia} from './product-media.mjs';
import {partIcon} from './icons.mjs';
import {renderElevation} from './visual.mjs';

export const chassisOptions=[['black','XIKII FF07 · Onyx black'],['silver','XIKII FF07 · Machined silver']];
const references={
  '100-100000719WOF':['AMD', 'https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-9-9950x3d.html'],
  cooler:['ID-Cooling','https://www.idcooling.com/product/detail?id=395&name=IS-67-XT+BLACK'],
  frame:['Thermalright','https://www.thermalright.com/product/am5-secure-frame-black/'],
  'ROG-LOKI-1200T-SFX-L-GAMING':['ASUS ROG','https://rog.asus.com/us/power-supply-units/rog-loki/rog-loki-1200t-sfx-l-gaming-model/spec/'],
  'FF07-black':['XIKII','https://xikii.com/products/ff07'],
  'FF07-silver':['XIKII','https://xikii.com/products/xikii-industry-ff07-silver']
};
export function specifications(item){
  const sku=item.sku;
  switch(item.key){
    case 'case': return {'Dimensions':'410 × 168 × 238 mm','Motherboard':'Mini-ITX','Cooler height':'67 mm maximum'};
    case 'gpu': return {'GPU':sku.includes('5090')?'RTX 5090':'RTX 5080','Memory':sku.includes('5090')?'32 GB GDDR7':'16 GB GDDR7','Slot width':'3.8 slots','Cooling':'Quad-fan Astral'};
    case 'cpu': return {'Socket':'AM5','Cores / threads':sku==='100-100000719WOF'?'16 / 32':'8 / 16','Architecture':'Zen 5','Default TDP':sku==='100-100000719WOF'?'170 W':'120 W'};
    case 'board': return {'Form factor':'Mini-ITX','Chipset':'AMD X870','Socket':'AM5','Memory type':'DDR5'};
    case 'ram': return {'Kit':sku.includes('G32GX2')?'2 × 32 GB':'2 × 16 GB','Speed':'DDR5-6000','CAS latency':'CL30','Profile':'AMD EXPO'};
    case 'storage': return {'Capacity':'2 TB','Form factor':'M.2 2280','Interface':sku.includes('VAP')?'PCIe 5.0 ×4':'PCIe 4.0 ×4'};
    case 'cooler': return {'Height':'67 mm','Fan':'120 × 15 mm','Design':'Low-profile downdraft'};
    case 'psu': return {'Output':sku.includes('1200')?'1200 W':'1000 W','Form factor':'SFX-L','Efficiency':sku.includes('1200')?'80 PLUS Titanium':'80 PLUS Platinum'};
    case 'frame': return {'Socket':'AMD AM5','Type':'CPU contact frame'};
  }
}
// Compact specifications for the assembly cards; use the same data as the detail dialog.
export function componentSummary(item){
  if(!item)return 'Select an option to complete this slot';
  const s=specifications(item);
  const fields={
    case:['Motherboard','Dimensions'],gpu:['Memory','Cooling'],cpu:['Socket','Cores / threads','Architecture'],
    board:['Form factor','Chipset','Memory type'],ram:['Kit','Speed','CAS latency','Profile'],
    storage:['Form factor','Interface'],cooler:['Height','Design'],psu:['Form factor','Efficiency'],frame:['Socket','Type']
  }[item.key]||[];
  return fields.map(key=>s?.[key]).filter(Boolean).join(' · ');
}
export function drawProduct(item,key,listing,build){
  const photo=document.getElementById('photo');
  const specs=document.getElementById('specs');
  const links=document.getElementById('product-links');
  function fallback(label){
    photo.replaceChildren();const mark=document.createElement('span');
    mark.innerHTML=partIcon(key);photo.append(mark,document.createTextNode(label));
  }
  fallback(item?'Product photo unavailable':'Empty slot');
  links.replaceChildren();specs.replaceChildren();
  if(!item) return;
  const media=productMedia[item.sku];
  if(key==='case')photo.innerHTML=renderElevation(build,'gpu');
  else if(media?.image){
    const img=new Image();img.alt=item.name+' product photo';img.decoding='async';
    const source=document.createElement('a');source.href=media.source;source.target='_blank';source.rel='noopener noreferrer';
    const caption=document.createElement('span');caption.textContent=media.credit+' ↗';
    img.onerror=()=>{if(photo.contains(img)) fallback('Product photo unavailable');};
    source.append(img,caption);photo.replaceChildren(source);img.src=media.image;
  }
  for(const [title,value] of Object.entries({...specifications(item),'Part ID':item.sku})){
    const term=document.createElement('dt'),definition=document.createElement('dd');
    term.textContent=title;definition.textContent=value;specs.append(term,definition);
  }
  const destinations=[];
  // Retailer links live exclusively in the pricing panel. Chassis uses XIKII only.
  const reference=references[item.sku]||references[key];if(reference)destinations.push(reference);
  for(const [name,url] of destinations){
    const link=document.createElement('a');link.textContent=name+' ↗';link.href=url;link.target='_blank';link.rel='noopener noreferrer';links.append(link);
  }
}
