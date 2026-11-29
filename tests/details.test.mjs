import test from 'node:test';
import assert from 'node:assert/strict';
import {preset,catalog,items} from '../site/model.mjs';
import {productMedia} from '../site/product-media.mjs';
import {specifications,componentSummary} from '../site/details.mjs';
import {partIcon} from '../site/icons.mjs';
import {historyView,retailerView,scanUpdate} from '../site/history.mjs';

test('every selectable component has specifications and an attributed HTTPS product image',()=>{
  for(const [key,choices] of Object.entries(catalog)){
    for(const [choice] of choices){
      for(const finish of ['black','silver']){
        for(const gpuFinish of ['grey','white','black']){
          const build={...preset(),finish,gpuFinish};build.parts[key]=choice;
          for(const item of items(build)){
            assert.ok(Object.keys(specifications(item)).length>=2,item.sku);
            const media=productMedia[item.sku];
            assert.ok(media?.credit,item.sku);
            assert.equal(new URL(media.image).protocol,'https:');
            assert.equal(new URL(media.source).protocol,'https:');
          }
        }
      }
    }
  }
});

test('missing retailer quotes stay collapsed beneath the product image; empty history is hidden',()=>{
  const item=items(preset()).find(part=>part.key==='cpu');
  const html=retailerView([], {asin:'B0DKFMSMYK'}, [],item);
  assert.match(html,/<details class="retailer-disclosure">/);
  assert.ok(html.includes('https://www.amazon.ca/dp/B0DKFMSMYK'));
  assert.match(html,/Price not verified/);
  assert.doesNotMatch(html,/class="chart"/);
  assert.equal(historyView([],3,false,{asin:'B0DKFMSMYK'},'',[],false,item),'');
});
test('retailer prices use one link per shop, and chassis excludes retailer pricing',()=>{
  const item=items(preset()).find(part=>part.key==='cpu');
  const row={retailer:'Amazon.ca',price_cents:52999,stock:'in_stock',observed_at:new Date().toISOString(),url:'https://www.amazon.ca/dp/B0DKFMSMYK'};
  const html=retailerView([row],{},[],item);
  assert.match(html,/\$529\.99/);
  assert.equal((html.match(/amazon\.ca\/dp\//g)||[]).length,1);
  assert.match(html,/Other retailer links \(1\)/);
  assert.doesNotMatch(historyView([row],3,true,{},'',[],false,item),/retailer-link/);
  assert.equal(retailerView([],{},[],{key:'case'}),'');
  assert.equal(historyView([row],3,true,{},'',[],false,{key:'case'}),'');
  assert.match(scanUpdate(),/Price data update/);
});
test('history chart plots actual prices and breaks across unavailable stock',()=>{
  const row=(days,price_cents,stock='in_stock')=>({retailer:'Amazon.ca',price_cents,stock,url:'https://www.amazon.ca/dp/example',observed_at:new Date(Date.now()-days*86400000).toISOString()});
  const chart=historyView([row(1,12000),row(2,null,'out_of_stock'),row(3,13000),row(4,14000)],1,true);
  assert.match(chart,/3 observations/);
  assert.equal((chart.match(/<circle /g)||[]).length,3);
  assert.match(chart,/<path d="M[\d. -]+L[\d. -]+" fill="none"/);
  assert.equal(historyView([],1,true),'');
  assert.doesNotMatch(historyView([],1,true),/<circle /);
});

test('assembly cards summarize every selectable component and use an FF07 chassis icon',()=>{
  for(const [key,choices] of Object.entries(catalog))for(const [sku] of choices){const b=preset();b.parts[key]=sku;const item=items(b).find(x=>x.key===key);assert.ok(componentSummary(item).includes(' · '),sku);assert.doesNotMatch(componentSummary(item),/undefined/);}
  const chassis=items(preset()).find(x=>x.key==='case');assert.match(componentSummary(chassis),/Mini-ITX.*410/);assert.match(componentSummary(null),/Select/);const icon=partIcon('case');assert.equal((icon.match(/a1\.8 1\.8 0 1 0 3\.6 0/g)||[]).length,3);assert.match(icon,/M3\.5 17\.7h17/);
});

test('9950X3D has its own product specs and 1200W Loki direct Amazon link is visible without a quote',()=>{const b=preset();b.parts.cpu='100-100000719WOF';const cpu=items(b).find(x=>x.key==='cpu');assert.equal(specifications(cpu)['Cores / threads'],'16 / 32');assert.equal(cpu.price,804.99);const psu=items(preset('5080-1200')).find(x=>x.key==='psu');const html=retailerView([],{asin:'B0DHFVYNZC'},[],psu);assert.match(html,/amazon\.ca\/dp\/B0DHFVYNZC/);assert.ok(html.indexOf('B0DHFVYNZC')<html.indexOf('<details'));assert.match(html,/Price not verified/);});

test('chart separates retailer colors and never draws cross-retailer trends',()=>{
 const stamp=days=>new Date(Date.now()-days*86400000).toISOString();
 const ref=(days,price,retailer,url)=>({retailer,price_cents:price,source:'Published reference',date:stamp(days).slice(0,10),observed_at:stamp(days),url});
 const chart=historyView([],3,true,{},'', [
 ref(60,49999,'Newegg.ca','https://www.newegg.ca/a'),
 ref(12,50999,'Newegg.ca','https://www.newegg.ca/b'),
 ref(5,51999,'Newegg.ca','https://www.newegg.ca/c'),
 ref(3,54999,'Amazon.ca','https://www.amazon.ca/a')
 ]);
 assert.match(chart,/PRICE TREND · CAD/);
 assert.match(chart,/data-kind="low"><dt>Period low<\/dt><dd>\$499\.99/);
 assert.match(chart,/data-kind="high"><dt>Period high<\/dt><dd>\$549\.99/);
 assert.match(chart,/--series:#f2b76d">Amazon\.ca/);
 assert.match(chart,/--series:#80cbff">Newegg\.ca/);
 assert.match(chart,/recorded-price-callout/);
 assert.match(chart,/class="chart-trend" stroke="#80cbff"/);
 assert.match(chart,/class="chart-gap"[^>]+stroke-dasharray="4 5"/);
 assert.match(chart,/not measured prices between records/);
 assert.equal((chart.match(/class="quote-point"/g)||[]).length,4);
 assert.match(chart,/text-anchor="end">\$[0-9]/);
 const sparse=historyView([],3,true,{},'', [ref(20,49999,'Newegg.ca','https://www.newegg.ca/a'),ref(5,50999,'Amazon.ca','https://www.amazon.ca/b')]);
 assert.doesNotMatch(sparse,/Across-retailer quote comparison/);
 assert.doesNotMatch(sparse,/class="chart-trend"/);
 const sameDay=historyView([],3,true,{},'', [ref(5,49999,'Amazon.ca','https://www.amazon.ca/a'),ref(5,50999,'Amazon.ca','https://www.amazon.ca/b')]);
 assert.doesNotMatch(sameDay,/class="chart-trend"/);assert.equal((sameDay.match(/class="quote-point"/g)||[]).length,1);assert.match(sameDay,/Published CAD prices \(2\)/);
});
