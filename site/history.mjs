import {money} from './model.mjs';
import {lastAgentScan} from './price-references.mjs';
const shops=['Amazon.ca','Newegg.ca'];
const colors={'Amazon.ca':'#f2b76d','Amazon.ca marketplace':'#d99154','Newegg.ca':'#80cbff','Newegg.ca marketplace':'#6c9dcf','Canada Computers':'#e78b9b','Memory Express':'#9bd5b3','Walmart.ca':'#e7d36e','Walmart.ca marketplace':'#bfa85e','Best Buy Canada':'#b8a7fa','shopRBC':'#e8a5d6','PC-Canada':'#83d8d7','ASUS':'#c5cbd6'};
export function canadianQuote(row){
  if(!Object.hasOwn(colors,row.retailer)||row.currency&&row.currency!=='CAD')return false;
  try{
    const url=new URL(row.url),host=url.hostname.replace(/^www\./,'');
    if(url.protocol!=='https:')return false;
    if(!row.source)return host===(row.retailer==='Amazon.ca'?'amazon.ca':row.retailer==='Newegg.ca'?'newegg.ca':'');
    if(['amazon.ca','newegg.ca','walmart.ca','bestbuy.ca','canadacomputers.com','memoryexpress.com','shoprbc.com','pc-canada.com','diskprices.ca','techtracker.ca','dealcanuck.ca'].includes(host))return true;
    if(host==='nowinstock.net')return url.pathname.startsWith('/ca/');
    if(host==='pickypeacock.com'||host==='thecomparator.tech')return /^\/[a-z]{2}-ca\//i.test(url.pathname);
    if(host==='pctechvault.com')return url.searchParams.get('region')==='CA';
    if(host==='reddit.com')return /Canadian/.test(row.source);
    if(host==='basketprice.com')return /Canada/.test(row.source);
    if(host==='lowvyn.com')return row.retailer==='Amazon.ca marketplace';
    // Explicitly reviewed Canadian records from mixed-market sources.
    if(host==='pangoly.com')return url.pathname==='/en/build/share/7ace41b8-b2b2-4d8c-8c06-d68ecdb63148';
    if(host==='nxpc.nxplace.com')return row.retailer==='Amazon.ca'&&['/post/rtx-5090-at-196c-splaves-54267-point-port-royal-record-and-the-anatomy-of-an-extreme-gaming-rig-789049153758','/post/m5phoak2o7in'].includes(url.pathname);
    if(host==='github.com')return row.retailer==='Newegg.ca'&&row.source==='FF07 build notes'&&url.pathname==='/joel-plourde/minipcbuilder/blob/main/docs/price-references.md';
    return false;
  }catch{return false;}
}
export function dailyPrices(rows){
  const groups=new Map();
  for(const row of rows.filter(canadianQuote)){
    const day=row.date||row.observed_at.slice(0,10);
    const key=row.retailer+'|'+day;
    const previous=groups.get(key);
    // Provider timestamps take priority; published quotes lack reliable intra-day ordering.
    if(!previous||(!row.source&&previous.source)||(!row.source&&!previous.source&&Date.parse(row.observed_at)>Date.parse(previous.observed_at))||(row.source&&previous.source&&row.price_cents<previous.price_cents))groups.set(key,row);
  }
  return [...groups.values()].sort((a,b)=>Date.parse(a.observed_at)-Date.parse(b.observed_at)||a.retailer.localeCompare(b.retailer));
}
function periodStart(months,now){
  const start=new Date(now);
  const day=start.getUTCDate();start.setUTCDate(1);start.setUTCMonth(start.getUTCMonth()-months);
  const monthEnd=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
  start.setUTCDate(Math.min(day,monthEnd));
  return start;
}
export function windowRows(rows,months,now=new Date()){
  const start=periodStart(months,now);
  return rows.filter(row=>Date.parse(row.observed_at)>=start && (row.date?.length===10?row.date<=now.toISOString().slice(0,10):Date.parse(row.observed_at)<=now));
}
const shortDate=date=>date.toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const colorForRetailer=retailer=>colors[retailer];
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
    const row=rows.filter(p=>canadianQuote(p)&&p.retailer===shop).sort((a,b)=>Date.parse(b.observed_at)-Date.parse(a.observed_at))[0];
    const archived=dailyPrices(references.filter(p=>p.retailer===shop&&valid(p))).sort((a,b)=>Date.parse(b.observed_at)-Date.parse(a.observed_at))[0];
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
  const filtered=windowRows(rows,months,now).filter(canadianQuote);
  const published=windowRows(references,months,now).filter(row=>canadianQuote(row)&&valid(row));
  if(item?.key==='case')return '';
  const points=filtered.filter(row=>shops.includes(row.retailer)&&valid(row));
  const recorded=dailyPrices([...filtered,...published]).filter(valid);
  const count=recorded.length;
  if(!count)return rows.some(row=>canadianQuote(row)&&valid(row))||references.some(row=>canadianQuote(row)&&valid(row))?'<p class="muted">No recorded prices in this period. Try a longer range.</p>':'';
  const prices=recorded.map(p=>p.price_cents);
  const axis=priceAxis(prices),start=periodStart(months,now);
  const width=compact?352:470,left=65,right=width-17,top=20,bottom=194,height=226;
  const x=row=>+Math.min(right,Math.max(left,left+(Date.parse(row.observed_at)-start)/(now-start)*(right-left))).toFixed(2);
  const y=value=>+(bottom-(value-axis.low)/(axis.high-axis.low)*(bottom-top)).toFixed(2);
  const ticks=axis.ticks.map(value=>'<path d="M'+left+' '+y(value)+'H'+right+'" class="gridline"/><text x="'+(left-8)+'" y="'+(y(value)+4)+'" text-anchor="end">'+escapeText(money(value/100).replace(/\.00$/,'').replace(/^CA/,''))+'</text>').join('');
  const timeTicks=Array.from({length:4},(_,i)=>{
    const date=new Date(+start+(now-start)*i/3);
    const label=date.toLocaleDateString('en-CA',{month:'short',...(months<=3?{day:'numeric'}:{year:'2-digit'}),timeZone:'UTC'});
    return '<text x="'+(left+(right-left)*i/3)+'" y="216" text-anchor="'+['start','middle','middle','end'][i]+'">'+label+'</text>';
  }).join('');
  const labelFor=row=>{
    const date=row.date||shortDate(new Date(row.observed_at));
    return money(row.price_cents/100)+' · '+date+(row.date?.length===7?' (day unknown)':'')+' · '+row.retailer+(row.source?' · '+row.source:'');
  };
  const colorFor=row=>colorForRetailer(row.retailer);
  const markers=recorded.map((row,i)=>{
    const color=colorFor(row),px=x(row),py=y(row.price_cents),caption=escapeText(labelFor(row));
    const mark=row.date?.length===7?'<path d="M'+px+' '+(py-5)+'l5 5-5 5-5-5z" fill="'+color+'" stroke="#182431" stroke-width="1"/>':row.source?'<rect x="'+(px-3.5)+'" y="'+(py-3.5)+'" width="7" height="7" rx="1.8" fill="'+color+'" stroke="#182431" stroke-width="1"/>':'<circle cx="'+px+'" cy="'+py+'" r="4" fill="'+(row.stock==='in_stock'?color:'#162231')+'" stroke="'+color+'"/>';
    return '<g class="quote-point" role="button" tabindex="'+(i===count-1?0:-1)+'" aria-label="'+caption+'"><title>'+caption+'</title>'+mark+'<rect x="'+(px-5)+'" y="'+(py-7)+'" width="10" height="14" fill="transparent"/></g>';
  }).join('');
  const paths=[];
  const DAY=86400000;
  // Published records lack continuous stock information. Compare the lowest
  // exact-day published quote per retailer/day, retaining every original marker.
  // Provider observations remain separate and break on known unavailable stock.
  function drawSeries(samples,color,publishedSeries){
    let prev=null,solid='',gaps='';
    for(const row of samples){
      if(!valid(row)){prev=null;continue;}
      if(prev){
        const days=(Date.parse(row.observed_at)-Date.parse(prev.observed_at))/DAY;
        const segment='M'+x(prev)+' '+y(prev.price_cents)+'L'+x(row)+' '+y(row.price_cents);
        const sparse=publishedSeries&&(days>30||prev.date?.length===7||row.date?.length===7);
        if(sparse)gaps+=segment;
        else solid+=segment;
      }
      prev=row;
    }
    if(solid)paths.push('<path d="'+solid+'" fill="none" class="chart-trend" stroke="'+color+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>');
    if(gaps)paths.push('<path class="chart-gap" d="'+gaps+'" fill="none" stroke="'+color+'" stroke-width="2.2" stroke-dasharray="4 5" stroke-linecap="round" opacity=".72"/>');
  }
  const series=dailyPrices([...filtered,...published]);
  for(const retailer of new Set(series.map(row=>row.retailer)))drawSeries(series.filter(row=>row.retailer===retailer),colorForRetailer(retailer),true);
  const latest=recorded[count-1],low=recorded.reduce((a,b)=>a.price_cents<=b.price_cents?a:b),high=recorded.reduce((a,b)=>a.price_cents>=b.price_cents?a:b);
  const metric=(name,row,kind)=>'<div class="quote-stat" data-kind="'+kind+'"><dt>'+name+'</dt><dd>'+money(row.price_cents/100)+'</dd></div>';
  const summary='<dl class="quote-stats">'+metric('Latest plotted',latest,'latest')+metric('Period low',low,'low')+metric('Period high',high,'high')+'</dl>';
  const legend=[...new Set(recorded.map(row=>row.retailer))].sort().map(name=>'<span style="--series:'+colorForRetailer(name)+'">'+escapeText(name)+'</span>').join('');
  const plot='<div class="chart-card"><div class="chart-heading"><span>PRICE TREND · CAD</span><small>'+count+' recorded '+(count===1?'price':'prices')+'</small></div>'+summary+'<div class="chart-plot"><svg viewBox="0 0 '+width+' '+height+'" class="chart" role="group" aria-label="CAD price history, '+points.length+' observations and '+published.length+' historical references"><g class="chart-axes">'+ticks+timeTicks+'</g>'+paths.join('')+markers+'</svg></div><div class="chart-key">'+legend+'</div><aside class="recorded-price-callout"><span class="recorded-price-icon" aria-hidden="true">i</span><div><strong>Recorded price</strong><output class="quote-readout" aria-label="Selected price">'+escapeText(labelFor(latest))+'</output></div></aside><p class="chart-footnote">Canadian market only · CAD. One point per retailer/day (latest provider observation or lowest published quote); diamonds are month-only references (day unknown), squares are dated quotes and circles are provider observations. Original published quotes remain below. Lines connect the same retailer only; dotted lines mark gaps or uncertain dates. Lines are not measured prices between records.</p></div>';
  if(compact)return plot;
  const sources=published.length?'<details class="price-sources"><summary>Published CAD prices ('+published.length+')</summary>'+published.slice().reverse().map(row=>'<div><time>'+row.date+(row.date.length===7?' · day unknown':'')+'</time> <strong>'+money(row.price_cents/100)+'</strong> '+row.retailer+' · <a href="'+escapeText(row.url)+'" target="_blank" rel="noopener noreferrer">'+escapeText(row.source)+' ↗</a></div>').join('')+'</details>':'';
  return plot+sources;
}

