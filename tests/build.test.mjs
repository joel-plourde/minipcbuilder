import test from 'node:test';
import assert from 'node:assert/strict';
import {preset,validate,estimate,estimateBreakdown,fit,items} from '../site/model.mjs';
import {windowRows,historyView} from '../site/history.mjs';
import {renderCase} from '../site/visual.mjs';
test('reference totals include the latest recorded standard GPU quotes',()=>{
  assert.deepEqual(estimate(preset()),[6934.98,6934.98]);
  assert.deepEqual(estimate(preset('5090')),[13445.98,13445.98]);
});
test('finishes change budget and exact GPU SKU',()=>{
  const build={...preset(),finish:'silver',gpuFinish:'white'};
  assert.deepEqual(estimate(build),[6669.98,6669.98]);
  assert.equal(items(build).find(item=>item.key==='gpu').sku,'ROG-ASTRAL-RTX5080-O16G-WHITE');
});
test('imports reject unsupported IDs and invalid budgets',()=>{
  const build=preset();assert.deepEqual(validate(JSON.parse(JSON.stringify(build))),build);
  assert.throws(()=>validate({...build,budget:-1}));build.parts.ram='different';assert.throws(()=>validate(build));
});
test('incomplete configurations retain open slots and render',()=>{
  const build=preset();build.parts.cpu='';assert.match(fit(build).join(' '),/Open slots.*Processor/);
  for(const view of ['interior','exterior'])assert.match(renderCase({...build,view}),/<svg/);
});
test('calendar windows clamp at month end and exclude future dates',()=>{
  const rows=['2026-02-27','2026-02-28','2026-03-31','2026-04-01'].map(observed_at=>({observed_at}));
  assert.deepEqual(windowRows(rows,1,new Date('2026-03-31')),rows.slice(1,3));
  assert.equal(historyView([],1,true),'');
});


test('5080 permits the 1200 W Loki without changing the GPU',()=>{const b=preset('5080-1200');assert.equal(b.parts.gpu,'5080');assert.match(b.parts.psu,/1200/);assert.deepEqual(estimate(b),[7044.98,7044.98]);assert.match(fit(b).join(' '),/Power headroom/);});

test('estimate breakdown reconciles selected parts, fixed finish allowance, taxes and fees',()=>{
  const b=preset('5080-1200');assert.deepEqual(estimateBreakdown(b),{components:[7044.98,7044.98],shipping:0,taxes:[0,0],total:[7044.98,7044.98]});
  b.tax=true;b.finish='silver';b.gpuFinish='white';b.charges={'FF07-silver':{shipping:25,duties:15},[b.parts.cpu]:{shipping:6,duties:4,enabled:false}};b.legacyFees=5;
  const costs=estimateBreakdown(b);assert.equal(costs.shipping,45);assert.deepEqual(costs.components,[6779.98,6779.98]);assert.deepEqual(costs.total,estimate(b));for(let i=0;i<2;i++){assert.equal(Math.round((costs.components[i]+costs.shipping+costs.taxes[i])*100),Math.round(costs.total[i]*100));assert.equal(costs.total[i],Math.round((costs.components[i]*1.14975+45)*100)/100);}
});

test('every finish and GPU combination has a single estimate even with fees and taxes',()=>{for(const tier of ['5080','5090'])for(const finish of ['black','silver'])for(const gpuFinish of ['grey','black','white']){const b={...preset(tier),finish,gpuFinish,tax:true,charges:{['FF07-'+finish]:{shipping:20,duties:5}}};const cost=estimateBreakdown(b);for(const key of ['components','taxes','total'])assert.equal(cost[key][0],cost[key][1]);assert.equal(cost.shipping,25);assert.equal(Math.round(cost.components[0]*100),Math.round((items(b).reduce((sum,item)=>sum+item.price,0)+(finish==='silver'?75:0))*100));}});

test('eight active components and legacy v1 frame retirement',()=>{const b=preset();assert.equal(items(b).length,8);const old={...b,parts:{...b.parts,frame:'AM5-frame'},charges:{'AM5-frame':{shipping:5,duties:2}}};assert.deepEqual(validate(old),b);assert.deepEqual(estimate(old),estimate(b));assert.equal(old.parts.frame,'AM5-frame');});
