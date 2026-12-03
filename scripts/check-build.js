const fs = require('node:fs');
const path = require('node:path');
const manifest = JSON.parse(fs.readFileSync('dist/manifest.json', 'utf8'));
const files = [manifest.action?.default_popup, manifest.browser_action?.default_popup, manifest.background?.service_worker,
  ...(manifest.background?.scripts || []), ...manifest.content_scripts.flatMap(entry => entry.js), ...Object.values(manifest.icons),
  ...(typeof manifest.action?.default_icon === 'object' ? Object.values(manifest.action.default_icon) : [manifest.action?.default_icon]), manifest.browser_action?.default_icon].filter(Boolean);
for (const file of files) {
  if (!fs.existsSync(path.join('dist', file.replace(/^\//, '')))) throw new Error(`Missing build asset: ${file}`);
}
const html = fs.readFileSync('dist/popup.html', 'utf8');
for (const [, file] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!fs.existsSync(path.join('dist', file.replace(/^\//, '')))) throw new Error(`Missing popup asset: ${file}`);
}
console.log(`Manifest v${manifest.manifest_version}: ${files.length} referenced assets found`);
