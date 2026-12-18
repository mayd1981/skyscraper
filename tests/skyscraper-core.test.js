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
