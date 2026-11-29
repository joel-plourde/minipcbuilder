import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,preset,items,validate,estimate} from '../site/model.mjs';
test('64 GB kit and chassis enter the budget once',()=>{
  const build=preset();build.parts.ram=catalog.ram[1][0];
  assert.deepEqual(estimate(build),[7849.97,7849.97]);
  assert.equal(items(build).filter(row=>row.key==='case').length,1);
  assert.deepEqual(validate(build),build);
});
test('grey retail finish uses the correct OC SKU for both GPU tiers',()=>{
  for(const tier of ['5080','5090']){
    const build={...preset(tier),gpuFinish:'grey'};
    const sku=items(validate(build)).find(row=>row.key==='gpu').sku;
    assert.equal(sku,'ROG-ASTRAL-RTX'+tier+'-O'+(tier==='5090'?'32':'16')+'G-GAMING');
  }
});


test('GPU price follows selected exact SKU, including graphite study and single white quote',()=>{
  for(const [tier,finish,price,date] of [['5080','grey',3099.99,'2026-11-27'],['5080','black',3099.99,'2026-11-27'],['5080','white',2579.99,'2026-03-27'],['5090','grey',9500.99,'2026-10-31'],['5090','white',9399.99,'2026-09-10']]){
    const b={...preset(tier),gpuFinish:finish},gpu=items(b).find(x=>x.key==='gpu');
    assert.equal(gpu.price,price);assert.equal(gpu.priceReference.date,date);
    assert.equal(estimate(b)[0],estimate(b)[1]);
  }
});
