import test from 'node:test';
import assert from 'node:assert/strict';
import {preset,validate,items,totalFees,estimate} from '../site/model.mjs';
import {referencesFor} from '../site/price-references.mjs';
import {historyView} from '../site/history.mjs';
import {renderElevation} from '../site/visual.mjs';

test('legacy totals survive import and unassigned fees are counted once',()=>{
  const {charges,...old}=preset();
  const migrated=validate({...old,extras:21.75,budget:8000});
  assert.equal(migrated.legacyFees,21.75);
  assert.equal(migrated.budget,undefined);
  assert.equal(estimate(migrated)[0],6971.73);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(migrated))),migrated);
});
test('charges are scoped to selected SKUs and survive export and re-selection',()=>{
  const build=preset(),gpu=items(build).find(row=>row.key==='gpu').sku;
  build.charges={[gpu]:{shipping:12.25,duties:7.95},'FF07-black':{shipping:6,duties:0}};
  assert.deepEqual(validate(JSON.parse(JSON.stringify(build))),build);
  assert.equal(totalFees(build),26.2);
  assert.equal(estimate(build)[0],6976.18);
  assert.equal(totalFees({...build,gpuFinish:'white'}),6);
  assert.equal(totalFees({...build,parts:{...build.parts,gpu:''}}),6);
  assert.throws(()=>validate({...build,charges:{[gpu]:{shipping:-1,duties:0}}}));
});
test('opting out excludes fees and preserves values for re-enabling',()=>{
  const build=preset(),sku=items(build)[0].sku;
  build.charges[sku]={shipping:12,duties:3,enabled:false};
  assert.equal(totalFees(validate(build)),0);
  const restored=validate(JSON.parse(JSON.stringify(build)));
  restored.charges[sku].enabled=true;
  assert.equal(totalFees(restored),15);
  assert.throws(()=>validate({...build,charges:{[sku]:{shipping:0,duties:0,enabled:'no'}}}));
});
test('GPU dates and finish drawings match the configured retail SKU',()=>{
  const build=preset(),sku=items(build).find(row=>row.key==='gpu').sku;
  const rows=referencesFor(sku);
  const daily=rows.filter(row=>row.retailer==='Canada Computers');
  assert.equal(new Set(daily.map(row=>row.date)).size,23);
  assert.equal(daily.length,23);
  assert.equal(referencesFor(sku.replace('GAMING','WHITE')).filter(row=>row.retailer==='Canada Computers').length,0);
  const current={...daily[0],observed_at:new Date(Date.now()-86400000).toISOString()};
  assert.match(historyView([],12,false,{},'',[current],true),/1 recorded price/);
  assert.doesNotMatch(renderElevation(build,'gpu'),/<image/i);
  const shrouds=['black','grey','white'].map(gpuFinish=>renderElevation({...build,gpuFinish},'gpu').match(/<linearGradient id="[^"]+-shroud"[^>]*>(.*?)<\/linearGradient>/)?.[1]);
  assert.ok(shrouds.every(Boolean));
  assert.equal(new Set(shrouds).size,3);
});
