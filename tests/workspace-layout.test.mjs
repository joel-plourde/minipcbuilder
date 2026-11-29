import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
test('assembly review follows appearance in the configuration column',()=>{const config=html.slice(html.indexOf('<div class="configuration-stack">'),html.indexOf('<aside class="estimate-sidebar">'));assert.match(config,/<article class="panel appearance-panel"[\s\S]*<\/article>\s*<article class="panel assembly-notes"[\s\S]*<\/article>\s*<\/div>/);assert.equal((html.match(/id="notes"/g)||[]).length,1);assert.match(html,/<article class="panel assembly-panel"/);});

test('save dialog radios are excluded from full-width text input styling',()=>{const base=readFileSync(new URL('../site/style.css',import.meta.url),'utf8');const dialog=readFileSync(new URL('../site/banner.css',import.meta.url),'utf8');assert.match(base,/label input:not\(\[type=checkbox\]\):not\(\[type=radio\]\)/);assert.match(dialog,/\.save-dialog \.save-mode\{[^}]*grid-template-columns:16px minmax\(0,1fr\)/);assert.match(dialog,/\.save-dialog \.save-mode input\[type=radio\]\{[^}]*width:16px;height:16px/);});

test('fit review retains its link cue without redundant text in the component list',()=>{assert.match(html,/notes-link-kicker[^>]*>[\s\S]*?LINKED TO ASSEMBLY/);assert.doesNotMatch(html,/Linked to assembly notes/);const css=readFileSync(new URL('../site/banner.css',import.meta.url),'utf8');assert.match(css,/\.configuration-stack>\.assembly-notes::after\{[^}]*dashed/);});

test('cost and power are linked summaries with content-safe stretched desktop rows',()=>{assert.match(html,/class="panel estimate-panel"[^>]*>[\s\S]*?summary-link-kicker/);assert.match(html,/class="panel power-panel"[^>]*>[\s\S]*?summary-link-kicker/);const css=readFileSync(new URL('../site/banner.css',import.meta.url),'utf8');assert.match(css,/grid-template-rows:minmax\(min-content,1\.2fr\) minmax\(min-content,1fr\)/);assert.match(css,/\.estimate-stack>\.panel::before\{[^}]*dashed var\(--summary-line\)/);});
