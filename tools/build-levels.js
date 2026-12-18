'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const HTML_PATH = path.join(ROOT, 'index.html');
const START = '/* LEVELS_DATA_START */';
const END = '/* LEVELS_DATA_END */';

const html = fs.readFileSync(HTML_PATH, 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
if (!m) throw new Error('Kein inline <script> in index.html gefunden');
const mod = { exports: {} };
new Function('module', m[1])(mod);
const core = mod.exports.core;
if (!core || typeof core.getAllLevels !== 'function') {
  throw new Error('CORE.getAllLevels fehlt');
}
const levels = core.getAllLevels();
if (!Array.isArray(levels) || levels.length !== 60) {
  throw new Error('Erwartet 60 Level, erhalten: ' + (levels ? levels.length : 'nichts'));
}
const block = START + '\nvar GENERATOR_LEVELS = ' + JSON.stringify(levels) + ';\n' + END;
const startIdx = html.indexOf(START);
const endIdx = html.indexOf(END);
if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
  throw new Error('LEVELS_DATA-Marker fehlen in index.html');
}
const updated = html.slice(0, startIdx) + block + html.slice(endIdx + END.length);
if (!updated.includes(START) || !updated.includes(END)) throw new Error('Marker-Ersetzung fehlgeschlagen');
fs.writeFileSync(HTML_PATH, updated, 'utf8');
console.log(levels.length + ' Level geschrieben (' + Buffer.byteLength(JSON.stringify(levels), 'utf8') + ' Bytes JSON)');
