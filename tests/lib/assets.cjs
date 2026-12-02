'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const ASSETS = path.join(ROOT, 'Koha', 'Plugin', 'PimpMyKoha', 'assets');
const LEGACY_JS = path.join(ROOT, 'legacy', 'js-root');

function resolveAsset(rel) {
  const clean = String(rel || '').replace(/^\/+/, '');
  const candidates = [
    path.join(ASSETS, clean),
    path.join(LEGACY_JS, clean),
    path.join(ROOT, clean),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
}

function readAsset(rel, encoding = 'utf8') {
  return fs.readFileSync(resolveAsset(rel), encoding);
}

function assetExists(rel) {
  return fs.existsSync(resolveAsset(rel));
}

module.exports = { ROOT, ASSETS, resolveAsset, readAsset, assetExists };
