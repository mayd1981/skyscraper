'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const HTML_PATH = path.resolve(__dirname, '..', 'index.html');

function loadApp() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m, 'index.html enthält einen inline <script>-Block');
  const mod = { exports: {} };
  new Function('module', m[1])(mod);
  return mod.exports;
}

function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function luminance(rgb) {
  const c = rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a, b) {
  const la = luminance(hexToRgb(a));
  const lb = luminance(hexToRgb(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function blend(fgHex, bgHex, alpha) {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  return '#' + fg.map((v, i) => Math.round(alpha * v + (1 - alpha) * bg[i]).toString(16).padStart(2, '0')).join('');
}

const TOKENS = [
  'bg', 'panel', 'text', 'muted', 'line', 'accent', 'accentInk', 'focus',
  'boardBg', 'cellBg', 'givenBg', 'givenInk', 'clueBg', 'clueInk',
  'ok', 'okInk', 'bad', 'badInk',
];

test('THEMES: Light und Dark mit allen Tokens und 6 Zahlenfarben', () => {
  const app = loadApp();
  assert.ok(app.core && app.themes, 'Export enthält core und themes');
  const names = Object.keys(app.themes);
  assert.ok(names.length >= 9, 'mindestens 9 Themes vorhanden');
  for (const key of ['light', 'dark', 'night', 'ember', 'sunset', 'kids', 'aqua', 'fruity', 'lagoon']) {
    assert.ok(app.themes[key], key + ' Theme vorhanden');
  }
  for (const name of names) {
    const t = app.themes[name];
    assert.ok(t, name + ' vorhanden');
    for (const token of TOKENS) {
      assert.match(t[token], /^#[0-9a-f]{6}$/i, `${name}.${token} ist Hex-Farbe`);
    }
    assert.ok(Array.isArray(t.numbers));
    assert.equal(t.numbers.length, 6);
    t.numbers.forEach((n, i) => {
      assert.match(n.bg, /^#[0-9a-f]{6}$/i, `${name}.numbers[${i}].bg`);
      assert.match(n.ink, /^#[0-9a-f]{6}$/i, `${name}.numbers[${i}].ink`);
    });
    assert.ok(Array.isArray(t.givenNumbers), `${name}.givenNumbers ist ein Array`);
    assert.equal(t.givenNumbers.length, 6);
    t.givenNumbers.forEach((n, i) => {
      assert.match(n.bg, /^#[0-9a-f]{6}$/i, `${name}.givenNumbers[${i}].bg`);
      assert.match(n.ink, /^#[0-9a-f]{6}$/i, `${name}.givenNumbers[${i}].ink`);
      assert.notEqual(n.bg, t.numbers[i].bg, `${name} Vorgabe ${i + 1} gedämpft != manuell`);
    });
  }
});

test('Kontrastmatrix: Text, Symbole und UI in beiden Themes', () => {
  const { themes } = loadApp();
  for (const name of Object.keys(themes)) {
    const t = themes[name];
    const must = (fg, bg, min, label) => {
      const r = contrast(fg, bg);
      assert.ok(r >= min, `${name} ${label}: ${r.toFixed(2)} >= ${min}`);
    };
    must(t.text, t.bg, 4.5, 'text/bg');
    must(t.text, t.panel, 4.5, 'text/panel');
    must(t.muted, t.panel, 4.5, 'muted/panel');
    must(t.accentInk, t.accent, 4.5, 'accentInk/accent');
    must(t.givenInk, t.givenBg, 4.5, 'givenInk/givenBg');
    must(t.clueInk, t.clueBg, 4.5, 'clueInk/clueBg');
    must(t.okInk, t.ok, 4.5, 'okInk/ok');
    must(t.badInk, t.bad, 4.5, 'badInk/bad');
    t.numbers.forEach((num, i) => {
      must(num.ink, num.bg, 4.5, `numbers[${i}].ink/bg`);
      must(num.bg, t.cellBg, 3, `numbers[${i}].bg/cellBg`);
    });
    t.givenNumbers.forEach((given, i) => {
      must(given.ink, given.bg, 4.5, `givenNumbers[${i}].ink/bg`);
      must(given.bg, t.cellBg, 3, `givenNumbers[${i}].bg/cellBg`);
    });
    must(t.line, t.panel, 3, 'line/panel');
    must(t.line, t.cellBg, 3, 'line/cellBg');
    must(t.focus, t.bg, 3, 'focus/bg');
    must(t.focus, t.panel, 3, 'focus/panel');
    must(t.accent, t.panel, 3, 'accent/panel');
    must(t.clueBg, t.boardBg, 3, 'clueBg/boardBg');
    must(t.givenBg, t.cellBg, 3, 'givenBg/cellBg');
  }
});

test('Gedimmte .noop-Buttons bleiben in hell und dunkel >= 4.5:1', () => {
  const { themes } = loadApp();
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const m = html.match(/\.btn\.noop\s*\{[^}]*opacity:\s*([0-9.]+)/);
  assert.ok(m, 'CSS-Regel .btn.noop { opacity: ... } vorhanden');
  const alpha = parseFloat(m[1]);
  assert.ok(alpha >= 0.7, 'Opacity >= 0.7');
  for (const name of Object.keys(themes)) {
    const t = themes[name];
    const composed = blend(t.text, t.panel, alpha);
    const r = contrast(composed, t.panel);
    assert.ok(r >= 4.5, `${name} noop-Komposition: ${r.toFixed(2)} >= 4.5`);
  }
});

test('CSS: Dark-Selector vorhanden, keine externen Quellen', () => {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  assert.match(html, /:root\[data-theme=["']dark["']\]/);
  assert.ok(!/@import\b/i.test(html), 'kein @import');
  assert.ok(!/url\(\s*["']?https?:/i.test(html), 'kein url(http...)');
});
