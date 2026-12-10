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

function buildCss(palette) {
  const tokens = Object.entries(palette)
    .filter(([group]) => !notColors.includes(group))
    .flatMap(([group, colors]) => Object.entries(colors).map(([key, color]) => ({ group, key, name: tokenName(group, key), value: tokenValue(group, key, color) })));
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
if (positional.some((arg) => arg.startsWith('--'))) fail('usage: node scripts/build-tokens.mjs [--check] [palette.json [tokens.css]]');
const [palettePath = path.join(root, 'color-palette.json'), outputPath = path.join(root, 'kit/tokens.css')] = positional;
if (!fs.existsSync(palettePath)) fail(`${palettePath} not found: pass the palette's path, or run from the repo`);
let css;
try {
  css = buildCss(JSON.parse(fs.readFileSync(palettePath, 'utf8')));
} catch (error) {
  fail(`${palettePath}: ${error.message}`);
}

if (!check) {
  fs.writeFileSync(outputPath, css);
  console.log('wrote', outputPath);
} else if (!fs.existsSync(outputPath) || fs.readFileSync(outputPath, 'utf8') !== css) {
  fail('kit/tokens.css is out of date with color-palette.json: run npm run tokens');
}
