import {money} from './model.mjs';
const shops=['Amazon.ca','Newegg.ca'];
const palette=['#80cbff','#f7b575'];
export function windowRows(rows,months,now=new Date()){
  const start=new Date(now);
  const day=start.getUTCDate();start.setUTCDate(1);start.setUTCMonth(start.getUTCMonth()-months);
  const monthEnd=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
  start.setUTCDate(Math.min(day,monthEnd));
  return rows.filter(row=>Date.parse(row.observed_at)>=start && Date.parse(row.observed_at)<=now);
}
export function historyView(rows,months,connected,listing={},status='',references=[],compact=false){
  const now=new Date();
  const filtered=windowRows(rows,months,now);
  const published=windowRows(references,months,now);
  const cards=shops.map(shop=>{
    const row=rows.find(point=>point.retailer===shop);
    let detail=connected?'Awaiting a verified observation':'Price feed is offline';
    if(row){
      const old=now-Date.parse(row.observed_at)>86400000;
      const state=row.stock==='in_stock'?'In stock · <strong class="offer-price">'+money(row.price_cents/100)+'</strong>':row.stock==='out_of_stock'?'Out of stock':'Availability unknown';
      detail=(old?'Last seen · ':'')+state+'<br>'+new Date(row.observed_at).toLocaleString('en-CA');
    }
    let link='';
    const id=shop==='Amazon.ca'?listing.asin:listing.newegg;
    const catalogUrl=id?'https://www.'+shop.toLowerCase()+(shop==='Amazon.ca'?'/dp/':'/p/')+encodeURIComponent(id):'';
    if(!id && !row) detail='Exact listing awaiting verification';
    try{const url=new URL(row?.url||catalogUrl);
      if(url.protocol==='https:' && [shop.toLowerCase(),'www.'+shop.toLowerCase()].includes(url.hostname))link='<a rel="noopener noreferrer" target="_blank" href="'+encodeURI(url.href).replaceAll('"','%22')+'">View listing ↗</a>';
    }catch{}
    return '<div><strong>'+shop+'</strong><p>'+detail+'</p>'+link+'</div>';
  }).join('');
  const points=filtered.filter(row=>shops.includes(row.retailer)&&row.stock!=='out_of_stock'&&Number.isInteger(row.price_cents)&&row.price_cents>0);
  const start=new Date(now);
  start.setUTCDate(1);
  start.setUTCMonth(start.getUTCMonth()-months);
  const endOfMonth=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
  start.setUTCDate(Math.min(now.getUTCDate(),endOfMonth));
  const prices=[...points,...published].map(row=>row.price_cents);
  const min=prices.length?Math.min(...prices):0,max=prices.length?Math.max(...prices):0;
  const pad=Math.max(max*.025,(max-min)*.15,1);
  const lower=Math.max(0,min-pad),upper=max+pad;
  const x=row=>62+(Date.parse(row.observed_at)-start)/(now-start)*490;
  const y=value=>134-(value-lower)/(upper-lower)*108;
  const ticks=Array.from({length:4},(_,index)=>{
    const value=lower+(upper-lower)*index/3,level=y(value);
    return '<path d="M62 '+level+'H552" stroke="#2d343c" stroke-dasharray="3 5"/>'+
      (prices.length?'<text x="54" y="'+(level+4)+'" text-anchor="end">'+money(value/100)+'</text>':'');
  }).join('');
  const series=shops.map((shop,index)=>{
    const samples=filtered.filter(row=>row.retailer===shop).sort((first,second)=>Date.parse(first.observed_at)-Date.parse(second.observed_at));
    let lines='',dots='',previous=null;
    for(const row of samples){
      if(row.stock==='out_of_stock'||!Number.isInteger(row.price_cents)||row.price_cents<=0){previous=null;continue;}
      if(previous) lines+='M'+x(previous)+' '+y(previous.price_cents)+'L'+x(row)+' '+y(row.price_cents);
      dots+='<circle cx="'+x(row)+'" cy="'+y(row.price_cents)+'" r="3" fill="'+(row.stock==='in_stock'?palette[index]:'#11161b')+'" stroke="'+palette[index]+'"><title>'+shop+' · '+money(row.price_cents/100)+' · '+new Date(row.observed_at).toLocaleDateString('en-CA')+'</title></circle>';
      previous=row;
    }
    return '<path d="'+lines+'" fill="none" stroke="'+palette[index]+'" stroke-width="2"/>'+dots;
  }).join('');
  const dateLabel=date=>date.toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'2-digit'});
  const stems=published.map(row=>'<path d="M'+x(row)+' 134V'+y(row.price_cents)+'" stroke="#77a5bd" opacity=".35"/>').join('');
  const diamonds=published.map(row=>'<path transform="translate('+x(row)+' '+y(row.price_cents)+')" d="M0 -5.5L5.5 0 0 5.5 -5.5 0Z" fill="#baedba"><title>'+row.date+' · '+row.retailer+' · '+money(row.price_cents/100)+'</title></path>').join('');
  let links='';
  for(let i=1;i<published.length;i++){
    const first=published[i-1],next=published[i];
    if(first.url===next.url&&first.retailer===next.retailer&&Date.parse(next.observed_at)-Date.parse(first.observed_at)===86400000){
      links+='M'+x(first)+' '+y(first.price_cents)+'L'+x(next)+' '+y(next.price_cents);
    }
  }
  const dailyLine=links?'<path d="'+links+'" fill="none" stroke="#baedba" stroke-width="1.8"/>':'';
  const count=points.length+published.length;
  const latest=[...points,...published].sort((a,b)=>Date.parse(b.observed_at)-Date.parse(a.observed_at))[0];
  const summary=latest?'<p class="chart-summary"><strong>'+money(latest.price_cents/100)+'</strong> '+(latest.date||dateLabel(new Date(latest.observed_at)))+' · '+latest.retailer+'<br><small>'+count+' recorded '+(count===1?'price':'prices')+' in this period</small></p>':'';
  const elsewhere=(rows.length||references.length)&&months<12?' · Try 1Y':'';
  const sources=published.length?'<details class="price-sources"><summary>Published CAD prices ('+published.length+')</summary>'+published.slice().reverse().map(row=>'<div><time>'+row.date+(row.date.length===7?' · day unknown':'')+'</time> <strong>'+money(row.price_cents/100)+'</strong> '+row.retailer+' · <a href="'+row.url+'" target="_blank" rel="noopener noreferrer">'+row.source+' ↗</a></div>').join('')+'</details>':'';
  const plot='<div class="plot"><svg viewBox="0 0 576 170" class="chart" role="img" aria-label="CAD price history, '+points.length+' observations and '+published.length+' historical references"><g fill="#a8b2bd" font-size="13">'+ticks+stems+series+dailyLine+diamonds+
    '<text x="62" y="159">'+dateLabel(start)+'</text><text x="552" y="159" text-anchor="end">'+dateLabel(now)+'</text></g></svg>'+
    (count?'':'<span class="plot-empty">'+(status||('No verified CAD prices in this period'+elsewhere))+'</span>')+'</div>';
  const coverage=!rows.length&&!status?'<p class="coverage">No automatic retailer checks recorded for this part. <a href="https://github.com/joel-plourde/minipcbuilder/blob/main/pricing/README.md">Price feed setup ↗</a></p>':'';
  if(compact)return summary+plot;
  return summary+plot+'<div class="legend"><span>Amazon.ca</span><span>Newegg.ca</span><small>◆ Dated CAD price · '+points.length+' feed observations</small></div>'+sources+coverage+'<div class="offergrid">'+cards+'</div>';
}

