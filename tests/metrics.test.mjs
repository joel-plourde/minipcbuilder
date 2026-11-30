import test from 'node:test';import assert from 'node:assert/strict';import {preset,estimateBreakdown,fit} from '../site/model.mjs';import {budgetDistribution,powerDistribution,compatibility,snapshot,compareBuilds,assemblyNotes} from '../site/metrics.mjs';
test('budget distribution reconciles fixed finish allowance',()=>{for(const b of [preset(),preset('5090'),{...preset(),finish:'silver',gpuFinish:'white'}]){const {total,rows}=budgetDistribution(b),{components}=estimateBreakdown(b);assert.equal(Math.round(total*100),Math.round(components[0]*100));assert.ok(rows.every(x=>x.value>0));}});
test('power reacts to GPU, PSU, RAM and open slots without double counting PSU',()=>{const b=preset(),p=powerDistribution(b);assert.equal(p.load,622);assert.equal(p.reserve,378);assert.equal(powerDistribution(preset('5080-1200')).reserve,578);assert.equal(powerDistribution(preset('5090')).load,822);b.parts.gpu='';b.parts.psu='';assert.equal(powerDistribution(b).capacity,0);assert.equal(powerDistribution(b).reserve,null);assert.equal(powerDistribution(b).load,222);assert.equal(compatibility(b).state,'incomplete');});
test('compatibility does not claim confirmed physical fit and detects power target',()=>{const b=preset('5090');b.parts.psu=preset().parts.psu;assert.match(compatibility(b).warnings.join(' '),/1200 W/);assert.match(compatibility(preset()).warnings.join(' '),/clearance/);});
test('snapshots are stable across key order and comparison highlights actual differences',()=>{const a=preset(),b=preset('5080-1200');assert.equal(snapshot(a),snapshot({...a,parts:Object.fromEntries(Object.entries(a.parts).reverse())}));assert.notEqual(snapshot(a),snapshot(b));const c=compareBuilds(a,b);assert.deepEqual(c.delta,[110,110]);assert.deepEqual(c.rows.filter(x=>x.different).map(x=>x.key),['psu']);assert.equal(c.rightPower.reserve-c.leftPower.reserve,200);});

test('structured fit review preserves the model notes and distinguishes checks from warnings',()=>{for(const b of [preset(),preset('5080-1200'),{...preset('5090'),finish:'silver',gpuFinish:'black',parts:{...preset().parts,cpu:''}}]){const notes=assemblyNotes(b);assert.deepEqual(notes.map(n=>n.title+' · '+n.description),fit(b));assert.ok(notes.every(n=>['positive','warning','info'].includes(n.tone)));assert.equal(notes.find(n=>n.title==='Check RAM clearance')?.tone,'warning');}assert.equal(assemblyNotes(preset('5080-1200')).find(n=>n.title==='Power headroom').tone,'positive');});

import {quickChoices,suggestedBuildName,canSaveBuild,namedSave} from '../site/metrics.mjs';
test('quick choices correspond exactly to catalog options and suggested name follows selected parts',()=>{const b=preset('5080-1200');assert.deepEqual(quickChoices('gpu').map(x=>x.id),['5080','5090']);assert.deepEqual(quickChoices('ram').map(x=>x.label),['32 GB','64 GB']);assert.deepEqual(quickChoices('cpu').map(x=>x.label),['9800X3D','9950X3D']);assert.match(suggestedBuildName(b),/5080 · 32 GB · 1200 W/);});
test('save state disables unchanged saved builds, reenables changes and disables reverted changes',()=>{const b=preset(),saved=snapshot(b);assert.equal(canSaveBuild(b,null,null),true);assert.equal(canSaveBuild(b,'id',saved),false);assert.equal(canSaveBuild({...b,tax:true},'id',saved),true);assert.equal(canSaveBuild({...b,tax:false},'id',saved),false);assert.equal(canSaveBuild(b,null,null,true),false);});
test('save as new never reuses saved id, update requires loaded id and name is validated',()=>{const b=preset();assert.deepEqual(namedSave(b,' Test ','new','old').id,null);assert.equal(namedSave(b,' Test ','new','old').build.name,'Test');assert.equal(namedSave(b,'Updated','update','old').id,'old');assert.throws(()=>namedSave(b,'Updated','update',null));assert.throws(()=>namedSave(b,'   ','new',null));assert.notEqual(b.name,'Test');});

import {buildSpecifications,upgradePaths} from '../site/metrics.mjs';
test('system specifications reflect selected hardware and open slots',()=>{const b=preset('5090');b.parts.ram=quickChoices('ram')[1].id;const spec=Object.fromEntries(buildSpecifications(b).map(x=>[x.key,x.value]));assert.equal(spec.gpu,'32 GB');assert.equal(spec.ram,'64 GB');assert.equal(spec.psu,'1200 W');b.parts.cpu='';b.parts.board='';assert.equal(buildSpecifications(b).find(x=>x.key==='cpu').value,'Not selected');assert.equal(buildSpecifications(b).find(x=>x.key==='board').value,'Not selected');});
test('upgrade paths show signed component-only differences and reverse on switching',()=>{const b=preset('5080-1200');let paths=upgradePaths(b);assert.equal(paths.length,5);assert.deepEqual(paths.find(x=>x.key==='cpu').delta,[255,255]);assert.deepEqual(paths.find(x=>x.key==='gpu').delta,[6401,6401]);assert.deepEqual(paths.find(x=>x.key==='ram').delta,[899.99,899.99]);assert.deepEqual(paths.find(x=>x.key==='storage').delta,[-120,-120]);assert.deepEqual(paths.find(x=>x.key==='psu').delta,[-110,-110]);b.parts.gpu='5090';b.tax=true;b.gpuFinish='white';assert.deepEqual(upgradePaths(b).find(x=>x.key==='gpu').delta,[-5800.01,-5800.01]);b.parts.gpu='';const empty=upgradePaths(b).filter(x=>x.key==='gpu');assert.equal(empty.length,2);assert.deepEqual(empty[0].delta,[2579.99,2579.99]);});

test('9950X3D changes core count, planning load, upgrade and price without changing slot count',()=>{const b=preset('5080-1200');b.parts.cpu='100-100000719WOF';assert.equal(buildSpecifications(b).find(x=>x.key==='cpu').value,'16C / 32T');assert.equal(powerDistribution(b).load,690);assert.equal(powerDistribution(b).reserve,510);assert.deepEqual(upgradePaths(b).find(x=>x.key==='cpu').delta,[-255,-255]);assert.match(suggestedBuildName(b),/9950X3D/);assert.equal(estimateBreakdown(b).total[0],7299.98);});

test('Expedition 33 impacts reverse on GPU selection and distinguish non-GPU benefits',async()=>{
  const {expedition33Fps,expedition33Impact,upgradePaths}=await import('../site/metrics.mjs');
  const b=preset(),p=upgradePaths(b);
  assert.equal(expedition33Fps['5080'].ultra,37.6);
  assert.equal(expedition33Fps['5090'].ultra,56.4);
  assert.match(p.find(x=>x.key==='gpu').impact.text,/37\.6 → 56\.4 FPS.*\+50%/);
  assert.match(upgradePaths(preset('5090')).find(x=>x.key==='gpu').impact.text,/56\.4 → 37\.6 FPS.*-33%/);
  for(const key of ['cpu','ram','storage','psu'])assert.notEqual(p.find(x=>x.key===key).impact.kind,'measured');
  assert.match(p.find(x=>x.key==='psu').impact.text,/578 W estimated reserve/);
  assert.match(expedition33Impact({...b,parts:{...b.parts,gpu:''}},'gpu','5090').text,/56\.4 FPS/);
});

test('GPU performance and VRAM highlights are directional and unavailable for an empty selection',async()=>{
  const {expedition33GpuComparison}=await import('../site/metrics.mjs');
  assert.deepEqual(expedition33GpuComparison('5080','5090'),{performance:50,vram:16});
  assert.deepEqual(expedition33GpuComparison('5090','5080'),{performance:-33,vram:-16});
  assert.equal(expedition33GpuComparison('','5090'),null);
  assert.equal(expedition33GpuComparison('5080','5080'),null);
});
