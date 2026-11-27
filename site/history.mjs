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
export function historyView(rows,months,connected,listing={},status=''){
  const now=new Date();
  const filtered=windowRows(rows,months,now);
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
  const prices=points.map(row=>row.price_cents);
  const min=points.length?Math.min(...prices):0,max=points.length?Math.max(...prices):0;
  const pad=Math.max(max*.025,(max-min)*.15,1);
  const lower=Math.max(0,min-pad),upper=max+pad;
  const x=row=>62+(Date.parse(row.observed_at)-start)/(now-start)*490;
  const y=value=>134-(value-lower)/(upper-lower)*108;
  const ticks=Array.from({length:4},(_,index)=>{
    const value=lower+(upper-lower)*index/3,level=y(value);
    return '<path d="M62 '+level+'H552" stroke="#2d343c" stroke-dasharray="3 5"/>'+
      (points.length?'<text x="54" y="'+(level+4)+'" text-anchor="end">'+money(value/100)+'</text>':'');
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
  const plot='<div class="plot"><svg viewBox="0 0 576 170" class="chart" role="img" aria-label="CAD price history, '+points.length+' observations"><g fill="#a8b2bd" font-size="11">'+ticks+series+
    '<text x="62" y="159">'+dateLabel(start)+'</text><text x="552" y="159" text-anchor="end">'+dateLabel(now)+'</text></g></svg>'+
    (points.length?'':'<span class="plot-empty">'+(status?'Chart awaiting data':'No verified prices in this period')+'</span>')+'</div>';
  return plot+'<div class="legend"><span>Amazon.ca</span><span>Newegg.ca</span><small>'+points.length+' observations'+(points.some(row=>row.stock==='unknown')?' · Hollow points indicate unknown stock':'')+'</small></div><div class="offergrid">'+cards+'</div>';
}

