import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const root=resolve('dist'),types={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const name=new URL(req.url,'http://localhost').pathname;const path=resolve(root,'.'+(name==='/'?'/index.html':name));if(!path.startsWith(root+'/'))throw Error('invalid path');res.setHeader('Content-Type',types[extname(path)]||'application/octet-stream');res.end(await readFile(path));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
await mkdir('browser-review',{recursive:true});
try{
  for(const [width,height] of [[1440,900],[1920,1080],[390,844],[360,800]]){
    const page=await browser.newPage({viewport:{width,height}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
    await page.goto('http://127.0.0.1:'+server.address().port+'/#editor');
    await page.locator('#parts .part').last().waitFor();
    const bounds=async selector=>{const b=await page.locator(selector).boundingBox();assert.ok(b,selector+' missing');return b;};
    const a=await bounds('.assembly-insights>.build-insight:nth-child(1)'),b=await bounds('.assembly-insights>.build-insight:nth-child(2)');
    if(width>=1280){
      const left=await bounds('.assembly-panel'),right=await bounds('.estimate-sidebar'),appearance=await bounds('.appearance-panel');
      const gap=right.x-left.x-left.width;
      assert.ok(Math.abs(gap-32)<2,'wide desktop column gap must be 32px: '+gap);
      assert.ok(Math.abs(left.width/(left.width+right.width)-.69)<.01,'desktop column proportion must be 69/31');
      assert.ok(Math.abs(appearance.width-right.width)<2,'appearance and right summaries share column width');
      const preview=await bounds('.visualizer-column>.preview'),notes=await bounds('.assembly-notes');
      const topGap=appearance.y-preview.y,bottomGap=left.y-appearance.y-appearance.height;
      assert.ok(Math.abs(topGap-64)<2,'appearance visible top gap must be 64px: '+topGap);
      assert.ok(Math.abs(bottomGap-64)<2,'appearance visible bottom gap must be 64px: '+bottomGap);
      const power=await bounds('.power-panel');
      assert.ok(Math.abs(notes.y-left.y-64)<2,'lower rail top gap must be 64px: '+(notes.y-left.y));
      assert.ok(Math.abs(left.y+left.height-power.y-power.height-64)<2,'lower rail bottom gap must be 64px: '+(left.y+left.height-power.y-power.height));
      for(const selector of ['.appearance-panel','.assembly-notes','.estimate-panel','.power-panel']){
        const connector=await page.locator(selector).evaluate(node=>({width:getComputedStyle(node,'::before').width,left:getComputedStyle(node,'::before').left}));
        assert.equal(connector.width,'32px',selector+' connector width');
        assert.equal(connector.left,'-33px',selector+' connector placement');
      }
    }
    assert.ok(Math.abs(a.width-b.width)<2,'both insights must use full assembly width');
    assert.ok(b.y>=a.y+a.height-1,'upgrade section belongs below specifications');
    const specs=page.locator('.build-spec-cell'),upgrades=page.locator('.upgrade-row');
    assert.equal(await specs.count(),6);
    assert.equal(await upgrades.count(),5);
    const parts=page.locator('#parts .part');
    assert.equal(await parts.count(),8);
    for(const [group,paired] of [[parts,width>820],[specs,true],[upgrades,false]]){
      const rows=await group.evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,overflow:node.scrollWidth>node.clientWidth+2};}));
      for(const row of rows){assert.equal(row.overflow,false,'tile overflow at '+width);assert.ok(row.height>=35,'tile spacing');}
      assert.equal(Math.abs(rows[0].y-rows[1].y)<2,paired,'expected paired tiles at '+width);
      if(paired)assert.ok(rows[1].x>=rows[0].x+rows[0].width-1,'tiles must not overlap');
      if(group===specs&&width>820){assert.ok(rows.every(row=>Math.abs(row.y-rows[0].y)<2),'six specs in one desktop row');assert.ok(rows[5].x>rows[4].x);}
      for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const a=rows[i],b=rows[j];assert.ok(a.x+a.width<=b.x+1||b.x+b.width<=a.x+1||a.y+a.height<=b.y+1||b.y+b.height<=a.y+1,'tiles overlap');}
    }
    assert.ok(await page.locator('.build-spec-cell dd').first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=16));
    assert.ok(await page.locator('.upgrade-delta').first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=12));
    const hardwareIcon=await page.locator('.build-spec-cell .insight-icon').first().boundingBox();
    assert.ok(hardwareIcon.width>=27&&hardwareIcon.height>=27,'hardware icons need a visible anchor');
    assert.equal(await page.locator('.upgrade-transition .upgrade-arrow').count(),5);
    assert.equal(await page.locator('.upgrade-transition .upgrade-to').count(),5);
    assert.ok(await page.locator('.upgrade-delta[data-direction=increase]').count()>0);
    assert.ok(await page.locator('.upgrade-delta[data-direction=decrease]').count()>0);
    assert.equal(await page.locator('.upgrade-benefit').count(),5);
    assert.equal(await page.locator('.upgrade-fps-line').count(),2);
    assert.equal(await page.locator('.upgrade-highlight[data-metric=performance] .upgrade-highlight-value').textContent(),'+50%');
    assert.equal(await page.locator('.upgrade-highlight[data-metric=vram] .upgrade-highlight-value').textContent(),'+16 GB');
    assert.match(await page.locator('.upgrade-fps-source').textContent(),/Tweakers GPU benchmarks.*not measurements of your exact FF07/);
    assert.ok(await page.locator('.upgrade-fps-track').first().evaluate(n=>n.getBoundingClientRect().height>=14));
    for(const icon of await page.locator('.assembly-panel .part-card-icon,.assembly-insights .insight-icon').all())assert.equal(await icon.evaluate(n=>getComputedStyle(n).borderTopWidth),'0px');
    if(width>820)for(const spec of await specs.all())assert.ok(await spec.evaluate(n=>n.getBoundingClientRect().height<=100),'desktop specification tiles should be compact');
    assert.equal(await upgrades.evaluateAll(nodes=>new Set(nodes.map(n=>getComputedStyle(n).borderLeftColor)).size),5,'each hardware row uses a distinct accent');
    for(const row of await upgrades.all())assert.equal(await row.evaluate(n=>getComputedStyle(n).borderLeftWidth),'4px');
    assert.match(await page.locator('#gaming-reference').textContent(),/37\.6 FPS/);
    assert.match(await page.locator('.upgrade-benefit[data-kind=measured]').textContent(),/37\.6 → 56\.4 FPS/);
    for(const card of await parts.all()){
      assert.ok(await card.evaluate(n=>{const label=n.querySelector('.part-name').getBoundingClientRect(),price=n.querySelector('.row-price').getBoundingClientRect(),picker=n.querySelector('.part-quick-choices')?.getBoundingClientRect();return price.x>=label.right-1&&Math.abs(price.y-label.y)<3&&(!picker||picker.y>=Math.max(label.bottom,price.bottom)-1)}),'price beside part; picker below');
    }
    for(const row of await page.locator('.upgrade-row').all()){
      assert.ok(await row.evaluate(n=>{const d=n.querySelector('.upgrade-delta').getBoundingClientRect(),r=n.getBoundingClientRect();const i=n.querySelector('.insight-icon').getBoundingClientRect(),l=n.querySelector('.upgrade-label').getBoundingClientRect();return d.right<=r.right+1&&d.bottom<=r.bottom+1&&d.x>=l.right-1&&Math.abs((d.y+d.height/2)-(i.y+i.height/2))<2;}),'price callout must remain in its row');
    }
    if(width>820){const list=await bounds('.assembly-panel'),notes=await bounds('.assembly-notes');assert.ok(Math.abs(notes.y-list.y-(width>=1280?64:0))<2,'assembly and notes must align with desktop inset');const power=await bounds('.power-panel');assert.ok(list.y+list.height>=power.y+power.height-2,'left column must reach the bottom of the right column');}
    assert.equal(await page.locator('.active-build-banner #save-state').count(),0);
    assert.match(await page.locator('.banner-actions #save-state').textContent(),/Unsaved build/);
    const save=await bounds('#save'),state=await bounds('#save-state');
    assert.ok(state.y>=save.y+save.height-1,'save state belongs beneath the action row');
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);assert.equal(overflow,false,'page overflow at '+width);
    await page.locator('#gpuFinish [data-finish=white]').click();
    assert.equal(await page.locator('#gpuFinish [data-finish=white]').getAttribute('aria-pressed'),'true');
    assert.match(await page.locator('#selected-finish').textContent(),/Arctic white/);
    assert.doesNotMatch(await page.locator('#total').textContent(),/–/);
    await page.locator('#finish [data-finish=silver]').click();
    assert.match(await page.locator('#selected-finish').textContent(),/Machined silver/);
    assert.equal(await page.locator('#comparison').count(),0);
    assert.equal(await page.locator('#stage figure').count(),1);
    const compat=await bounds('#compatibility'),insights=await bounds('.assembly-insights');
    assert.ok(compat.y>=insights.y+insights.height-1,'compatibility belongs at bottom');
    const still=await bounds('#stage'),stillArt=await bounds('#stage .elevation');
    const dots=await page.locator('#stage').evaluate(n=>getComputedStyle(n).backgroundImage);assert.match(dots,/radial-gradient/);
    await page.locator('#viewer-modes [data-viewer=orbit]').click();
    const orbit=await bounds('#stage'),orbitArt=await bounds('#stage .orbit-space');
    assert.equal(await page.locator('#stage').evaluate(n=>getComputedStyle(n).backgroundImage),dots);
    assert.ok(Math.abs(still.height-orbit.height)<4,'stage height changes at '+width+': '+still.height+' / '+orbit.height);
    assert.ok(Math.abs(stillArt.height-orbitArt.height)<2,'art height must match');
    await page.locator('#viewer-modes [data-viewer=still]').click();
    await page.locator('[data-quick-key=cpu][data-quick-value="100-100000719WOF"]').click();
    assert.match(await page.locator('#build-specifications').textContent(),/16C \/ 32T/);
    assert.match(await page.locator('#count').textContent(),/8 \/ 8 parts/);
    await page.locator('[data-quick-key=cpu][data-quick-value="100-100001084WOF"]').click();
    assert.ok((await bounds('.estimate-total')).height<75,'estimate callout too tall');
    assert.ok((await bounds('.power-hero')).height<75,'power callout too tall');
    assert.match(await page.locator('.power-reserve-stat').textContent(),/Estimated reserve/);
    assert.match(await page.locator('.power-recommendation').textContent(),/Recommended PSU850 W/);
    assert.equal(await page.locator('.power-method').getAttribute('open'),null);
    assert.match(await page.locator('.power-method').textContent(),/not a worst-case limit/);
    assert.deepEqual(errors,[]);
    await page.locator('[data-detail-key="gpu"]').click();
    const chart=page.locator('#history .chart-card');
    await chart.waitFor();
    assert.equal(await chart.locator('.quote-stat').count(),3);
    assert.match(await chart.locator('.chart-heading').textContent(),/PRICE TREND/);
    assert.ok(await chart.locator('.quote-point').count()>0);
    assert.equal(await chart.locator('.recorded-price-callout').count(),1);
    assert.ok(await chart.locator('.chart-axes text').first().textContent());
    const point=chart.locator('.quote-point').first();
    await point.focus();
    assert.equal(await chart.locator('.quote-readout').textContent(),await point.getAttribute('aria-label'));
    assert.ok(await chart.evaluate(node=>node.scrollWidth<=node.clientWidth+2),'price chart overflow at '+width);
    await page.screenshot({path:'browser-review/price-history-'+width+'x'+height+'.png',fullPage:false});
    await page.keyboard.press('Escape');
    await page.locator('#history .chart-card').waitFor({state:'hidden'});
    await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
    await page.mouse.move(0,0);
    await page.screenshot({path:'browser-review/'+width+'x'+height+'.png',fullPage:true});
    console.log('Browser review passed: '+width+'x'+height);
    await page.close();
  }

  // Mock the cloud boundary; never use the actual owner capability in browser tests.
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  let stored={},writes=0;const revisions=[{revision:1,colors:{},saved_at:'2026-11-29T16:10:06Z'}];
  const fake='a'.repeat(64),site='http://127.0.0.1:'+server.address().port+'/';
  await page.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url());
    if(url.origin===new URL(site).origin)return route.continue();
    const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
    const respond=(json,status=200)=>route.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(json)});
    if(url.pathname==='/rest/v1/site_theme')return respond([{colors:stored}]);
    if(url.pathname==='/functions/v1/private-builds'){
      const body=req.postDataJSON();
      if(body.key!==fake)return respond({error:'Invalid private link'},401);
      if(body.action==='list')return respond([]);
      if(body.action==='theme-history')return respond(revisions.filter(r=>body.before==null||r.revision<body.before).slice().reverse().slice(0,100));
      if(body.action==='save-theme'){stored=body.colors;writes++;revisions.push({revision:revisions.length+1,colors:stored,saved_at:new Date().toISOString()});return respond({ok:true});}
    }
    return route.abort();
  });
  await page.goto(site+'#editor');
  await page.locator('#theme-settings').waitFor({state:'hidden'});
  await page.goto(site+'#access='+fake);
  await page.locator('#theme-settings').waitFor({state:'visible'});
  await page.locator('nav a[href="#editor"]').click();
  const art=await page.locator('#stage .elevation').innerHTML();
  await page.locator('#theme-settings').click();
  await page.locator('#theme-dialog').waitFor({state:'visible'});
  await page.locator('[data-theme-key="appearance"]').fill('#293843');
  await page.locator('[data-theme-key="page"]').fill('#151a20');
  assert.equal(await page.locator('#stage .elevation').innerHTML(),art,'theming must not redraw hardware artwork');
  assert.equal(await page.locator('.appearance-panel').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(41, 56, 67)');
  await page.locator('#theme-cancel').click();
  await page.locator('#theme-dialog').waitFor({state:'hidden'});
  await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-theme-appearance')&&!document.documentElement.hasAttribute('data-theme-page'));
  assert.equal(writes,0,'cancel must not persist changes');
  await page.locator('#theme-settings').click();
  await page.locator('[data-theme-key="appearance"]').fill('#303942');
  await page.keyboard.press('Escape');
  await page.locator('#theme-dialog').waitFor({state:'hidden'});
  await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-theme-appearance'));
  assert.equal(writes,0,'Escape must not persist changes');
  await page.locator('#theme-settings').click();
  await page.locator('[data-theme-key="appearance"]').fill('#293843');
  await page.locator('#theme-save').click();
  await page.locator('#theme-dialog').waitFor({state:'hidden'});
  assert.equal(writes,1);assert.equal(stored.appearance,'#293843');
  assert.equal(await page.locator('.appearance-panel').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(41, 56, 67)');
  await page.locator('#theme-settings').click();
  await page.locator('#theme-revision option[value="2"]').waitFor({state:'attached'});
  assert.match(await page.locator('#theme-current-revision').textContent(),/Revision 2/);
  await page.locator('#theme-reset').click();
  await page.locator('#theme-save').click();
  await page.locator('#theme-dialog').waitFor({state:'hidden'});
  assert.equal(writes,2);assert.deepEqual(stored,{});
  await page.locator('#theme-settings').click();
  await page.locator('#theme-revision option[value="3"]').waitFor({state:'attached'});
  await page.locator('#theme-revision').selectOption('2');
  await page.locator('#theme-restore').click();
  assert.equal(await page.locator('.appearance-panel').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(41, 56, 67)');
  assert.equal(writes,2,'preview must not save');
  await page.locator('#theme-save').click();
  await page.locator('#theme-dialog').waitFor({state:'hidden'});
  assert.equal(writes,3);assert.equal(revisions.length,4);assert.deepEqual(revisions[3].colors,revisions[1].colors);
  await page.reload();
  await page.waitForFunction(()=>document.documentElement.hasAttribute('data-theme-appearance'));
  assert.equal(await page.locator('#theme-settings').isVisible(),false);
  assert.equal(await page.locator('.appearance-panel').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(41, 56, 67)');
  await page.goto(site+'#access='+'b'.repeat(64));
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Invalid private link'));
  assert.equal(await page.locator('#theme-settings').isVisible(),false);
  await page.close();
  console.log('Theme browser review passed: private-link access, preview, cancellation, save and public reload.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
