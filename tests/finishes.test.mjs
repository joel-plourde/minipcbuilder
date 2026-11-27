import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,preset,items,validate,estimate} from '../site/model.mjs';
test('64 GB kit and chassis enter the budget once',()=>{
  const build=preset();build.parts.ram=catalog.ram[1][0];
  assert.deepEqual(estimate(build),[7259.97,7259.97]);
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

