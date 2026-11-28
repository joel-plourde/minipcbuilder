import test from 'node:test';
import assert from 'node:assert/strict';
import {preset,catalog,items} from '../site/model.mjs';
import {productMedia} from '../site/product-media.mjs';
import {specifications} from '../site/details.mjs';
import {historyView} from '../site/history.mjs';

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

test('a missing quote offers an exact-model lookup and a verified retailer link',()=>{
  const item=items(preset()).find(part=>part.key==='cpu');
  const html=historyView([],3,false,{asin:'B0DKFMSMYK'},'',[],false,item);
  assert.match(html,/No price data/);
  assert.ok(html.includes('https://www.amazon.ca/dp/B0DKFMSMYK'));
  assert.ok(html.includes(encodeURIComponent(item.sku)));
  assert.match(html,/Ask Agent/);
  assert.doesNotMatch(html,/class="chart"/);
});
test('history chart plots actual prices and breaks across unavailable stock',()=>{
  const row=(days,price_cents,stock='in_stock')=>({retailer:'Amazon.ca',price_cents,stock,observed_at:new Date(Date.now()-days*86400000).toISOString()});
  const chart=historyView([row(1,12000),row(2,null,'out_of_stock'),row(3,13000),row(4,14000)],1,true);
  assert.match(chart,/3 observations/);
  assert.equal((chart.match(/<circle /g)||[]).length,3);
  assert.match(chart,/<path d="M[\d. -]+L[\d. -]+" fill="none"/);
  assert.match(historyView([],1,true),/No price data/);
  assert.doesNotMatch(historyView([],1,true),/<circle /);
});
