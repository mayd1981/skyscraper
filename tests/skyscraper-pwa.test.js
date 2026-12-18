'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

function version() {
  const box = { self: {} };
  vm.runInNewContext(read('version.js'), box);
  return box.self.SKYSCRAPER_VERSION;
}

test('Manifest: Name, Sprache, Standalone und 4 Icons', () => {
  assert.ok(exists('manifest.webmanifest'), 'manifest.webmanifest vorhanden');
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.name, 'Skyscraper – Hochhäuser');
  assert.equal(m.short_name, 'Skyscraper');
  assert.equal(m.lang, 'de');
  assert.equal(m.start_url, './');
  assert.equal(m.scope, './');
  assert.equal(m.display, 'standalone');
  assert.match(m.description, /Hochhäuser|Skyscraper/i);
  assert.match(m.background_color, /^#[0-9a-f]{6}$/i);
  assert.match(m.theme_color, /^#[0-9a-f]{6}$/i);
  assert.equal(m.icons.length, 4);
  const bySrc = Object.fromEntries(m.icons.map((i) => [i.src, i]));
  assert.ok(bySrc['icons/icon.svg']);
  assert.ok(bySrc['icons/icon-192.png']);
  assert.equal(bySrc['icons/icon-192.png'].sizes, '192x192');
  assert.ok(bySrc['icons/icon-512.png']);
  assert.equal(bySrc['icons/icon-512.png'].sizes, '512x512');
  assert.ok(bySrc['icons/icon-maskable-512.png']);
  assert.equal(bySrc['icons/icon-maskable-512.png'].sizes, '512x512');
  assert.match(bySrc['icons/icon-maskable-512.png'].purpose || '', /maskable/);
});

test('Icons: SVG vorhanden, PNG-Signaturen und Größen korrekt', () => {
  assert.ok(exists('icons/icon.svg'), 'icon.svg vorhanden');
  const checks = [
    ['icons/icon-192.png', 192],
    ['icons/icon-512.png', 512],
    ['icons/icon-maskable-512.png', 512],
  ];
  for (const [rel, size] of checks) {
    assert.ok(exists(rel), rel + ' vorhanden');
    const buf = fs.readFileSync(path.join(ROOT, rel));
    assert.deepEqual([...buf.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], rel + ' PNG-Signatur');
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    assert.equal(w, size, rel + ' Breite');
    assert.equal(h, size, rel + ' Höhe');
    assert.ok(buf.length > 4000, rel + ' enthält echtes Motiv (nicht leer)');
  }
});

test('index.html: PWA-Links, version.js vor inline Script, Footer, keine externen Ressourcen', () => {
  const html = read('index.html');
  assert.match(html, /<html[^>]*lang="de"/i);
  assert.match(html, /<link[^>]+rel="manifest"[^>]+href="\.?\/?manifest\.webmanifest"/i);
  assert.match(html, /<link[^>]+rel="icon"[^>]+href="\.?\/?icons\/icon\.svg"/i);
  assert.match(html, /<link[^>]+rel="apple-touch-icon"[^>]+href="\.?\/?icons\/icon-192\.png"/i);
  assert.match(html, /<meta[^>]+name="theme-color"[^>]+content="#[0-9a-f]{6}"/i);
  assert.match(html, /<meta[^>]+name="viewport"[^>]+content="width=device-width, initial-scale=1/i);
  assert.match(html, /apple-mobile-web-app-capable/i);
  assert.match(html, /id="app"/);
  assert.match(html, /id="overlay"/);
  assert.match(html, /id="app-version"/);
  const ext = html.indexOf('<script src="version.js"></script>');
  const inline = html.indexOf('<script>');
  assert.ok(ext >= 0, 'version.js wird geladen');
  assert.ok(inline > ext, 'version.js steht vor dem inline Script');
  assert.ok(!/(?:src|href)\s*=\s*["']https?:\/\//i.test(html), 'keine externen src/href-Ressourcen');
  assert.ok(!/@import\s/i.test(html), 'kein @import');
  const v = version();
  assert.equal(v.v, '1.0.10');
  assert.equal(v.date, '2026-12-18');
});

test('sw.js: Prefix, FILES und version.js-Anbindung', () => {
  const sw = read('sw.js');
  assert.match(sw, /importScripts\(['"]version\.js['"]\)/);
  assert.match(sw, /CACHE_PREFIX\s*=\s*['"]skyscraper-['"]/);
  assert.match(sw, /VERSION\s*=\s*CACHE_PREFIX\s*\+\s*self\.SKYSCRAPER_VERSION\.v/);
  assert.match(sw, /indexOf\(CACHE_PREFIX\)\s*===\s*0\s*&&\s*k\s*!==\s*VERSION/);
  for (const f of ['./', './index.html', './manifest.webmanifest', './version.js', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png']) {
    assert.ok(sw.includes("'" + f + "'"), 'FILES enthält ' + f);
  }
});

function loadServiceWorker(initialCaches) {
  const listeners = {};
  const cacheStore = new Set(initialCaches);
  const deleted = [];
  let context;
  const sandbox = {
    console,
    URL,
    Promise,
    location: { origin: 'https://example.test' },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
    fetch: async () => null,
    Request: class Request { constructor(url, opts) { this.url = url; this.opts = opts; } },
    Response: class Response {},
    caches: {
      keys: async () => Array.from(cacheStore),
      open: async () => ({ addAll: async () => {}, match: async () => null, put: async () => {} }),
      delete: async (key) => { deleted.push(key); cacheStore.delete(key); return true; },
    },
    importScripts: (file) => {
      assert.equal(file, 'version.js');
      vm.runInContext(read(file), context, { filename: file });
    },
  };
  sandbox.self = sandbox;
  context = vm.createContext(sandbox);
  vm.runInContext(read('sw.js'), context, { filename: 'sw.js' });
  return { listeners, deleted, cacheStore };
}

test('Service Worker löscht nur eigene alte Caches, fremde Apps bleiben erhalten', async () => {
  const current = 'skyscraper-1.0.10';
  const oldOwn = ['skyscraper-0.0.1', 'skyscraper-0.9.0', 'skyscraper-1.0.0', 'skyscraper-1.0.1', 'skyscraper-1.0.2', 'skyscraper-1.0.3', 'skyscraper-1.0.4', 'skyscraper-1.0.5', 'skyscraper-1.0.6', 'skyscraper-1.0.7', 'skyscraper-1.0.8', 'skyscraper-1.0.9'];
  const foreign = ['flowmay-1.1.1', 'sudokumay-1.1.5', 'heldenausbruch-1.1.2', 'andere-app-v1'];
  const sw = loadServiceWorker([current, ...oldOwn, ...foreign]);
  assert.equal(typeof sw.listeners.activate, 'function');
  let pending;
  sw.listeners.activate({ waitUntil: (p) => { pending = p; } });
  await pending;
  assert.deepEqual(sw.deleted.sort(), [...oldOwn].sort(), 'nur alte eigene Caches werden gelöscht');
  assert.ok(sw.cacheStore.has(current), 'aktueller Cache bleibt');
  for (const key of oldOwn) assert.equal(sw.cacheStore.has(key), false);
  for (const key of foreign) assert.ok(sw.cacheStore.has(key), 'fremder Cache bleibt: ' + key);
});
