import fs from 'node:fs';
import path from 'node:path';

const files = process.argv.slice(2);
for (const file of files) {
  const kitDir = path.join(path.dirname(file), 'kit');
  const read = (name) => fs.readFileSync(path.join(kitDir, name), 'utf8').trimEnd();
  let html = fs.readFileSync(file, 'utf8');
  html = html
    .replace(/<link\b(?=[^>]*\bdata-kit\b)[^>]*\bhref="kit\/([\w-]+\.css)"[^>]*>/g, (_, name) => `<style data-kit="${name}">\n${read(name)}\n</style>`)
    .replace(/<script\b(?=[^>]*\bdata-kit\b)[^>]*\bsrc="kit\/([\w-]+\.js)"[^>]*><\/script>/g, (_, name) => `<script data-kit="${name}">\n${read(name)}\n</script>`)
    .replace(/<style data-kit="([\w-]+\.css)">[\s\S]*?<\/style>/g, (_, name) => `<style data-kit="${name}">\n${read(name)}\n</style>`)
    .replace(/<script data-kit="([\w-]+\.js)">[\s\S]*?<\/script>/g, (_, name) => `<script data-kit="${name}">\n${read(name)}\n</script>`);
  if (/(href|src)="kit\//.test(html)) throw new Error(`${file} still links a kit file: give the <link> or <script> a data-kit attribute`);
  fs.writeFileSync(file, html);
  console.log('inlined kit into', file);
}
