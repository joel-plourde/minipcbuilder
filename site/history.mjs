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
export function historyView(rows,months,connected,listing={}){
  const now=new Date();
  const filtered=windowRows(rows,months,now);
  const cards=shops.map(shop=>{
    const row=rows.find(point=>point.retailer===shop);
    let detail=connected?'Awaiting a verified observation':'Price feed is offline';
    if(row){
      const old=now-Date.parse(row.observed_at)>86400000;
      const state=row.stock==='in_stock'?'In stock · '+money(row.price_cents/100):row.stock==='out_of_stock'?'Out of stock':'Availability unknown';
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
  let plot='<p class="empty">No verified price observations for this period.</p>';
  if(points.length){
    const times=points.map(row=>Date.parse(row.observed_at)),prices=points.map(row=>row.price_cents);
    const first=Math.min(...times),last=Math.max(...times),min=Math.min(...prices),max=Math.max(...prices);
    const x=row=>45+(last===first?250:(Date.parse(row.observed_at)-first)/(last-first)*500);
    const y=row=>105-(max===min?40:(row.price_cents-min)/(max-min)*80);
    const series=shops.map((shop,index)=>{
      const subset=points.filter(row=>row.retailer===shop).sort((left,right)=>Date.parse(left.observed_at)-Date.parse(right.observed_at));
      return subset.map(row=>'<circle cx="'+x(row)+'" cy="'+y(row)+'" r="4" stroke="'+palette[index]+'" fill="'+(row.stock==='in_stock'?palette[index]:'none')+'"><title>'+shop+' · '+money(row.price_cents/100)+' · '+(row.stock==='in_stock'?'in stock':'stock unknown')+' · '+new Date(row.observed_at).toLocaleDateString()+'</title></circle>').join('');
    }).join('');
    plot='<svg viewBox="0 0 590 145" class="chart" role="img" aria-label="Observed prices in Canadian dollars"><path d="M35 18V116H560" stroke="#6d8194" fill="none"/>'+series+'<g fill="#adbfce" font-size="11"><text x="35" y="135">'+new Date(first).toLocaleDateString('en-CA')+'</text><text x="555" y="135" text-anchor="end">'+new Date(last).toLocaleDateString('en-CA')+'</text></g></svg><p>Blue · Amazon.ca &nbsp; / &nbsp; Amber · Newegg.ca &nbsp; / &nbsp; '+points.length+' observations (hollow = stock unknown) · '+money(min/100)+' to '+money(max/100)+'</p>';
  }
  return '<div class="offergrid">'+cards+'</div>'+plot;
}

