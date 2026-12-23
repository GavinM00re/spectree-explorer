"use strict";
// Run after any source change. Tags every script and stylesheet link with a hash of the file (landing.js?v=1a2b3c4d), so a
// browser never pairs a new page with an older cached file, then refreshes the sizes and hashes in release-manifest.json.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const LINK = /((?:src|href)=|new Worker\(|importScripts\()"([^"?#:]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"/g;

// The file's text with every link tagged by the current contents of its target. Paths inside scripts are relative to the page
// or worker that runs them, which here is always the script's own folder.
function stamped(root, file) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  return text.replace(LINK, (all, before, link) => `${before}"${link}?v=${hash(fs.readFileSync(path.join(root, path.dirname(file), link))).slice(0, 8)}"`);
}
const sources = manifest => manifest.files.map(file => file.path).filter(file => /\.html$|^(landing|v7_map)\/[^/]+\.js$/.test(file));

function stamp(root) {
  const target = path.join(root, 'release-manifest.json'), manifest = JSON.parse(fs.readFileSync(target));
  // Tagging one file changes its own hash, so repeat until the files that link to it have caught up.
  for (let changed = true; changed;) {
    changed = false;
    for (const file of sources(manifest)) {
      const next = stamped(root, file);
      if (next !== fs.readFileSync(path.join(root, file), 'utf8')) { fs.writeFileSync(path.join(root, file), next); changed = true; }
    }
  }
  for (const file of manifest.files) { const data = fs.readFileSync(path.join(root, file.path)); file.bytes = data.length; file.sha256 = hash(data); }
  fs.writeFileSync(target, JSON.stringify(manifest, null, 2) + '\n');
}
if (require.main === module) stamp(path.resolve(__dirname, '..'));
module.exports = {stamped, sources};
