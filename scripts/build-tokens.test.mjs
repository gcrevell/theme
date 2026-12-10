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
    return run(path.join(folder, 'palette.json'), path.join(folder, 'tokens.css'), path.join(folder, 'color.ts'));
  } finally {
    fs.rmSync(folder, { recursive: true });
  }
}

const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('writes each color as a custom property', () => {
  inTempFolder((palettePath, outputPath, colorTsPath) => {
    assert.equal(run(palettePath, outputPath, colorTsPath).status, 0);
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

test('writes each color as a name in color.ts', () => {
  inTempFolder((palettePath, outputPath, colorTsPath) => {
    assert.equal(run(palettePath, outputPath, colorTsPath).status, 0);
    assert.equal(fs.readFileSync(colorTsPath, 'utf8'), [
      '// Generated from color-palette.json by scripts/build-tokens.mjs. Run npm run tokens.',
      'export const color = {',
      "  surfacePage: 'var(--surface-page)',",
      "  accentPrimaryDeep: 'var(--accent-primary-deep)',",
      "  syntaxCyan: 'var(--syn-cyan)',",
      "  overlayScrim: 'var(--scrim)',",
      '} as const',
      '',
    ].join('\n'));
  });
});

test('--check passes on a fresh file and fails on a stale one', () => {
  inTempFolder((palettePath, outputPath, colorTsPath) => {
    run(palettePath, outputPath, colorTsPath);
    assert.equal(run('--check', palettePath, outputPath, colorTsPath).status, 0);

    fs.appendFileSync(outputPath, '/* edited by hand */\n');
    const stale = run('--check', palettePath, outputPath, colorTsPath);
    assert.equal(stale.status, 1);
    assert.match(stale.stderr, /run npm run tokens/);
    assert.ok(fs.readFileSync(outputPath, 'utf8').endsWith('/* edited by hand */\n'));

    run(palettePath, outputPath, colorTsPath);
    fs.appendFileSync(colorTsPath, '// edited by hand\n');
    const staleColorTs = run('--check', palettePath, outputPath, colorTsPath);
    assert.equal(staleColorTs.status, 1);
    assert.match(staleColorTs.stderr, /packages\/preact\/src\/color\.ts.*run npm run tokens/);
  });
});

test('the committed kit/tokens.css is up to date', () => {
  const result = run('--check');
  assert.equal(result.status, 0, result.stderr);
});
