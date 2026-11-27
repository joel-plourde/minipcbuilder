import test from 'node:test';
import assert from 'node:assert/strict';
import {renderCase} from '../site/visual.mjs';
import {preset} from '../site/model.mjs';

function faces(markup) {
  return Object.fromEntries(Array.from(markup.matchAll(/<svg\b[^>]*data-face="(\w+)"[\s\S]*?<\/svg>/g),
    match => [match[1],match[0]]));
}

const fanPositions = svg => Array.from(svg.matchAll(/data-gpu-fan="([^"]+)"/g), match=>match[1]);

test('six outward-facing planes meet at the enclosure half-extents',()=>{
  const html = renderCase();
  const surfaces = faces(html);
  const expected = {
    gpu:[410,233,'rotateY(0deg)',84], service:[410,233,'rotateY(180deg)',84],
    front:[168,233,'rotateY(90deg)',205], rear:[168,233,'rotateY(-90deg)',205],
    top:[410,168,'rotateX(90deg)',116.5], bottom:[410,168,'rotateX(-90deg)',116.5],
  };
  assert.equal((html.match(/class="orbit-face"/g)||[]).length,6);
  assert.ok(html.includes('transform-style:preserve-3d'));
  assert.ok(html.includes('rotateX(var(--pitch,') && html.includes('rotateY(var(--yaw,'));
  for (const [name,[w,h,rotation,offset]] of Object.entries(expected)) {
    assert.ok(surfaces[name].includes(`viewBox="0 0 ${w} ${h}"`),name);
    assert.ok(surfaces[name].includes(`margin-left:-${w/2}px;margin-top:-${h/2}px`),name);
    assert.ok(surfaces[name].includes(`${rotation} translateZ(${offset}px)`),name);
    assert.ok(surfaces[name].includes('backface-visibility:hidden'),name);
  }
});

test('exterior and cutaway respect installed hardware and backplate occlusion',()=>{
  for (const gpu of ['5080','5090']) {
    const build = preset(gpu);
    const closed = faces(renderCase(build));
    const open = faces(renderCase({...build,view:'interior'}));
    assert.deepEqual(fanPositions(closed.gpu),['bracket','center','tip']);
    assert.deepEqual(fanPositions(open.gpu),fanPositions(closed.gpu));
    assert.deepEqual(fanPositions(closed.service),[]);
    assert.deepEqual(fanPositions(open.service),[]);
    assert.match(closed.service,/data-detail="cpu-vent"/);
    assert.match(closed.service,/data-detail="psu-shroud"/);
    assert.doesNotMatch(closed.service,/data-part="board"/);
    assert.match(open.service,/data-part="board"/);
    assert.doesNotMatch(open.service,/data-detail="cpu-vent"/);
    const parts = {...build.parts,psu:''};
    assert.deepEqual(fanPositions(faces(renderCase({parts,view:'interior'})).service),['backplate']);
    assert.deepEqual(fanPositions(faces(renderCase({parts})).service),[]);
    assert.deepEqual(fanPositions(renderCase({parts:{...parts,gpu:''},view:'interior'})),[]);
  }
  const empty = renderCase({view:'interior'});
  assert.match(empty,/Empty chassis/);
  assert.doesNotMatch(empty,/data-part=|data-gpu-fan=/);
});

test('each finish and each compared face has independent paint servers',()=>{
  const seen = new Set();
  const styles = new Set();
  for (const finish of ['black','silver']) {
    for (const gpuFinish of ['black','white','grey']) {
      const rendered = faces(renderCase({...preset(),finish,gpuFinish}));
      const gradients = Array.from(rendered.gpu.matchAll(/<linearGradient id="[^"]+-(?:metal|shroud)"[^>]*>(.*?)<\/linearGradient>/g),m=>m[1]);
      assert.equal(gradients.length,2);
      styles.add(gradients.join(''));
      for (const svg of Object.values(rendered)) {
        const ids = new Set();
        for (const [,id] of svg.matchAll(/\bid="([^"]+)"/g)) {
          assert.ok(!seen.has(id),id);
          ids.add(id);
          seen.add(id);
        }
        for (const [,id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(id),id);
      }
    }
  }
  assert.equal(styles.size,6);
});

test('floor drive occupies the underside bay only for a floor-mounted drive',()=>{
  const underside = storage=>faces(renderCase({parts:{storage}})).bottom;
  assert.match(underside('3.5 HDD'),/data-part="storage"/);
  assert.doesNotMatch(underside(preset().parts.storage),/data-part="storage"/);
});
