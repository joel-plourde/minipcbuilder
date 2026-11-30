import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,referencesFor,latestGpuReference} from '../site/price-references.mjs';
import {catalog,items,preset} from '../site/model.mjs';
test('all tracked retail variants have historical references, without confusing marketplace and direct prices',()=>{
 const keys=[...Object.entries(catalog).filter(([k])=>k!=='gpu').flatMap(([,choices])=>choices.map(([id])=>id)),...['5080','5090'].flatMap(t=>['grey','white'].map(gpuFinish=>items({...preset(t),gpuFinish}).find(x=>x.key==='gpu').sku))];
 assert.equal(keys.length,14);assert.ok(referencesFor('AM5-frame').length>0,'retired frame archive remains available');for(const sku of keys){const rows=referencesFor(sku);assert.ok(rows.length>0,sku);for(const row of rows){assert.ok(Number.isInteger(row.price_cents)&&row.price_cents>0);assert.match(row.date,/^[0-9]{4}-[0-9]{2}(?:-[0-9]{2})?$/);assert.equal(new URL(row.url).protocol,'https:');}const signatures=rows.map(r=>JSON.stringify([r.date,r.price_cents,r.retailer,r.url]));assert.equal(new Set(signatures).size,signatures.length,sku);}
 assert.ok(referencesFor('IS-67-XT').some(x=>x.retailer==='Newegg.ca marketplace'));assert.equal(referencesFor('IS-67-XT').some(x=>x.retailer==='Newegg.ca'),false);
 assert.equal(latestGpuReference('ROG-ASTRAL-RTX5080-O16G-WHITE').price_cents,257999);assert.equal(latestGpuReference('ROG-ASTRAL-RTX5090-O32G-WHITE').price_cents,838000);
});
