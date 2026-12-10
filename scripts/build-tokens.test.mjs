import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'build-tokens.mjs');
const palette = {
  $meta: { description: 'not a color' },
  surface: { page: { dark: '#111111', light: '#EEEEEE', use: 'page' } },
  accent: { primaryDeep: { dark: '#7209B7', light: '#7209B7', use: 'filled buttons' } },
  syntax: { cyan: { dark: '#00DDF4', light: '#00709C', use: 'links' } },
  overlay: { scrim: { dark: 'rgb(0 0 0 / 0.56)', light: 'rgb(26 24 36 / 0.32)', use: 'dims the page' } },
  usageNotes: ['not a color'],
};

function inTempFolder(run) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'build-tokens-'));
  try {
    fs.writeFileSync(path.join(folder, 'palette.json'), JSON.stringify(palette));
    return run(path.join(folder, 'palette.json'), path.join(folder, 'tokens.css'));
  } finally {
    fs.rmSync(folder, { recursive: true });
  }
}

const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('writes each color as a custom property', () => {
  inTempFolder((palettePath, outputPath) => {
    assert.equal(run(palettePath, outputPath).status, 0);
    const css = fs.readFileSync(outputPath, 'utf8');
    assert.match(css, /^\/\* Generated from color-palette\.json .*npm run tokens/);
    assert.match(css, /@layer satellite-nebula \{/);
    assert.match(css, /--surface-page: light-dark\(#EEEEEE, #111111\);/);
    assert.match(css, /--accent-primary-deep: #7209B7;/);
    assert.match(css, /--syn-cyan: light-dark\(#00709C, #00DDF4\);/);
    assert.match(css, /--scrim: light-dark\(rgb\(26 24 36 \/ 0\.32\), rgb\(0 0 0 \/ 0\.56\)\);/);
    assert.doesNotMatch(css, /not a color/);
  });
});

test('--check passes on a fresh file and fails on a stale one', () => {
  inTempFolder((palettePath, outputPath) => {
    run(palettePath, outputPath);
    assert.equal(run('--check', palettePath, outputPath).status, 0);

    fs.appendFileSync(outputPath, '/* edited by hand */\n');
    const stale = run('--check', palettePath, outputPath);
    assert.equal(stale.status, 1);
    assert.match(stale.stderr, /run npm run tokens/);
    assert.ok(fs.readFileSync(outputPath, 'utf8').endsWith('/* edited by hand */\n'));
  });
});

test('the committed kit/tokens.css is up to date', () => {
  const result = run('--check');
  assert.equal(result.status, 0, result.stderr);
});
