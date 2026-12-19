import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const notColors = ['$meta', 'usageNotes'];
const renamedGroups = { syntax: 'syn' };
const renamedTokens = { 'overlay.scrim': 'scrim' };

const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const tokenName = (group, key) => `--${renamedTokens[`${group}.${key}`] ?? `${renamedGroups[group] ?? group}-${kebab(key)}`}`;
function tokenValue(group, key, { light, dark }) {
  if (!light || !dark) throw new Error(`${group}.${key} needs a light and a dark value: edit it in color-palette.json`);
  return light === dark ? light : `light-dark(${light}, ${dark})`;
}
const blockOf = (token) => `${token.group}${token.key.endsWith('Alt') ? ' alt' : ''}`;

function alignedLines(tokens) {
  const width = Math.max(...tokens.map((token) => token.name.length)) + 1;
  return tokens.map((token) => `  ${`${token.name}:`.padEnd(width)} ${token.value};`);
}

function tokensOf(palette) {
  return Object.entries(palette)
    .filter(([group]) => !notColors.includes(group))
    .flatMap(([group, colors]) => Object.entries(colors).map(([key, color]) => ({ group, key, color, name: tokenName(group, key), value: tokenValue(group, key, color) })));
}

function buildColorTs(tokens) {
  const entries = tokens.map(({ group, key, name }) => `  ${group}${key[0].toUpperCase()}${key.slice(1)}: 'var(${name})',`);
  return [
    '// Generated from color-palette.json by scripts/build-tokens.mjs. Run npm run tokens.',
    'export const color = {',
    ...entries,
    '} as const',
    '',
  ].join('\n');
}

function swiftColor(group, key, value) {
  const hex = value.match(/^#([0-9A-F]{6})$/i);
  if (hex) return { hex: `0x${hex[1].toUpperCase()}`, opacity: 1 };
  const rgb = value.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/);
  if (!rgb) throw new Error(`${group}.${key} is ${value}, which isn't #RRGGBB or rgb(R G B / A): write it as one of those in color-palette.json, or teach swiftColor in scripts/build-tokens.mjs to read it`);
  const hexDigits = rgb.slice(1, 4).map((channel) => Number(channel).toString(16).padStart(2, '0').toUpperCase()).join('');
  return { hex: `0x${hexDigits}`, opacity: Number(rgb[4]) };
}

function buildSwift(tokens) {
  const colors = tokens.flatMap(({ group, key, color }) => {
    const light = swiftColor(group, key, color.light);
    const dark = swiftColor(group, key, color.dark);
    const opacities = light.opacity === 1 && dark.opacity === 1 ? '' : `, lightOpacity: ${light.opacity}, darkOpacity: ${dark.opacity}`;
    const use = color.use ? [`    /// ${color.use[0].toUpperCase()}${color.use.slice(1)}${color.use.endsWith('.') ? '' : '.'}`] : [];
    return [...use, `    public static let ${group}${key[0].toUpperCase()}${key.slice(1)} = Color(light: ${light.hex}, dark: ${dark.hex}${opacities})`];
  });
  return [
    '// Generated from color-palette.json by scripts/build-tokens.mjs. Run npm run tokens.',
    'import SwiftUI',
    '',
    'extension Color {',
    ...colors,
    '}',
    '',
  ].join('\n');
}

function buildCss(tokens) {
  const blocks = Object.values(Object.groupBy(tokens, blockOf)).map(alignedLines);
  const lines = [
    ':root {',
    '  color-scheme: light dark;',
    '',
    ...blocks.flatMap((block) => [...block, '']),
    '  --radius-control: 8px;',
    '  --radius-panel: 14px;',
    '  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;',
    '  --font-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace;',
    '}',
    '',
    ':root[data-theme="light"] { color-scheme: light; }',
    ':root[data-theme="dark"] { color-scheme: dark; }',
  ];
  return [
    '/* Generated from color-palette.json by scripts/build-tokens.mjs: change the palette, then run `npm run tokens`. */',
    '@layer satellite-nebula {',
    ...lines,
    '}',
    '',
  ].join('\n');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const args = process.argv.slice(2);
const check = args.includes('--check');
const positional = args.filter((arg) => arg !== '--check');
if (positional.some((arg) => arg.startsWith('--'))) fail('usage: node scripts/build-tokens.mjs [--check] [palette.json [tokens.css [color.ts [Palette.swift]]]]');
const [
  palettePath = path.join(root, 'color-palette.json'),
  cssPath = path.join(root, 'kit/tokens.css'),
  colorTsPath = path.join(root, 'packages/preact/src/color.ts'),
  swiftPath = path.join(root, 'Sources/SatelliteNebula/Palette.swift'),
] = positional;
if (!fs.existsSync(palettePath)) fail(`${palettePath} not found: pass the palette's path, or run from the repo`);
let outputs;
try {
  const tokens = tokensOf(JSON.parse(fs.readFileSync(palettePath, 'utf8')));
  outputs = [
    { file: cssPath, label: 'kit/tokens.css', content: buildCss(tokens) },
    { file: colorTsPath, label: 'packages/preact/src/color.ts', content: buildColorTs(tokens) },
    { file: swiftPath, label: 'Sources/SatelliteNebula/Palette.swift', content: buildSwift(tokens) },
  ];
} catch (error) {
  fail(`${palettePath}: ${error.message}`);
}

for (const { file, label, content } of outputs) {
  if (!check) {
    fs.writeFileSync(file, content);
    console.log('wrote', file);
  } else if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content) {
    fail(`${label} is out of date with color-palette.json: run npm run tokens`);
  }
}
