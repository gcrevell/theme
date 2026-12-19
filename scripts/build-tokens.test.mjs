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
    return run(...['palette.json', 'tokens.css', 'color.ts', 'Palette.swift'].map((file) => path.join(folder, file)));
  } finally {
    fs.rmSync(folder, { recursive: true });
  }
}

const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('writes each color as a custom property', () => {
  inTempFolder((palettePath, outputPath, colorTsPath, swiftPath) => {
    assert.equal(run(palettePath, outputPath, colorTsPath, swiftPath).status, 0);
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
  inTempFolder((palettePath, outputPath, colorTsPath, swiftPath) => {
    assert.equal(run(palettePath, outputPath, colorTsPath, swiftPath).status, 0);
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

test('writes each color as a Color in Palette.swift', () => {
  inTempFolder((palettePath, outputPath, colorTsPath, swiftPath) => {
    assert.equal(run(palettePath, outputPath, colorTsPath, swiftPath).status, 0);
    assert.equal(fs.readFileSync(swiftPath, 'utf8'), [
      '// Generated from color-palette.json by scripts/build-tokens.mjs. Run npm run tokens.',
      'import SwiftUI',
      '',
      'extension Color {',
      '    /// Page.',
      '    public static let surfacePage = Color(light: 0xEEEEEE, dark: 0x111111)',
      '    /// Filled buttons.',
      '    public static let accentPrimaryDeep = Color(light: 0x7209B7, dark: 0x7209B7)',
      '    /// Links.',
      '    public static let syntaxCyan = Color(light: 0x00709C, dark: 0x00DDF4)',
      '    /// Dims the page.',
      '    public static let overlayScrim = Color(light: 0x1A1824, dark: 0x000000, lightOpacity: 0.32, darkOpacity: 0.56)',
      '}',
      '',
    ].join('\n'));
  });
});

test('fails on a color Swift can\'t read, and names it', () => {
  inTempFolder((palettePath, outputPath, colorTsPath, swiftPath) => {
    fs.writeFileSync(palettePath, JSON.stringify({ surface: { page: { dark: 'hsl(0 0% 7%)', light: '#EEEEEE', use: 'page' } } }));
    const result = run(palettePath, outputPath, colorTsPath, swiftPath);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /surface\.page is hsl\(0 0% 7%\).*color-palette\.json/);
  });
});

test('--check passes on a fresh file and fails on a stale one', () => {
  inTempFolder((palettePath, outputPath, colorTsPath, swiftPath) => {
    run(palettePath, outputPath, colorTsPath, swiftPath);
    assert.equal(run('--check', palettePath, outputPath, colorTsPath, swiftPath).status, 0);

    fs.appendFileSync(outputPath, '/* edited by hand */\n');
    const stale = run('--check', palettePath, outputPath, colorTsPath, swiftPath);
    assert.equal(stale.status, 1);
    assert.match(stale.stderr, /run npm run tokens/);
    assert.ok(fs.readFileSync(outputPath, 'utf8').endsWith('/* edited by hand */\n'));

    run(palettePath, outputPath, colorTsPath, swiftPath);
    fs.appendFileSync(colorTsPath, '// edited by hand\n');
    const staleColorTs = run('--check', palettePath, outputPath, colorTsPath, swiftPath);
    assert.equal(staleColorTs.status, 1);
    assert.match(staleColorTs.stderr, /packages\/preact\/src\/color\.ts.*run npm run tokens/);
  });
});

test('the committed kit/tokens.css is up to date', () => {
  const result = run('--check');
  assert.equal(result.status, 0, result.stderr);
});
