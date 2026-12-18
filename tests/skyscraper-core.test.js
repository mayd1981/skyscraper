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

// Lateinisches Quadrat, Vorgaben konsistent mit der Lösung
const SOLUTION_4 = [2, 3, 4, 1, 3, 4, 1, 2, 4, 1, 2, 3, 1, 2, 3, 4];
const L4 = {
  size: 4,
  solution: SOLUTION_4,
  givens: [[0, 2], [15, 4]],
  clues: {
    top: [3, 2, 1, 4],
    right: [2, 2, 2, 1],
    bottom: [2, 2, 2, 1],
    left: [3, 2, 1, 4],
  },
};
const CLUES_4 = {
  top: [3, 2, 1, 4],
  right: [2, 2, 2, 1],
  bottom: [2, 2, 2, 1],
  left: [3, 2, 1, 4],
};

test('visibleCount: zählt sichtbare Rekordhöhen', () => {
  const { core } = loadApp();
  assert.equal(core.visibleCount([1, 3, 2, 4]), 3);
  assert.equal(core.visibleCount([4, 2, 3, 1]), 1);
  assert.equal(core.visibleCount([2, 1, 3]), 2);
  assert.equal(core.visibleCount([1, 2, 3, 4, 5]), 5);
});

test('computeClues: Richtungskonvention top/right/bottom/left', () => {
  const { core } = loadApp();
  assert.deepEqual(core.computeClues(SOLUTION_4, 4), CLUES_4);
});

test('emptyGrid: setzt nur Vorgaben', () => {
  const { core } = loadApp();
  const grid = core.emptyGrid(L4);
  assert.equal(grid.length, 16);
  assert.equal(grid[0], 2);
  assert.equal(grid[15], 4);
  assert.equal(grid.filter((v) => v !== 0).length, 2);
});

test('findConflicts: markiert doppelte Zahlen in Zeile und Spalte', () => {
  const { core } = loadApp();
  assert.deepEqual(core.findConflicts(L4, L4.solution), new Array(16).fill(false));
  const grid = L4.solution.slice();
  grid[1] = 2; // Zeile 0: [2,2,4,1] -> 0,1 ; Spalte 1: [2,4,1,2] -> 1,13
  const c = core.findConflicts(L4, grid);
  assert.equal(c[0], true);
  assert.equal(c[1], true);
  assert.equal(c[13], true);
  assert.deepEqual(c.map((v, i) => (v ? i : -1)).filter((i) => i >= 0), [0, 1, 13]);
});

test('clueFeedback: neutral bei unvollständig, ok/bad bei vollständigen Linien', () => {
  const { core } = loadApp();
  const noGivens = Object.assign({}, L4, { givens: [] });
  const fb0 = core.clueFeedback(noGivens, core.emptyGrid(noGivens));
  for (const dir of ['top', 'right', 'bottom', 'left']) {
    assert.deepEqual(fb0[dir], ['neutral', 'neutral', 'neutral', 'neutral'], dir + ' neutral');
  }
  const grid = core.emptyGrid(noGivens);
  // Zeile 0 = Lösung [2,3,4,1]: links sichtbar 3, rechts sichtbar 2
  grid[0] = 2; grid[1] = 3; grid[2] = 4; grid[3] = 1;
  const fb1 = core.clueFeedback(noGivens, grid);
  assert.equal(fb1.left[0], 'ok');
  assert.equal(fb1.right[0], 'ok');
  assert.equal(fb1.left[1], 'neutral');
  // Zeile 0 = [4,1,2,3]: links sichtbar 1 (Clue 3 -> bad), rechts sichtbar 2 (Clue 2 -> ok)
  grid[0] = 4; grid[1] = 1; grid[2] = 2; grid[3] = 3;
  const fb2 = core.clueFeedback(noGivens, grid);
  assert.equal(fb2.left[0], 'bad');
  assert.equal(fb2.right[0], 'ok');
  // Spalte 0 = [2,3,4,1]: oben sichtbar 3, unten sichtbar 2
  grid[0] = 2; grid[4] = 3; grid[8] = 4; grid[12] = 1;
  const fb3 = core.clueFeedback(noGivens, grid);
  assert.equal(fb3.top[0], 'ok');
  assert.equal(fb3.bottom[0], 'ok');
  // Spalte 0 = [2,1,4,3]: oben sichtbar 2 (Clue 3 -> bad), unten sichtbar 2 (Clue 2 -> ok)
  grid[0] = 2; grid[4] = 1; grid[8] = 4; grid[12] = 3;
  const fb4 = core.clueFeedback(noGivens, grid);
  assert.equal(fb4.top[0], 'bad');
  assert.equal(fb4.bottom[0], 'ok');
});

test('isSolved: Vorgaben, Zeilen/Spalten und Clues müssen passen', () => {
  const { core } = loadApp();
  assert.equal(core.isSolved(L4, L4.solution), true);
  const dup = L4.solution.slice();
  dup[0] = 3; dup[1] = 2; // Zeile kaputt / Vorgabe verletzt
  assert.equal(core.isSolved(L4, dup), false);
  const wrongClues = Object.assign({}, L4, {
    clues: Object.assign({}, L4.clues, { left: [2, 2, 1, 4] }),
  });
  assert.equal(core.isSolved(wrongClues, L4.solution), false);
  const missing = core.emptyGrid(L4);
  assert.equal(core.isSolved(L4, missing), false);
});

test('countSolutions: eindeutig, limit=2, unlösbar', () => {
  const { core } = loadApp();
  const full = core.countSolutions(L4, L4.solution, 2);
  assert.equal(full.count, 1);
  assert.deepEqual(full.solution, L4.solution);

  const unique = core.countSolutions(L4, null, 2);
  assert.equal(unique.count, 1);
  assert.deepEqual(unique.solution, L4.solution);

  const ambiguous = {
    size: 4,
    clues: { top: [4, 2, 2, 1], bottom: [1, 2, 2, 4], left: [4, 2, 2, 1], right: [1, 2, 2, 4] },
    givens: [],
    solution: [1, 2, 3, 4, 2, 1, 4, 3, 3, 4, 1, 2, 4, 3, 2, 1],
  };
  const amb = core.countSolutions(ambiguous, null, 2);
  assert.equal(amb.count, 2);
  assert.ok(Array.isArray(amb.solution));

  const impossible = Object.assign({}, L4, {
    clues: Object.assign({}, L4.clues, { top: [2, 2, 1, 4] }),
    givens: [[0, 4]],
  });
  const none = core.countSolutions(impossible, null, 2);
  assert.equal(none.count, 0);
  assert.equal(none.solution, null);
});

test('deduce: löst per Ausschluss ohne Backtracking, stößt sonst an Grenzen', () => {
  const { core } = loadApp();
  const solved = core.deduce(L4);
  assert.equal(solved.solved, true);
  assert.deepEqual(solved.grid, L4.solution);

  const ambiguous = {
    size: 4,
    clues: { top: [4, 2, 2, 1], bottom: [1, 2, 2, 4], left: [4, 2, 2, 1], right: [1, 2, 2, 4] },
    givens: [],
    solution: [1, 2, 3, 4, 2, 1, 4, 3, 3, 4, 1, 2, 4, 3, 2, 1],
  };
  const stuck = core.deduce(ambiguous);
  assert.equal(stuck.solved, false);
  assert.ok(stuck.grid.some((v) => v === 0), 'nicht geraten: Zellen bleiben leer');

  const wrong = core.emptyGrid(L4);
  wrong[1] = 4;
  const result = core.deduce(L4, wrong);
  assert.equal(result.grid[0], 2, 'Vorgabe 0 bleibt');
  assert.equal(result.grid[15], 4, 'Vorgabe 15 bleibt');
  assert.ok(!Array.isArray(result.grid) === false);
});

test('Struktur: 60 Level, 3 Sektionen, Sterne nach Größe', () => {
  const { core } = loadApp();
  assert.equal(core.GENERATOR_VERSION, 1);
  assert.equal(core.TOTAL_LEVELS, 60);
  assert.equal(core.LEVELS_PER_SIZE, 20);
  const expected = [
    { id: 0, name: 'Kleine Stadt', size: 4, firstLevel: 1, lastLevel: 20, stars: 1 },
    { id: 1, name: 'Große Stadt', size: 5, firstLevel: 21, lastLevel: 40, stars: 2 },
    { id: 2, name: 'Wolkenstadt', size: 6, firstLevel: 41, lastLevel: 60, stars: 3 },
  ];
  assert.deepEqual(core.SECTIONS, expected);
  assert.equal(core.sectionForLevel(1).size, 4);
  assert.equal(core.sectionForLevel(21).size, 5);
  assert.equal(core.sectionForLevel(60).size, 6);
  assert.equal(core.starsForLevel(1), 1);
  assert.equal(core.starsForLevel(20), 1);
  assert.equal(core.starsForLevel(21), 2);
  assert.equal(core.starsForLevel(41), 3);
  const levels = [];
  for (let lv = 1; lv <= 60; lv++) levels.push(core.getLevel(lv));
  assert.equal(levels.length, 60);
  for (let lv = 1; lv <= 60; lv++) {
    const level = levels[lv - 1];
    const section = core.sectionForLevel(lv);
    assert.equal(level.lv, lv);
    assert.equal(level.size, section.size);
    assert.equal(level.clues.top.length, level.size);
    assert.equal(level.clues.right.length, level.size);
    assert.equal(level.clues.bottom.length, level.size);
    assert.equal(level.clues.left.length, level.size);
    for (const dir of ['top', 'right', 'bottom', 'left']) {
      for (const v of level.clues[dir]) {
        assert.ok(Number.isInteger(v) && v >= 1 && v <= level.size, `Level ${lv} Clue ${dir}`);
      }
    }
    assert.equal(level.solution.length, level.size * level.size);
    const seen = new Set();
    for (const [idx, val] of level.givens) {
      assert.ok(Number.isInteger(idx) && idx >= 0 && idx < level.size * level.size, `Level ${lv} Given-Index`);
      assert.ok(Number.isInteger(val) && val >= 1 && val <= level.size, `Level ${lv} Given-Wert`);
      assert.equal(seen.has(idx), false, `Level ${lv} Given doppelt`);
      seen.add(idx);
      assert.equal(level.solution[idx], val, `Level ${lv} Given passt zur Lösung`);
    }
    assert.ok(level.givens.length <= 10, `Level ${lv} Givens-Anzahl klein`);
  }
  const signatures = new Set(levels.map((l) => l.solution.join(',') + '|' + JSON.stringify(l.clues)));
  assert.equal(signatures.size, 60, 'alle Level unterscheidbar');
});

test('Alle 60 Level: eindeutig, deduzierbar, deterministisch eingebettet', () => {
  const { core } = loadApp();
  const t0 = Date.now();
  for (let lv = 1; lv <= 60; lv++) {
    const level = core.getLevel(lv);
    assert.deepEqual(core.computeClues(level.solution, level.size), level.clues, `Level ${lv} Clues`);
    assert.equal(core.countSolutions(level, core.emptyGrid(level), 2).count, 1, `Level ${lv} eindeutig`);
    const ded = core.deduce(level);
    assert.equal(ded.solved, true, `Level ${lv} per Deduktion lösbar`);
    assert.deepEqual(ded.grid, level.solution, `Level ${lv} Deduktion == Lösung`);
    const gen = core.generateLevel(lv);
    assert.deepEqual(gen, level, `Level ${lv} Generator == eingebettet`);
    assert.deepEqual(core.generateLevel(lv), gen, `Level ${lv} deterministisch`);
  }
  assert.equal(core.getAllLevels().length, 60);
  assert.ok(Date.now() - t0 < 30000, 'Volltest bleibt unter 30 s');
});

test('generateLevel: ungültige Levelnummern werfen RangeError', () => {
  const { core } = loadApp();
  assert.throws(() => core.generateLevel(0), RangeError);
  assert.throws(() => core.generateLevel(61), RangeError);
  assert.throws(() => core.getLevel(0), RangeError);
  assert.throws(() => core.getLevel(61), RangeError);
});

test('Store: Defaults und defensives Bereinigen', () => {
  const { core } = loadApp();
  const fresh = core.createStore();
  assert.deepEqual(fresh, { version: 1, levels: {}, drafts: {}, theme: 'auto', introSeen: false });
  for (const raw of [null, undefined, 'kaputt', 42, { foo: 1 }]) {
    const s = core.sanitizeStore(raw);
    assert.deepEqual(s, { version: 1, levels: {}, drafts: {}, theme: 'auto', introSeen: false });
  }
  const dirty = core.sanitizeStore({
    version: 99,
    foo: 'weg',
    levels: {
      '1': { stars: 3, bestTime: 42, extra: true },
      '2': { stars: 1, bestTime: -5 },
      '3': { stars: 1, bestTime: NaN },
      '4': { stars: 1, bestTime: Infinity },
      '61': { stars: 1, bestTime: 10 },
      'x': { stars: 1, bestTime: 10 },
    },
    drafts: {},
    theme: 'neon',
    introSeen: 'ja',
  });
  assert.equal(dirty.version, 1);
  assert.deepEqual(Object.keys(dirty.levels).sort(), ['1']);
  assert.deepEqual(dirty.levels['1'], { stars: 1, bestTime: 42 });
  assert.equal(dirty.theme, 'auto');
  assert.equal(dirty.introSeen, false);
  assert.equal('foo' in dirty, false);
  assert.equal(core.sanitizeStore(JSON.stringify({ theme: 'dark', introSeen: true })).theme, 'dark');
  assert.equal(core.sanitizeStore({ introSeen: true }).introSeen, true);
  assert.equal(core.sanitizeStore({ theme: 'aqua' }).theme, 'aqua');
  assert.equal(core.sanitizeStore({ theme: 'sunset' }).theme, 'sunset');
  assert.equal(core.sanitizeStore({ theme: 'ember' }).theme, 'ember');
  for (const id of ['auto', 'light', 'dark', 'night', 'ember', 'sunset', 'kids', 'aqua', 'fruity', 'lagoon']) {
    assert.ok(core.THEME_IDS.includes(id), 'THEME_IDS enthält ' + id);
  }
});

test('sanitizeStore: Drafts nur gültig, freigespielt und mit unveränderten Vorgaben', () => {
  const { core } = loadApp();
  const lv1 = core.getLevel(1);
  const lv21 = core.getLevel(21);
  const lv1Grid = core.emptyGrid(lv1);
  const solved = {};
  for (let i = 1; i <= 27; i++) solved[String(i)] = { stars: core.starsForLevel(i), bestTime: 10 };
  const validDraft = { grid: lv1Grid.slice(), elapsed: 23 };
  const good = core.sanitizeStore({
    levels: { '1': { stars: 1, bestTime: 10 } },
    drafts: { '1': validDraft, '3': { grid: core.emptyGrid(core.getLevel(3)), elapsed: 5 } },
  });
  assert.deepEqual(good.drafts['1'], { grid: lv1Grid, elapsed: 23 });
  assert.equal(good.drafts['3'], undefined, 'Level 3 ist ohne Level 2 gelöst noch gesperrt');

  const locked = core.sanitizeStore({
    drafts: { '2': { grid: core.emptyGrid(core.getLevel(2)), elapsed: 5 } },
  });
  assert.deepEqual(locked.drafts, {});

  const wrongLen = lv21.solution.slice(0, 24);
  const alteredGiven = lv21GridWithGivenChange(core, lv21);
  const badValue = lv21.solution.slice();
  badValue[0] = 7;
  const badFraction = lv21.solution.slice();
  badFraction[0] = 1.5;
  const noTime = { grid: lv21.solution.slice(), elapsed: -1 };
  const nanTime = { grid: lv21.solution.slice(), elapsed: NaN };
  const infTime = { grid: lv21.solution.slice(), elapsed: Infinity };
  const sanitized = core.sanitizeStore({
    levels: solved,
    drafts: {
      '21': { grid: wrongLen, elapsed: 5 },
      '22': { grid: alteredGiven, elapsed: 5 },
      '23': { grid: badValue, elapsed: 5 },
      '24': { grid: badFraction, elapsed: 5 },
      '25': noTime,
      '26': nanTime,
      '27': infTime,
      '28': { grid: core.emptyGrid(core.getLevel(28)), elapsed: 7 },
      '61': { grid: lv21.solution.slice(), elapsed: 1 },
    },
  });
  for (const k of ['21', '22', '23', '24', '25', '26', '27', '61']) {
    assert.equal(sanitized.drafts[k], undefined, 'Draft ' + k + ' verworfen');
  }
  assert.deepEqual(sanitized.drafts['28'], { grid: core.emptyGrid(core.getLevel(28)), elapsed: 7 });
});

function lv21GridWithGivenChange(core, level) {
  const grid = core.emptyGrid(level);
  if (level.givens.length) {
    const g = level.givens[0];
    grid[g[0]] = g[1] === level.size ? 1 : g[1] + 1;
  } else {
    grid[0] = 1;
  }
  return grid;
}

test('recordResult, isUnlocked und totalStars', () => {
  const { core } = loadApp();
  const store = core.createStore();
  assert.equal(core.isUnlocked(store, 1), true);
  assert.equal(core.isUnlocked(store, 2), false);
  assert.equal(core.isUnlocked(store, 0), false);
  assert.equal(core.isUnlocked(store, 61), false);
  const returned = core.recordResult(store, 1, 42);
  assert.equal(returned, store);
  assert.deepEqual(store.levels['1'], { stars: 1, bestTime: 42 });
  assert.equal(core.isUnlocked(store, 2), true);
  core.recordResult(store, 1, 55);
  assert.equal(store.levels['1'].bestTime, 42);
  core.recordResult(store, 1, 30);
  assert.equal(store.levels['1'].bestTime, 30);
  store.drafts['1'] = { grid: core.emptyGrid(core.getLevel(1)), elapsed: 5 };
  core.recordResult(store, 1, 31);
  assert.equal(store.drafts['1'], undefined, 'Draft nach Sieg gelöscht');
  const before = JSON.stringify(store);
  core.recordResult(store, 0, 10);
  core.recordResult(store, 61, 10);
  assert.equal(JSON.stringify(store), before, 'ungültige Level ändern nichts');
  const s2 = core.createStore();
  core.recordResult(s2, 1, -5.2);
  assert.deepEqual(s2.levels['1'], { stars: 1, bestTime: 0 });
  const s3 = core.createStore();
  core.recordResult(s3, 1, 12.6);
  assert.deepEqual(s3.levels['1'], { stars: 1, bestTime: 13 });
  core.recordResult(s3, 21, 20);
  assert.deepEqual(s3.levels['21'], { stars: 2, bestTime: 20 });
  core.recordResult(s3, 41, 20);
  assert.deepEqual(s3.levels['41'], { stars: 3, bestTime: 20 });
  assert.equal(core.totalStars(s3), 6);
  const tampered = { version: 1, levels: { '1': { stars: 9, bestTime: 1 }, '99': { stars: 3, bestTime: 1 } }, drafts: {}, theme: 'auto', introSeen: false };
  assert.equal(core.totalStars(tampered), 1);
});

test('getHint: priorisiert falsche Zellen, dann leere Zellen, nie Vorgaben', () => {
  const { core } = loadApp();
  const lv = core.getLevel(1);
  const empty = core.emptyGrid(lv);
  const givenIdx = lv.givens.length ? lv.givens[0][0] : -1;

  const h0 = core.getHint(lv, empty);
  assert.equal(h0.kind, 'value');
  const firstEmpty = empty.findIndex((v, i) => v === 0 && !lv.givens.some((g) => g[0] === i));
  assert.equal(h0.index, firstEmpty);
  assert.equal(h0.value, lv.solution[firstEmpty]);
  if (givenIdx >= 0) assert.notEqual(h0.index, givenIdx, 'Vorgabe wird nicht als Tipp-Zelle vorgeschlagen');

  const wrong = empty.slice();
  const wrongIdx = lv.solution.findIndex((v, i) => empty[i] === 0 && !lv.givens.some((g) => g[0] === i));
  wrong[wrongIdx] = lv.solution[wrongIdx] === lv.size ? 1 : lv.solution[wrongIdx] + 1;
  const hWrong = core.getHint(lv, wrong);
  assert.equal(hWrong.kind, 'wrong');
  assert.equal(hWrong.index, wrongIdx);

  const solved = core.getHint(lv, lv.solution);
  assert.deepEqual(solved, { kind: 'solved' });

  const hAfter = core.getHint(lv, wrong);
  assert.equal(hAfter.kind, 'wrong', 'falsche Zelle bleibt vor leeren priorisiert');
});
