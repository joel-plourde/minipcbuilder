import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
test('assembly review follows appearance in the configuration column',()=>{const config=html.slice(html.indexOf('<div class="configuration-stack">'),html.indexOf('<aside class="estimate-sidebar">'));assert.match(config,/<article class="panel appearance-panel"[\s\S]*<\/article>\s*<article class="panel assembly-notes"[\s\S]*<\/article>\s*<\/div>/);assert.equal((html.match(/id="notes"/g)||[]).length,1);assert.match(html,/<article class="panel assembly-panel"/);});
