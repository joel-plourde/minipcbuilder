import {catalog,categories,preset,items,validate,estimate,estimateBreakdown,fit,money,componentFees,totalFees} from './model.mjs';
import {renderCase,renderElevation,renderGpuThumbnail} from './visual.mjs';

import {installOrbit} from './orbit-controls.mjs';
import {partIcon} from './icons.mjs';
import {budgetDistribution,powerDistribution,compatibility,snapshot,compareBuilds,palette,assemblyNotes,quickChoices,configurationName,suggestedBuildName,canSaveBuild,namedSave,buildSpecifications,upgradePaths,expedition33Fps,expedition33GpuComparison} from './metrics.mjs';
import * as cloud from './cloud.mjs';
import {initTheme,syncThemeAccess} from './theme.mjs';
import {historyView,windowRows,retailerView,scanUpdate} from './history.mjs';
import {referencesFor} from './price-references.mjs';
import {chassisOptions,drawProduct,componentSummary} from './details.mjs';
const el=id=>document.getElementById(id);
const button=(title,action)=>{const node=document.createElement('button');node.textContent=title;node.onclick=action;return node;};
const opt=(value,label)=>new Option(label,value);
const draftKey='minipcbuilder.v1';
function draft(){try{return validate(JSON.parse(localStorage.getItem(draftKey)));}catch{return preset();}}
let build=draft(),privateId=null,savedSnapshot=null,view='exterior',months=3,tracked='gpu',historyRequest=0,timer;
const camera=installOrbit(el('stage'),el('reset-camera'),key=>{if(Object.hasOwn(catalog,key))openDetail(key);});
const finishNames={black:'Graphite study',grey:'Metal grey / black',white:'Arctic white'};
let offers=[],feedState='',lastSku='';
const listingIndex=fetch(new URL('./listings.json',import.meta.url)).then(response=>response.json()).catch(()=>({}));
let listing={};
let allListings={};
listingIndex.then(index=>{allListings=index;drawDetail();});
function tell(message){el('status').textContent=message;clearTimeout(timer);timer=setTimeout(()=>el('status').textContent='',6000);}
async function guard(action){try{await action();}catch(error){tell(error.message);}}
function update(){
  if(!privateId){try{localStorage.setItem(draftKey,JSON.stringify(build));}catch{tell('Browser storage is unavailable. Export to keep this build.');}}
  render();
}
function loadBuild(value,id=null){build=validate(value);privateId=id;savedSnapshot=id?snapshot(build):null;lastSku='';update();location.hash='editor';}
let viewer='still',angle='gpu';
function drawStage(){
  const still=viewer==='still';
  const displayAngle=angle;
  el('stage').dataset.viewer=viewer;el('stage').tabIndex=still?-1:0;
  el('stage').ariaLabel=still?'FF07 still preview':'3D case viewer. Drag or use arrow keys to rotate.';
  el('angle-picker').hidden=!still;el('views').hidden=still;
  document.querySelector('.camera-tools').hidden=still;

  el('still-angle').value=displayAngle;
  for(const control of el('viewer-modes').children)control.setAttribute('aria-pressed',control.dataset.viewer===viewer);
  el('stage').dataset.mode='single';
  el('stage').dataset.view=view;
  const figure=document.createElement('figure');
  figure.innerHTML=still?renderElevation(build,displayAngle):renderCase({...build,view});
  el('stage').replaceChildren(figure);
  el('stage-label').textContent=build.finish.toUpperCase()+' FF07  /  '+(build.parts.gpu?'ASTRAL '+build.parts.gpu:'EMPTY GPU BAY');
  if(still && displayAngle!=='gpu')el('stage-label').textContent='Approximate installed layout · '+displayAngle+' cutaway';
  if(!still)camera.frameModels();
  for(const control of el('views').children) control.setAttribute('aria-pressed',control.dataset.view===view);
}
const detail=el('part-detail');
function priceLabel(item){
  if(!item) return '—';
  return money(item.price);
}
function rows(){
  const selected=items(build);
  const total=1+Object.keys(catalog).length;
  el('count').dataset.complete=String(selected.length===total);
  el('count-label').textContent=selected.length+' / '+total+' parts';
  el('count').style.setProperty('--progress',String(selected.length/total));
  el('parts').replaceChildren(...Object.keys({case:true,...catalog}).map(key=>{
    const item=selected.find(row=>row.key===key);
    const row=document.createElement('div');row.className='part inspect-part';row.dataset.category=key;
    const hit=button('',()=>openDetail(key));hit.className='part-detail-hit';hit.dataset.detailKey=key;hit.setAttribute('aria-haspopup','dialog');hit.setAttribute('aria-label','Details for '+(item?.name||categories[key]||'Chassis'));
    const icon=document.createElement('i');icon.className='part-card-icon';icon.innerHTML=partIcon(key);icon.setAttribute('aria-hidden','true');
    const label=document.createElement('span'),name=document.createElement('strong'),spec=document.createElement('span');
    label.className='part-name';
    const category=document.createElement('span');category.className='part-category';category.textContent=categories[key]||'Chassis';
    name.textContent=item?.name||'Choose component';
    spec.className='part-card-spec';spec.textContent=componentSummary(item);
    label.append(category,name,spec);
    const price=document.createElement('small');price.className='row-price';
    if(item){
      const callout=document.createElement('span');callout.className='price-callout';callout.title='Planning estimate in Canadian dollars';
      const priceCaption=document.createElement('span');priceCaption.className='price-caption';priceCaption.textContent='EST. · CAD';
      const amount=document.createElement('span');amount.className='price-amount';
      const values=priceLabel(item).split(' – ');
      for(const [index,value] of values.entries()){
        if(index)amount.append(document.createTextNode(' – '),document.createElement('wbr'));
        const figure=document.createElement('span');figure.textContent=value;amount.append(figure);
      }
      callout.append(priceCaption,amount);price.append(callout);
      if(item.key==='gpu'||item.priceReference){const source=metricElement('span','row-price-source',item.priceReference?'Quote · '+item.priceReference.date:'Catalog estimate');source.title=item.priceReference?item.priceReference.retailer+' · '+item.priceReference.source+' · current stock unverified':'No dated exact-variant price available';price.append(source);}
    }else{price.classList.add('row-price-empty');price.textContent='—';}
    const fee=componentFees(build,item?.sku);
    if(fee.shipping||fee.duties){const extra=document.createElement('span');extra.className='row-fees';extra.textContent='+'+money(fee.shipping+fee.duties)+' fees';price.append(extra);}
    const chevron=document.createElementNS('http://www.w3.org/2000/svg','svg');chevron.setAttribute('class','part-card-chevron');chevron.setAttribute('viewBox','0 0 24 24');chevron.setAttribute('fill','none');chevron.setAttribute('stroke','currentColor');chevron.setAttribute('stroke-width','2');chevron.setAttribute('stroke-linecap','round');chevron.setAttribute('stroke-linejoin','round');chevron.setAttribute('aria-hidden','true');chevron.innerHTML='<path d="m9 5 7 7-7 7"/>';
    row.append(hit,icon,label);
    const choices=quickChoices(key);
    if(choices.length){
      row.classList.add('has-quick-choices');
      const group=document.createElement('div');group.className='part-quick-choices';group.setAttribute('role','group');group.setAttribute('aria-label',categories[key]+' options');
      for(const choice of choices){
        const control=button(choice.label,()=>{
          if(build.parts[key]===choice.id)return;
          build=validate({...build,parts:{...build.parts,[key]:choice.id}});update();
          Array.from(el('parts').querySelectorAll('[data-quick-key]')).find(node=>node.dataset.quickKey===key&&node.dataset.quickValue===choice.id)?.focus({preventScroll:true});
        });
        control.dataset.quickKey=key;control.dataset.quickValue=choice.id;control.title=choice.name;control.setAttribute('aria-label',choice.name);control.setAttribute('aria-pressed',String(build.parts[key]===choice.id));group.append(control);
      }
      row.append(group);
    }
    row.append(price,chevron);return row;
  }));
}
function openDetail(key){
  tracked=key;
  if(!detail.open)detail.showModal();
  drawDetail();refreshHistory();
}
function drawDetail(){
  if(!detail.open)return;
  const item=items(build).find(row=>row.key===tracked);
  el('detail-category').textContent=categories[tracked]||'Chassis';
  el('detail-title').textContent=item?.name||'Choose a component';
  el('detail-price').textContent=priceLabel(item);
  const priceSource=el('detail-price-source');priceSource.replaceChildren();priceSource.hidden=!(item?.key==='gpu'||item?.priceReference);
  if(item?.key==='gpu'||item?.priceReference){
    if(item.priceReference){const reference=item.priceReference,source=metricElement('a','',reference.retailer+' · '+reference.date+' ↗');source.href=reference.url;source.target='_blank';source.rel='noopener noreferrer';priceSource.append(source,metricElement('span','','Latest recorded exact-variant quote. Current stock and price unverified.'));}
    else priceSource.textContent='Catalog estimate only; no recorded exact-variant quote.';
  }
  const select=el('part-choice'),choices=tracked==='case'?chassisOptions:catalog[tracked];
  select.replaceChildren(...choices.map(([id,title])=>opt(id,title)));
  if(tracked!=='case')select.prepend(opt('','Empty slot'));
  select.value=tracked==='case'?build.finish:build.parts[tracked];
  listing=allListings[item?.sku]||{};
  drawProduct(item,tracked,listing,build);
  el('charges').disabled=!item;
  const fees=build.charges[item?.sku];
  el('include-fees').checked=Boolean(fees&&fees.enabled!==false);
  el('fee-fields').hidden=!el('include-fees').checked;
  for(const field of ['shipping','duties'])el(field).value=fees?.[field]||'';
}
el('include-fees').onchange=()=>{
  const sku=items(build).find(row=>row.key===tracked)?.sku;
  if(!sku)return;
  const fees={shipping:0,duties:0,...build.charges[sku],enabled:el('include-fees').checked};
  build=validate({...build,charges:{...build.charges,[sku]:fees}});update();
};
for(const field of ['shipping','duties']){
  el(field).onchange=()=>guard(async()=>{
    const input=el(field),sku=items(build).find(row=>row.key===tracked)?.sku;
    if(!sku)return;
    if(!input.reportValidity()){drawDetail();return;}
    const fees={...componentFees(build,sku),[field]:Number(input.value)};
    build=validate({...build,charges:{...build.charges,[sku]:fees}});update();
  });
}
el('clear-legacy').onclick=()=>{delete build.legacyFees;update();};
// Price history is scoped to the open component dialog.
el('part-choice').onchange=()=>{
  if(tracked==='case')build.finish=el('part-choice').value;
  else build.parts[tracked]=el('part-choice').value;
  update();
};
el('close-detail').onclick=()=>detail.close();
detail.addEventListener('close',()=>{historyRequest++;lastSku='';offers=[];document.querySelector('[data-detail-key="'+tracked+'"]')?.focus({preventScroll:true});});
detail.addEventListener('click',event=>{
  if(event.target!==detail)return;
  const box=detail.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)detail.close();
});
function paintHistory(){
  for(const group of ['months'])el(group).replaceChildren(...[1,3,6,12].map(number=>{
    const control=button(number===12?'1Y':number+'M',()=>{months=number;paintHistory();});
    control.setAttribute('aria-pressed',number===months);return control;
  }));
  if(!detail.open)return;
  const item=items(build).find(row=>row.key===tracked);
  const excluded=!item||tracked==='case';
  const refs=excluded?[]:referencesFor(item.sku);
  const hasData=offers.some(p=>p.stock!=='out_of_stock'&&Number.isInteger(p.price_cents)&&p.price_cents>0)||refs.length>0;
  const section=el('pricing-section');
  const retailer=el('retailer-links');
  const links=excluded?'':retailerView(offers,listing,refs,item);
  retailer.hidden=!links;
  retailer.innerHTML=links;
  section.hidden=excluded||!hasData;
  el('scan-update').innerHTML=excluded||!hasData?'':scanUpdate();
  el('history-status').textContent='';
  const heading=detail.querySelector('.history-heading');
  heading.hidden=excluded||!hasData;
  el('history').innerHTML=excluded?'':historyView(offers,months,cloud.configured,listing,feedState,refs,false,item);
}
for(const container of [el('history')]){
  function inspect(event){
    const point=event.target.closest('.quote-point');
    if(!point)return;
    const card=point.closest('.chart-card');
    const previous=card.querySelector('.quote-point[tabindex="0"]');
    previous?.setAttribute('tabindex','-1');
    point.setAttribute('tabindex','0');
    card.querySelector('.quote-readout').textContent=point.getAttribute('aria-label');
  }
  for(const type of ['pointerover','click','focusin'])container.addEventListener(type,inspect);
  container.addEventListener('keydown',event=>{
    const point=event.target.closest('.quote-point');
    if(!point||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const points=Array.from(container.querySelectorAll('.quote-point'));
    const index=event.key==='Home'?0:event.key==='End'?points.length-1:points.indexOf(point)+(event.key==='ArrowLeft'?-1:1);
    points[Math.max(0,Math.min(index,points.length-1))].focus();
  });
}
async function refreshHistory(){
  const sku=items(build).find(item=>item.key===tracked)?.sku;
  listing=allListings[sku]||{};
  if(!detail.open||!sku||tracked==='case'){historyRequest++;lastSku='';offers=[];feedState='';paintHistory();return;}
  if(sku===lastSku){paintHistory();return;}
  const references=referencesFor(sku);
  const yearCount=windowRows(references,12).length;
  months=yearCount?([1,3,6,12].find(period=>windowRows(references,period).length===yearCount)||12):3;
  lastSku=sku;const request=++historyRequest;offers=[];feedState='Checking observations…';paintHistory();
  try{const [result,index]=await Promise.all([cloud.observations(sku),listingIndex]);if(request!==historyRequest)return;offers=result;listing=index[sku]||{};feedState='';}
  catch{if(request!==historyRequest)return;feedState='Price feed unavailable. Reopen these details to retry.';lastSku='';}
  paintHistory();
}
function metricElement(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function rangeText(range,format=money){return range[0]===range[1]?format(range[0]):range.map(format).join(' – ');}
function distribution(node,rows,total,format){
  const bar=metricElement('div','distribution-bar');bar.setAttribute('aria-hidden','true');
  const legend=metricElement('div','distribution-legend');
  for(const row of rows){
    const segment=metricElement('span','distribution-segment');segment.style.background=palette[row.key];segment.style.flex=String(row.value);segment.title=row.label+': '+format(row.value);bar.append(segment);
    const line=metricElement('div','distribution-line'),dot=metricElement('i','distribution-dot');dot.style.background=palette[row.key];
    const name=metricElement('span','',row.label),value=metricElement('strong','',format(row.value));line.append(dot,name,value);legend.append(line);
  }
  if(total<=0)node.append(metricElement('p','metric-note','No selected load to display.'));else node.append(bar,legend);
}
function paintSaveState(){
  const state=el('save-state'),same=privateId&&savedSnapshot===snapshot(build);
  state.dataset.state=same?'saved':privateId?'dirty':'local';
  state.textContent=same?'✓ Saved':privateId?'● Unsaved changes':'○ Unsaved build';
  state.title=same?'All changes saved to your library':privateId?'Changes have not been saved to your library':'This configuration is not saved to your library';
  el('active-build-name').textContent=privateId?build.name:suggestedBuildName(build);
  const enabled=canSaveBuild(build,privateId,savedSnapshot,saving);
  el('save').disabled=!enabled;el('save').title=same?'No changes to save':'Save your configuration';
  const librarySave=el('vault-save');if(librarySave)librarySave.disabled=!enabled;
}
function paintInsights(){
  function glyph(key){const icon=metricElement('i','insight-icon');icon.innerHTML=partIcon(key);icon.setAttribute('aria-hidden','true');return icon;}
  el('build-specifications').replaceChildren(...buildSpecifications(build).map(spec=>{
    const cell=metricElement('div','build-spec-cell');
    const title=metricElement('dt','');title.append(glyph(spec.key),metricElement('span','',spec.label));
    cell.append(title,metricElement('dd','',spec.value));return cell;
  }));
  const gaming=el('gaming-reference'),fps=expedition33Fps[build.parts.gpu];
  gaming.replaceChildren();
  gaming.append(metricElement('p','gaming-reference-kicker','EXPEDITION 33 · 4K'),metricElement('strong','gaming-reference-gpu',build.parts.gpu?'RTX '+build.parts.gpu:'No GPU selected'));
  if(fps){
    const stats=metricElement('div','gaming-reference-stats');
    for(const [label,value] of [['Ultra',fps.ultra],['Medium',fps.medium]]){
      const stat=metricElement('div','gaming-reference-stat');stat.append(metricElement('span','',label),metricElement('strong','',value+' FPS'));stats.append(stat);
    }
    gaming.append(stats);
  }
  gaming.append(metricElement('p','gaming-reference-note',fps?'Published GPU-class averages, not a measurement of this FF07 build.':'Select a graphics card to see published performance.'));
  const signed=value=>value===0?money(0):(value>0?'+':'−')+money(Math.abs(value));
  el('upgrade-paths').replaceChildren(...upgradePaths(build).map(path=>{
    const row=metricElement('div','upgrade-row');row.dataset.category=path.key;
    const label=metricElement('div','upgrade-label');
    const transition=metricElement('strong','upgrade-transition');
    const arrow=metricElement('span','upgrade-arrow','→');
    transition.append(metricElement('span','upgrade-from',path.from),arrow,metricElement('span','upgrade-to',path.to));
    label.append(metricElement('span','upgrade-category',categories[path.key]),transition);
    const delta=metricElement('strong','upgrade-delta',rangeText(path.delta,signed));
    delta.dataset.direction=path.delta[0]>0?'increase':path.delta[1]<0?'decrease':'neutral';
    const benefit=metricElement('p','upgrade-benefit',path.impact.text);benefit.dataset.kind=path.impact.kind;
    row.append(glyph(path.key),label,delta,benefit);
    if(path.key==='gpu'){
      const current=expedition33Fps[build.parts.gpu],target=expedition33Fps[path.to.replace('RTX ','')];
      if(current&&target){
        const chart=metricElement('div','upgrade-fps-chart');
        chart.setAttribute('aria-label','Published 4K Ultra average FPS comparison');
        chart.append(metricElement('p','upgrade-fps-heading','4K Ultra · Published average FPS'));
        const max=Math.max(70,Math.ceil(Math.max(current.ultra,target.ultra)/10)*10);
        for(const [name,value,isTarget] of [[path.from,current.ultra,false],[path.to,target.ultra,true]]){
          const line=metricElement('div','upgrade-fps-line');line.dataset.target=String(isTarget);line.dataset.slower=String(target.ultra<current.ultra);
          const track=metricElement('span','upgrade-fps-track'),fill=metricElement('span','upgrade-fps-fill');
          fill.style.width=(100*value/max)+'%';track.setAttribute('aria-hidden','true');track.append(fill);
          line.append(metricElement('span','',name),track,metricElement('span','upgrade-fps-value',value+' FPS'));chart.append(line);
        }
        const comparison=expedition33GpuComparison(build.parts.gpu,path.to.replace('RTX ',''));
        const highlights=metricElement('div','upgrade-highlights');
        const sign=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
        for(const [key,title,value,unit] of [
          ['performance',comparison.performance>=0?'Performance improvement':'Performance reduction',comparison.performance,'%'],
          ['vram',comparison.vram>=0?'Additional VRAM':'VRAM reduction',comparison.vram,' GB']
        ]){
          const stat=metricElement('div','upgrade-highlight');stat.dataset.metric=key;stat.dataset.direction=value>=0?'increase':'decrease';
          stat.append(metricElement('span','upgrade-highlight-label',title),metricElement('strong','upgrade-highlight-value',sign(value)+unit));highlights.append(stat);
        }
        const source=metricElement('p','upgrade-fps-source');
        const link=metricElement('a','','Tweakers GPU benchmarks');link.href='https://tweakers.net/best-buy-guide/videokaarten/benchmarks';link.target='_blank';link.rel='noopener noreferrer';
        source.append(document.createTextNode('Source: '),link,document.createTextNode('. These are measured GPU-class results, not measurements of your exact FF07 build.'));
        chart.append(highlights,source);
        row.append(chart);
      }
    }
    return row;
  }));
}
function paintMetrics(){
  const check=compatibility(build),status=el('compatibility');
  status.dataset.state=check.state;
  const description=check.state==='incomplete'?'Open slots: '+check.missing.join(', '):check.state==='review'?check.warnings.join(' · '):'Selected parts match the catalog checks; physical fit still needs verification.';
  const link=metricElement('a','compatibility-detail','Assembly notes ↗');link.href='#assembly-notes-title';link.onclick=event=>{event.preventDefault();el('assembly-notes-title').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};
  const header=metricElement('strong','compatibility-label',check.state==='pass'?'✓ Catalog checks passed':check.state==='review'?'◉ Compatibility review':'○ Incomplete build');
  const summary=metricElement('span','compatibility-summary',check.state==='review'?check.warnings.length+' '+(check.warnings.length===1?'item':'items')+' to check':check.state==='incomplete'?check.missing.length+' open '+(check.missing.length===1?'slot':'slots'):'Physical fit unverified');
  summary.title=description;
  status.replaceChildren(header,summary,link);
  const budget=budgetDistribution(build),budgetNode=el('budget-distribution');budgetNode.replaceChildren();distribution(budgetNode,budget.rows,budget.total,money);
  const power=powerDistribution(build),powerNode=el('power-distribution');powerNode.replaceChildren();
  const hero=metricElement('div','power-hero');
  const amount=metricElement('div','power-hero-amount');
  amount.append(metricElement('strong','',power.load+' W'));
  if(power.capacity)amount.append(metricElement('span','power-capacity','/ '+power.capacity+' W'));
  hero.append(amount);
  powerNode.append(hero);
  if(!power.capacity)powerNode.append(metricElement('p','metric-note','Select a PSU to calculate reserve.'));
  const rows=[...power.rows];if(power.reserve>0)rows.push({key:'reserve',label:'PSU reserve',value:power.reserve});
  distribution(powerNode,rows,Math.max(power.load,power.capacity),v=>v+' W');
  if(power.capacity){
    const readout=metricElement('div','power-summary');
    const load=metricElement('div','power-stat'),reserve=metricElement('div','power-stat power-reserve-stat');
    load.append(metricElement('span','','Estimated load'),metricElement('strong','',power.utilization+'%'));
    reserve.append(metricElement('span','',power.reserve>=0?'Estimated reserve':'Over capacity'),metricElement('strong','',Math.abs(power.reserve)+' W'));
    readout.dataset.warning=String(power.reserve<0);readout.append(load,reserve);powerNode.append(readout);
  }
  if(power.recommended){
    const recommendation=metricElement('div','power-recommendation');
    const label=metricElement('span','','Recommended PSU');
    label.title='Reference GPU manufacturer PSU recommendation';
    recommendation.append(label,metricElement('strong','',power.recommended+' W'));
    powerNode.append(recommendation);
  }
  paintInsights();paintSaveState();
}
function render(){
  for(const key of ['finish','gpuFinish'])for(const control of el(key).querySelectorAll('[data-finish]'))control.setAttribute('aria-pressed',String(control.dataset.finish===build[key]));
  const selected=el('selected-finish');
  const finishChip=(finish,label)=>{const chip=metricElement('span','finish-summary-chip',label);chip.dataset.finish=finish;return chip;};
  selected.replaceChildren(finishChip(build.finish,build.finish==='black'?'Onyx black':'Machined silver'),finishChip(build.gpuFinish,finishNames[build.gpuFinish]));
  el('tax').checked=build.tax;
  const costs=estimateBreakdown(build);
  const formatRange=range=>range[0]===range[1]?money(range[0]):range.map(money).join(' – ');
  el('total').textContent=formatRange(costs.total);
  el('component-total').textContent=formatRange(costs.components);
  el('fee-total').textContent=money(costs.shipping);
  el('tax-total').textContent=formatRange(costs.taxes);
  el('legacy-fees').hidden=!build.legacyFees;
  if(build.legacyFees)el('legacy-fees').querySelector('span').textContent=money(build.legacyFees)+' in unassigned fees from this older build.';
  el('notes').replaceChildren(...assemblyNotes(build).map(note=>{
    const li=metricElement('li','fit-note');li.dataset.tone=note.tone;
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.8');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');icon.setAttribute('aria-hidden','true');
    icon.innerHTML=note.tone==='positive'?'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5 5.5-6"/>':note.tone==='warning'?'<path d="M10.3 4.6 2.7 18a1.5 1.5 0 0 0 1.3 2.2h16a1.5 1.5 0 0 0 1.3-2.2L13.7 4.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 3h.01"/>':'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>';
    const body=metricElement('div','fit-note-body');body.append(metricElement('strong','fit-note-title',note.title),metricElement('span','fit-note-description',note.description));li.append(icon,body);return li;
  }));
  rows();paintMetrics();drawStage();drawDetail();refreshHistory();
}
for(const key of ['finish','gpuFinish']){
  for(const control of el(key).querySelectorAll('[data-finish]')){
    const value=control.dataset.finish;
    control.querySelector('.finish-thumbnail').innerHTML=key==='finish'?renderElevation({finish:value,gpuFinish:'grey',parts:{gpu:'5080'}},'gpu'):renderGpuThumbnail(value);
    control.onclick=()=>guard(async()=>{build=validate({...build,[key]:value});update();});
  }
}
el('tax').onchange=()=>guard(async()=>{build=validate({...build,tax:el('tax').checked});update();});
el('still-angle').onchange=event=>{angle=event.target.value;drawStage();};
el('viewer-modes').onclick=event=>{if(event.target.dataset.viewer){viewer=event.target.dataset.viewer;drawStage();}};
el('stage').addEventListener('click',event=>{const key=event.target.closest('[data-part]')?.dataset.part;if(viewer==='still'&&Object.hasOwn(catalog,key))openDetail(key);});
el('views').onclick=event=>{if(event.target.dataset.view){view=event.target.dataset.view;camera.reset(view==='interior');drawStage();}};
el('new').onclick=()=>{if(!confirm('Start an empty FF07 build? Export or save your current changes to keep them.'))return;const fresh=preset();fresh.name='Untitled FF07';for(const key of Object.keys(fresh.parts))fresh.parts[key]='';loadBuild(fresh);};
el('import').onclick=()=>el('file').click();
el('file').onchange=()=>guard(async()=>{const file=el('file').files[0];el('file').value='';if(!file)return;if(file.size>32000)throw Error('Build files must be under 32 KB.');loadBuild(JSON.parse(await file.text()));tell('Imported build.');});
function download(extension,body,name=build.name){
  const url=URL.createObjectURL(new Blob([body],{type:extension==='json'?'application/json':'text/markdown'}));
  const link=document.createElement('a');link.href=url;link.download=(name.replace(/[^a-z0-9-]+/gi,'-')||'FF07')+'.'+extension;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
el('export').onclick=()=>download('json',JSON.stringify(build,null,2));
el('markdown').onclick=()=>download('md',['# '+build.name,'','Planning estimates in CAD.','',...items(build).map(item=>{
  const fees=componentFees(build,item.sku);
  return '- '+item.name+' ('+item.sku+') · '+priceLabel(item)+' · shipping '+money(fees.shipping)+' · duties '+money(fees.duties);
}),...(build.legacyFees?['Unassigned imported fees: '+money(build.legacyFees)]:[]),'','Estimated total: '+el('total').textContent,'',...fit(build).map(note=>'- '+note)].join('\n'));
el('print').onclick=()=>window.print();
for(const id of ['export','markdown','print'])el(id).addEventListener('click',()=>document.querySelector('.export-menu').open=false);
// Fullscreen is optional; a fixed overlay is the fallback for unsupported browsers.
const preview=el('stage').closest('.preview'),expand=el('expand-preview');
function syncPreview(){const active=document.fullscreenElement===preview||preview.classList.contains('preview-expanded');expand.setAttribute('aria-label',active?'Exit expanded preview':'Expand chassis preview');expand.title=expand.getAttribute('aria-label');expand.setAttribute('aria-pressed',String(active));expand.querySelector('path').setAttribute('d',active?'M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5':'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5');camera.frameModels();}
function closeExpanded(){preview.classList.remove('preview-expanded');document.body.classList.remove('preview-overlay-open');syncPreview();}
expand.onclick=async()=>{if(document.fullscreenElement===preview){await document.exitFullscreen();return;}if(preview.classList.contains('preview-expanded')){closeExpanded();return;}try{if(preview.requestFullscreen){await preview.requestFullscreen();return;}}catch{}preview.classList.add('preview-expanded');document.body.classList.add('preview-overlay-open');syncPreview();};
document.addEventListener('fullscreenchange',syncPreview);document.addEventListener('keydown',event=>{if(event.key==='Escape'&&preview.classList.contains('preview-expanded'))closeExpanded();});
let pendingSave=false,saving=false;
const ownerRoute=()=>cloud.hasLink()?'#saved':'#private-builds';
const saveDialog=el('save-dialog'),saveForm=el('save-form');
function selectedSaveMode(){return saveForm.elements['save-mode'].value||'new';}
function updateSaveMode(){
  const isUpdate=selectedSaveMode()==='update';
  el('save-name').value=isUpdate?build.name:suggestedBuildName(build);
  el('confirm-save').textContent=!cloud.configured?'Download JSON':isUpdate?'Update build':'Save new build';
}
function openSaveDialog(){
  if(!canSaveBuild(build,privateId,savedSnapshot,saving))return;
  if(cloud.configured&&!cloud.signedIn()){pendingSave=true;location.hash=ownerRoute();return;}
  el('save-modes').hidden=!cloud.configured;
  el('update-mode').hidden=!privateId;saveForm.elements['save-mode'].value='new';
  el('save-dialog-subtitle').textContent=cloud.configured?'Save your configuration to your private library.':'Save a named JSON copy to your device.';
  el('save-config').textContent=configurationName(build);el('save-estimate').textContent=rangeText(estimate(build));
  el('save-error').hidden=true;updateSaveMode();
  if(!saveDialog.open)saveDialog.showModal();el('save-name').focus();el('save-name').select();
}
function closeSaveDialog(){if(!saving&&saveDialog.open)saveDialog.close();}
el('close-save-dialog').onclick=closeSaveDialog;el('cancel-save').onclick=closeSaveDialog;
saveDialog.addEventListener('cancel',event=>{if(saving)event.preventDefault();});
saveForm.addEventListener('change',event=>{if(event.target.name==='save-mode')updateSaveMode();});
el('save').onclick=openSaveDialog;
saveForm.onsubmit=async event=>{
  event.preventDefault();if(saving)return;
  const error=el('save-error');error.hidden=true;
  try{
    const request=namedSave(build,el('save-name').value,selectedSaveMode(),privateId);
    if(!cloud.configured){download('json',JSON.stringify(request.build,null,2),request.build.name);saveDialog.close();tell('Saved a JSON copy to this device.');return;}
    saving=true;paintSaveState();
    for(const input of saveForm.querySelectorAll('input,button'))input.disabled=true;
    const savedId=await cloud.save(request.build,request.id);
    build=request.build;privateId=savedId;savedSnapshot=snapshot(build);update();saveDialog.close();tell('Saved '+build.name+' to your private library.');
    if(!el('saved').hidden)await vault();
  }catch(e){error.textContent=e.message;error.hidden=false; if(!saveDialog.open)tell(e.message);}
  finally{saving=false;for(const input of saveForm.querySelectorAll('input,button'))input.disabled=false;paintSaveState();}
};
const guide='https://github.com/joel-plourde/minipcbuilder/blob/main/docs/self-hosting.md';
async function vault(){
  const node=el('vault');
  if(!cloud.signedIn()){
    node.innerHTML='<h2>Private build library</h2><p>The owner can save configurations here. Everyone can use the studio and export builds.</p><a href="'+guide+'">Set up your own workspace ↗</a>';
    if(cloud.configured && ['#owner','#private-builds'].includes(location.hash)){
      const form=document.createElement('form');form.innerHTML='<label>Owner email<input type="email" autocomplete="username" required name="email"></label><label>Password<input type="password" autocomplete="current-password" required name="password"></label><button class="primary">Sign in</button>';
      if(pendingSave)node.querySelector('p').textContent='Sign in with your owner account to save this configuration to your private library.';
      form.onsubmit=event=>{event.preventDefault();guard(async()=>{
        const values=new FormData(form);
        await cloud.signIn(values.get('email'),values.get('password'));form.reset();
        if(pendingSave){pendingSave=false;location.hash='editor';await route();openSaveDialog();}
        else await vault();
      });};node.append(form);
      if(pendingSave)node.append(button('Download a JSON copy instead',()=>download('json',JSON.stringify(build,null,2))));
    }else if(cloud.configured)node.insertAdjacentHTML('beforeend','<p>Open your private workspace bookmark to unlock this library.</p>');
    return;
  }
  node.textContent='Loading saved builds…';
  let list;try{list=await cloud.library();}catch(error){cloud.clearLink();syncThemeAccess();node.textContent='Private link expired or unavailable. Open the owner sign-in page to recover access.';node.append(button('Owner sign-in',()=>{location.hash='private-builds';}));throw error;}
  const librarySave=button('Save current build',openSaveDialog);librarySave.id='vault-save';librarySave.disabled=!canSaveBuild(build,privateId,savedSnapshot,saving);
  node.replaceChildren(librarySave,button('Sign out',()=>guard(async()=>{try{await cloud.signOut();}finally{syncThemeAccess();if(privateId){privateId=null;savedSnapshot=null;build=draft();render();}await vault();}})));
  if(cloud.passwordSession())node.append(button('Create or rotate private link',()=>guard(async()=>{if(!confirm('Create a new private link? Any previous private link will stop working.'))return;const link=await cloud.createLink();const field=document.createElement('input');field.readOnly=true;field.value=link;field.setAttribute('aria-label','Private workspace link');node.prepend(field);field.select();try{await navigator.clipboard.writeText(link);tell('Private link copied. Bookmark it and keep it secret.');}catch{tell('Copy and bookmark the private link.');}})));
  if(list.length>=2)node.append(savedComparison(list));
  for(const record of list){
    const row=document.createElement('div');row.className='vaultrow';const title=document.createElement('strong');title.textContent=record.build.name;
    row.append(title,button('Open build & offers',()=>guard(async()=>loadBuild(record.build,record.id))));node.append(row);
  }
}
function savedComparison(list){
  const section=metricElement('section','saved-comparison');
  const heading=metricElement('h2','','Compare saved builds');section.append(heading);
  const controls=metricElement('div','comparison-selects'),selectors=[0,1].map(index=>{
    const label=metricElement('label','',index===0?'Build A':'Build B'),select=document.createElement('select');
    select.replaceChildren(...list.map(record=>opt(record.id,record.build.name)));select.selectedIndex=index;label.append(select);controls.append(label);return select;
  });const output=metricElement('div','comparison-output');section.append(controls,output);
  function paint(){
    const a=list.find(r=>r.id===selectors[0].value),b=list.find(r=>r.id===selectors[1].value);output.replaceChildren();
    if(!a||!b||a.id===b.id){output.textContent='Choose two different saved builds.';return;}
    const data=compareBuilds(a.build,b.build),table=metricElement('table','compare-table'),head=document.createElement('thead'),body=document.createElement('tbody');
    const row=(parent,values,header=false,changed=false)=>{const tr=document.createElement('tr');if(changed)tr.className='compare-changed';for(const value of values)tr.append(metricElement(header?'th':'td','',value));parent.append(tr);};
    row(head,['Component',a.build.name,b.build.name],true);
    for(const item of data.rows){const describe=(name,price,fees)=>name+(price===null?'':' · '+money(price))+(fees?' + '+money(fees)+' fees':'');row(body,[item.label,describe(item.left,item.leftPrice,item.leftFees),describe(item.right,item.rightPrice,item.rightFees)],false,item.different);}
    row(body,['Estimated total',rangeText(data.left.total),rangeText(data.right.total)],false,true);
    row(body,['Planning load',data.leftPower.load+' W',data.rightPower.load+' W']);
    row(body,['PSU reserve',data.leftPower.reserve===null?'No PSU':data.leftPower.reserve+' W',data.rightPower.reserve===null?'No PSU':data.rightPower.reserve+' W']);
    table.append(head,body);const scroll=metricElement('div','comparison-scroll');scroll.append(table);
    const signed=v=>v>0?'+'+money(v):money(v);
    output.append(metricElement('p','compare-delta','Estimated difference (B − A): '+rangeText(data.delta,signed)),scroll,metricElement('p','metric-note','Highlighted rows differ. GPU prices use the latest recorded exact-variant quote; other parts use catalog estimates. Total includes the silver chassis shroud allowance, selected fees and tax settings.'));
  }
  selectors.forEach(s=>s.onchange=paint);paint();return section;
}
async function route(){
  const hash=location.hash;
  if(hash.startsWith('#access=')){
    const key=hash.slice(8);
    history.replaceState(null,'',location.pathname+location.search+'#saved');
    try{await cloud.acceptLink(key);tell('Private workspace unlocked.');}catch(error){cloud.clearLink();tell(error.message);}
  }
  if(!['#owner','#private-builds','#saved'].includes(location.hash))pendingSave=false;
  const saved=['#saved','#owner','#private-builds'].includes(location.hash);
  if(saved&&preview.classList.contains('preview-expanded'))closeExpanded();
  el('saved').hidden=!saved;el('editor').hidden=saved;
  for(const link of document.querySelectorAll('nav a'))link.classList.toggle('active',link.hash===(saved?'#saved':'#editor'));
  syncThemeAccess();
  const unlocked=Boolean(cloud.signedIn());
  for(const svg of document.querySelectorAll('.nav-lock'))svg.classList.toggle('unlocked',unlocked);
  if(saved)guard(vault);
}
if(new URLSearchParams(location.hash.slice(1)).has('access_token')){
  history.replaceState(null,'',location.pathname+'#private-builds');
  tell('Email confirmed. Sign in to open your library.');
}
initTheme();window.addEventListener('hashchange',route);render();route();

