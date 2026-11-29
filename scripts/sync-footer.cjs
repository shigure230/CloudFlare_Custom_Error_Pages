const { readFileSync, readdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

// Run from any directory. Cloudflare receives the HTML with no runtime JS dependency.
const check = process.argv.includes('--check');
const templates = join(__dirname, '..', 'v4');
const footer = readFileSync(join(__dirname, 'footer.js'), 'utf8').trimEnd();
const generated = /<!-- BEGIN GENERATED FOOTER -->\r?\n[\s\S]*?\r?\n<!-- END GENERATED FOOTER -->/g;
const block = [
  '<!-- BEGIN GENERATED FOOTER -->',
  '<script>',
  footer,
  '</script>',
  '<!-- END GENERATED FOOTER -->'
].join('\n');
const files = readdirSync(templates).filter(name => name.endsWith('.html'));

const changes = files.map(name => {
  const path = join(templates, name);
  const html = readFileSync(path, 'utf8');
  if ([...html.matchAll(generated)].length !== 1) {
    throw new Error(name + ' must contain exactly one generated footer');
  }

  const newline = html.includes('\r\n') ? '\r\n' : '\n';
  const updated = html.replace(generated, () => block.replace(/\r?\n/g, newline));
  return { name, path, html, updated };
});

for (const { name, path, html, updated } of changes) {
  if (html === updated) continue;

  if (check) {
    console.error(name + ' has an outdated footer');
    process.exitCode = 1;
  } else {
    writeFileSync(path, updated);
    console.log('Updated ' + name);
  }
}
