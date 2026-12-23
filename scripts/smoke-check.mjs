import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const app = readFileSync('workspace/app.js', 'utf8');
const html = readFileSync('index.html', 'utf8');
for (const page of ['Reports','Marketing','Automations','Team']) {
  assert.ok(app.includes("at === '"+page+"'") || app.includes("at===' "+page+"'") || app.includes("at==='"+page+"'"), page+' route missing');
}
for (const fn of ['reports','marketing','automations','team']) assert.ok(app.includes('async function '+fn+'('), fn+' module missing');
assert.ok(html.includes('href="workspace/"'), 'Public site must link to the workspace');

const dir = mkdtempSync(join(tmpdir(), 'meridian-check-'));
try {
  const inline = [...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)];
  assert.ok(inline.length, 'Homepage inline script missing');
  for (let i=0; i<inline.length; i++) {
    const file = join(dir, 'inline-'+i+'.js');
    writeFileSync(file, inline[i][1]);
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || 'Homepage inline script syntax error');
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log('MERIDIAN smoke checks passed.');
