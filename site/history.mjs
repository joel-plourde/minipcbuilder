import {money} from './model.mjs';
import {lastAgentScan} from './price-references.mjs';
const shops=['Amazon.ca','Newegg.ca'];
const palette=['#80cbff','#f7b575'];
function periodStart(months,now){
  const start=new Date(now);
  const day=start.getUTCDate();start.setUTCDate(1);start.setUTCMonth(start.getUTCMonth()-months);
  const monthEnd=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
  start.setUTCDate(Math.min(day,monthEnd));
  return start;
}
export function windowRows(rows,months,now=new Date()){
  const start=periodStart(months,now);
  return rows.filter(row=>Date.parse(row.observed_at)>=start && Date.parse(row.observed_at)<=now);
}
const shortDate=date=>date.toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const archiveColor='#a6baff';
const colorForRetailer=retailer=>shops.includes(retailer)?palette[shops.indexOf(retailer)]:archiveColor;
function agentLink(item,retailer='Amazon.ca and Newegg.ca'){
  if(!item)return '';
  const prompt='Find dated Canadian prices for '+item.name+' (part ID '+item.sku+') on '+retailer+'. Check the exact variant, link each source, and give price in CAD, date and stock when available.';
  return '<a class="ask-agent" href="https://chatgpt.com/?q='+encodeURIComponent(prompt)+'" target="_blank" rel="noopener noreferrer" title="Open this part’s price lookup in ChatGPT">Ask Agent ↗</a>';
}
function priceAxis(prices){
  const min=Math.min(...prices),max=Math.max(...prices);
  const range=Math.max(max-min,max*.06,3);
  const magnitude=10**Math.floor(Math.log10(range/3));
  const step=[1,2,2.5,5,10].map(n=>n*magnitude).find(n=>n>=range/3);
  let low=Math.max(0,Math.floor(min/step)*step);
  let high=Math.ceil(max/step)*step;
  if(high===low){high+=step;low=Math.max(0,low-step);}
  const ticks=[];
  for(let v=low;v<=high+step*.01;v+=step)ticks.push(v);
  return {low,high,ticks};
}
const valid=row=>row.stock!=='out_of_stock'&&Number.isInteger(row.price_cents)&&row.price_cents>0;
export function retailerView(rows,listing={},references=[],item=null){
  if(!item||item.key==='case')return '';
  const visible=[],unpriced=[];
  for(const shop of shops){
    const row=rows.filter(p=>p.retailer===shop).sort((a,b)=>Date.parse(b.observed_at)-Date.parse(a.observed_at))[0];
    const archived=references.filter(p=>p.retailer===shop&&valid(p)).sort((a,b)=>Date.parse(b.observed_at)-Date.parse(a.observed_at))[0];
    const id=shop==='Amazon.ca'?listing.asin:listing.newegg;
    const catalogUrl=id?'https://www.'+shop.toLowerCase()+(shop==='Amazon.ca'?'/dp/':'/p/')+encodeURIComponent(id):'';
    const latest=row&&(!archived||Date.parse(row.observed_at)>=Date.parse(archived.observed_at))?row:archived;
    let url=null, direct=false;
    for(const candidate of [latest?.url,catalogUrl]){
      try{const parsed=new URL(candidate);if(parsed.protocol==='https:'&&[shop.toLowerCase(),'www.'+shop.toLowerCase()].includes(parsed.hostname)){url=parsed.href;direct=true;break;}}catch{}
    }
    if(!url)url='https://www.'+shop.toLowerCase()+(shop==='Amazon.ca'?'/s?k=':'/p/pl?d=')+encodeURIComponent(item.name+' '+item.sku);
    const linkStart='<a class="retailer-link" href="'+escapeText(url)+'" target="_blank" rel="noopener noreferrer">';
    const label='<span class="retailer-name">'+shop+' <span aria-hidden="true">↗</span></span>';
    if(latest&&valid(latest)){
      const state=latest.source?'Published quote · stock unverified':latest.stock==='in_stock'?'In stock when checked':'Stock unverified';
      const date=latest.date||shortDate(new Date(latest.observed_at));
      visible.push(linkStart+label+'<strong>'+money(latest.price_cents/100)+'</strong><small>'+state+' · '+escapeText(date)+(direct?'':' · search listing')+'</small></a>');
    }else{
      const state=row?.stock==='out_of_stock'?'Out of stock when checked':direct?'Price not verified':'Search retailer';
      (item.sku==='ROG-LOKI-1200T-SFX-L-GAMING'&&shop==='Amazon.ca'&&direct?visible:unpriced).push(linkStart+label+'<small>'+state+'</small></a>');
    }
  }
  return visible.join('')+(unpriced.length?'<details class="retailer-disclosure"><summary>Other retailer links ('+unpriced.length+')</summary>'+unpriced.join('')+'</details>':'');
}
export function scanUpdate(){
  return '<aside class="scan-update" aria-label="Price data update"><span class="scan-icon" aria-hidden="true">i</span><div><strong>Price data update · '+escapeText(lastAgentScan.date)+'</strong><span>'+escapeText(lastAgentScan.coverage)+'</span></div></aside>';
}
export function historyView(rows,months,connected,listing={},status='',references=[],compact=false,item=null){
  const now=new Date();
  const filtered=windowRows(rows,months,now);
  const published=windowRows(references,months,now).filter(valid);
  if(item?.key==='case')return '';
  const points=filtered.filter(row=>shops.includes(row.retailer)&&valid(row));
  const recorded=[...points,...published].sort((a,b)=>Date.parse(a.observed_at)-Date.parse(b.observed_at));
  const count=recorded.length;
  if(!count)return rows.some(valid)||references.some(valid)?'<p class="muted">No recorded prices in this period. Try a longer range.</p>':'';
  const prices=recorded.map(p=>p.price_cents);
  const axis=priceAxis(prices),start=periodStart(months,now);
  const width=compact?352:470,left=58,right=width-20,top=18,bottom=190,height=225;
  const x=row=>+(left+(Date.parse(row.observed_at)-start)/(now-start)*(right-left)).toFixed(2);
  const y=value=>+(bottom-(value-axis.low)/(axis.high-axis.low)*(bottom-top)).toFixed(2);
  const ticks=axis.ticks.map(value=>'<path d="M'+left+' '+y(value)+'H'+right+'" class="gridline"/><text x="'+(left-8)+'" y="'+(y(value)+4)+'" text-anchor="end">+'</text>').join('');
  const timeTicks=Array.from({length:4},(_,i)=>{
    const date=new Date(+start+(now-start)*i/3);
    const label=date.toLocaleDateString('en-CA',{month:'short',...(months<=3?{day:'numeric'}:{year:'2-digit'}),timeZone:'UTC'});
    return '<text x="'+(left+(right-left)*i/3)+'" y="214" text-anchor="'+['start','middle','middle','end'][i]+'">'+label+'</text>';
  }).join('');
  const labelFor=row=>{
    const date=row.date||shortDate(new Date(row.observed_at));
    return money(row.price_cents/100)+' · '+date+' · '+row.retailer;
  };
  const colorFor=row=>colorForRetailer(row.retailer);
  const markers=recorded.map((row,i)=>{
    const color=colorFor(row),px=x(row),py=y(row.price_cents),caption=escapeText(labelFor(row));
    const mark=row.source?'<rect x="'+(px-2.8)+'" y="'+(py-2.8)+'" width="5.6" height="5.6" rx="1.3" fill="'+color+'" stroke="#151d26" stroke-width=".6"/>':'<circle cx="'+px+'" cy="'+py+'" r="3.5" fill="'+(row.stock==='in_stock'?color:'#162231')+'" stroke="'+color+'"/>';
    return '<g class="quote-point" role="button" tabindex="'+(i===count-1?0:-1)+'" aria-label="'+caption+'"><title>'+caption+'</title>'+mark+'<rect x="'+(px-5)+'" y="'+(py-7)+'" width="10" height="14" fill="transparent"/></g>';
  }).join('');
  const paths=[];
  function drawSeries(samples,color,daily){
    let prev=null,line='';
    for(const row of samples){
      if(!valid(row)){prev=null;continue;}
      if(prev&&(!daily||Date.parse(row.observed_at)-Date.parse(prev.observed_at)===86400000))line+='M'+x(prev)+' '+y(prev.price_cents)+'L'+x(row)+' '+y(row.price_cents);
      prev=row;
    }
    if(line)paths.push('<path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>');
  }
  shops.forEach((shop,i)=>drawSeries(filtered.filter(p=>p.retailer===shop).sort((a,b)=>Date.parse(a.observed_at)-Date.parse(b.observed_at)),palette[i],false));
  const archives=new Map();
  for(const p of published){
    const key=p.retailer+' '+p.url;
    if(!archives.has(key))archives.set(key,[]);
    archives.get(key).push(p);
  }
  for(const samples of archives.values())drawSeries(samples.sort((a,b)=>Date.parse(a.observed_at)-Date.parse(b.observed_at)),colorForRetailer(samples[0].retailer),true);
  const latest=recorded[count-1],low=recorded.reduce((a,b)=>a.price_cents<=b.price_cents?a:b),high=recorded.reduce((a,b)=>a.price_cents>=b.price_cents?a:b);
  const metric=(name,row,kind)=>'<div class="quote-stat" data-kind="'+kind+'"><dt>'+name+'</dt><dd>'+money(row.price_cents/100)+'</dd><small>'+escapeText(row.date||shortDate(new Date(row.observed_at)))+'</small></div>';
  const summary='<dl class="quote-stats">'+metric('Last recorded',latest,'latest')+metric('Period low',low,'low')+metric('Period high',high,'high')+'</dl>';
  const legend=[...shops.filter(shop=>recorded.some(p=>p.retailer===shop)).map(shop=>[shop,colorForRetailer(shop)]),...(recorded.some(p=>!shops.includes(p.retailer))?[['Other Canadian references',archiveColor]]:[])].map(([name,color])=>'<span style="--series:'+color+'">'+name+'</span>').join('');
  const kindLegend='<div class="chart-markers-key"><span><i class="reference-marker"></i> Published quote</span><span><i class="provider-marker"></i> Provider observation</span></div>';
  const plot='<div class="chart-card"><div class="chart-heading"><span>RECORDED PRICES · CAD</span><small>'+count+' recorded '+(count===1?'price':'prices')+'</small></div>'+summary+'<div class="chart-plot"><svg viewBox="0 0 '+width+' '+height+'" class="chart" role="group" aria-label="CAD price history, '+points.length+' observations and '+published.length+' historical references"><g class="chart-axes">'+ticks+timeTicks+'</g>'+paths.join('')+markers+'</svg></div><div class="chart-key">'+legend+'</div>'+kindLegend+'<output class="quote-readout" aria-label="Selected price">'+escapeText(labelFor(latest))+'</output><div class="chart-footnote">Historical records, not live offers. Gaps between published quotes are preserved.</div></div>';
  if(compact)return plot;
  const sources=published.length?'<details class="price-sources"><summary>Published CAD prices ('+published.length+')</summary>'+published.slice().reverse().map(row=>'<div><time>'+row.date+(row.date.length===7?' · day unknown':'')+'</time> <strong>'+money(row.price_cents/100)+'</strong> '+row.retailer+' · <a href="'+row.url+'" target="_blank" rel="noopener noreferrer">'+row.source+' ↗</a></div>').join('')+'</details>':'';
  return plot+sources;
}

+(value/100).toLocaleString('en-CA',{maximumFractionDigits:2})+'</text>').join('');
  const timeTicks=Array.from({length:4},(_,i)=>{
    const date=new Date(+start+(now-start)*i/3);
    const label=date.toLocaleDateString('en-CA',{month:'short',...(months<=3?{day:'numeric'}:{year:'2-digit'}),timeZone:'UTC'});
    return '<text x="'+(left+(right-left)*i/3)+'" y="160" text-anchor="'+['start','middle','middle','end'][i]+'">'+label+'</text>';
  }).join('');
  const labelFor=row=>{
    const date=row.date||shortDate(new Date(row.observed_at));
    return money(row.price_cents/100)+' · '+date+' · '+row.retailer;
  };
  const colorFor=row=>row.source?archiveColor:palette[shops.indexOf(row.retailer)];
  const markers=recorded.map((row,i)=>{
    const color=colorFor(row),px=x(row),py=y(row.price_cents),caption=escapeText(labelFor(row));
    const mark=row.source?'<rect x="'+(px-2.8)+'" y="'+(py-2.8)+'" width="5.6" height="5.6" rx="1.3" fill="'+color+'"/>':'<circle cx="'+px+'" cy="'+py+'" r="3.5" fill="'+(row.stock==='in_stock'?color:'#162231')+'" stroke="'+color+'"/>';
    return '<g class="quote-point" role="button" tabindex="'+(i===count-1?0:-1)+'" aria-label="'+caption+'"><title>'+caption+'</title>'+mark+'<rect x="'+(px-5)+'" y="'+(py-7)+'" width="10" height="14" fill="transparent"/></g>';
  }).join('');
  const paths=[];
  function drawSeries(samples,color,daily){
    let prev=null,line='';
    for(const row of samples){
      if(!valid(row)){prev=null;continue;}
      if(prev&&(!daily||Date.parse(row.observed_at)-Date.parse(prev.observed_at)===86400000))line+='M'+x(prev)+' '+y(prev.price_cents)+'L'+x(row)+' '+y(row.price_cents);
      prev=row;
    }
    if(line)paths.push('<path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="2.2"/>');
  }
  shops.forEach((shop,i)=>drawSeries(filtered.filter(p=>p.retailer===shop).sort((a,b)=>Date.parse(a.observed_at)-Date.parse(b.observed_at)),palette[i],false));
  const archives=new Map();
  for(const p of published){
    const key=p.retailer+' '+p.url;
    if(!archives.has(key))archives.set(key,[]);
    archives.get(key).push(p);
  }
  for(const samples of archives.values())drawSeries(samples.sort((a,b)=>Date.parse(a.observed_at)-Date.parse(b.observed_at)),archiveColor,true);
  const latest=recorded[count-1],min=Math.min(...prices),max=Math.max(...prices);
  const metric=(name,value)=>'<div><dt>'+name+'</dt><dd>'+money(value/100)+'</dd></div>';
  const summary='<dl class="quote-stats">'+metric('Last recorded',latest.price_cents)+metric('Period low',min)+metric('Period high',max)+'</dl>';
  const legend=[...shops.map((shop,i)=>points.some(p=>p.retailer===shop)?[shop,palette[i]]:null),published.length?['Published price',archiveColor]:null].filter(Boolean).map(([name,color])=>'<span style="--series:'+color+'">'+name+'</span>').join('');
  const plot='<div class="chart-card">'+summary+'<svg viewBox="0 0 '+width+' '+height+'" class="chart" role="group" aria-label="CAD price history, '+points.length+' observations and '+published.length+' historical references"><g class="chart-axes">'+ticks+timeTicks+'</g>'+paths.join('')+markers+'</svg><div class="chart-key">'+legend+'<small>'+count+' recorded '+(count===1?'price':'prices')+'</small></div><output class="quote-readout">'+escapeText(labelFor(latest))+'</output></div>';
  if(compact)return plot;
  const sources=published.length?'<details class="price-sources"><summary>Published CAD prices ('+published.length+')</summary>'+published.slice().reverse().map(row=>'<div><time>'+row.date+(row.date.length===7?' · day unknown':'')+'</time> <strong>'+money(row.price_cents/100)+'</strong> '+row.retailer+' · <a href="'+row.url+'" target="_blank" rel="noopener noreferrer">'+row.source+' ↗</a></div>').join('')+'</details>':'';
  return plot+sources;
}

