import test from 'node:test';
import assert from 'node:assert/strict';
import {preset} from '../site/model.mjs';
import {renderElevation} from '../site/visual.mjs';
import {archive,referencesFor} from '../site/price-references.mjs';
import {historyView} from '../site/history.mjs';

test('orthographic cutaways follow the installed components and direction',()=>{
  const build=preset();
  const angles=['top','bottom','front','rear'];
  const projections=angles.map(angle=>renderElevation(build,angle).split('aria-label=')[1].split('">').slice(1).join('">'));
  assert.equal(new Set(projections).size,4);
  for(const angle of [...angles,'service','gpu']){
    assert.match(renderElevation(build,angle),/data-part="gpu"/);
    assert.doesNotMatch(renderElevation({...build,parts:{}},angle),/data-part="/);
  }
});
test('a secondary quote has an isolated chart marker and cannot set current stock',()=>{
  const sku='ROG-ASTRAL-RTX5090-O32G-GAMING';
  const quotes=referencesFor(sku);
  assert.equal(quotes.length,3);
  assert.ok(!referencesFor(sku.replace('GAMING','WHITE')).some(p=>p.price_cents===950099));
  assert.equal(referencesFor('unknown').length,0);
  const recent={...quotes[0],observed_at:new Date(Date.now()-86400000).toISOString()};
  const chart=historyView([],3,true,{},'',[recent]);
  assert.match(chart,/1 historical references/);
  assert.match(chart,/day unknown/);
  assert.doesNotMatch(chart,/In stock|<circle |<path d="M[\d. -]+L[\d. -]+" fill="none"/);
  for(const key of Object.keys(archive))for(const row of referencesFor(key))assert.equal(new URL(row.url).protocol,'https:');
});

test('realistic GPU elevations use independent paint servers and hide absent fans',()=>{const b=preset();const a=renderElevation(b,'gpu'),c=renderElevation({...b,finish:'silver',gpuFinish:'white'},'gpu');assert.equal((a.match(/data-gpu-fan=/g)||[]).length,3);assert.doesNotMatch(renderElevation({...b,parts:{}},'gpu'),/data-gpu-fan=/);assert.notEqual(a.match(/id="([^"]+)-metal"/)[1],c.match(/id="([^"]+)-metal"/)[1]);});
