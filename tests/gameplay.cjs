// Run with Node.js 18+ from any directory. No npm packages are needed.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function element() {
  return {
    dataset: {}, style: {}, classList: {toggle() {}, contains: () => false},
    setAttribute() {}, showModal() {}, close() {}, focus() {},
    querySelector: element, getContext: () => ({}), addEventListener() {}
  };
}

const elements = {};
const saved = {};
const sandbox = {
  document: {
    ...element(), body: element(), fonts: {load() {}},
    getElementById(id) { return elements[id] ??= element(); }
  },
  window: element(),
  localStorage: {
    getItem: key => saved[key],
    setItem(key, value) { saved[key] = value; }
  },
  requestAnimationFrame: () => 1, cancelAnimationFrame() {},
  matchMedia: () => ({matches: false}), performance, assert, console,
  innerWidth: 390, resize() {}
};

// Use the same script scope that the classic scripts share in the browser.
function checkGameplay() {
  // A seeded generator gives every test run the same 25 distinct courses.
  let seed = 731;
  Math.random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function advance(distance) {
    while (g.d < distance) if (!step(.01)) return false;
    return true;
  }
  function swipeBy(dx, dy) {
    pointer = {x: 100, y: 100, id: 1};
    swipe({pointerId: 1, clientX: 100 + dx, clientY: 100 + dy}, true);
    for (let i = 0; i < 21; i++) assert(step(.01));
  }

  start();
  assert.equal(advance(45), false);
  assert.equal(Math.floor(g.d), 41);
  assert.equal(g.coins, 10);
  finish();
  assert.equal(best, 41);
  assert.equal(bank, 10);
  assert.equal(localStorage.getItem('howrah-rush.best'), 41);
  assert.equal(localStorage.getItem('howrah-rush.bank'), 10);
  console.log('PASS  Barrier collision and saved scores');

  start();
  control('right');
  assert.equal(advance(20), false);
  assert.equal(Math.floor(g.d), 18);
  console.log('PASS  Train collision');

  start();
  assert(advance(37));
  control('up');
  assert(advance(46));
  assert.equal(g.coins, 12);
  assert(advance(74));
  control('down');
  assert(advance(90));
  assert.equal(g.power, 20);
  assert(advance(130));
  assert.equal(g.power, 0);
  pause();
  const distance = Math.floor(g.d);
  home();
  assert.equal(best, distance);
  console.log('PASS  Jump, slide, shield, pause and return to menu');

  start();
  swipeBy(37, 1);
  assert.equal(g.x, 1);
  swipeBy(-32, -1);
  assert.equal(g.x, 0);
  swipeBy(-2, -32);
  assert(g.y > 1.2);
  swipeBy(2, 55);
  assert(g.slide > 0 && g.y === 0);
  console.log('PASS  Four swipe directions');

  // Follow each coin trail and act just before the next obstacle.
  for (let course = 1; course <= 25; course++) {
    start();
    while (g.d < 2500) {
      const coin = g.items
        .filter(a => !a.done && a.kind === 'coin' && a.z > g.d + .8)
        .sort((a, b) => a.z - b.z)[0];
      if (coin && coin.z - g.d < 12 && g.target !== coin.l) {
        control(coin.l < g.target ? 'left' : 'right');
      }
      const obstacle = g.items.find(a =>
        !a.done && a.l === g.target && a.kind !== 'coin' &&
        a.z > g.d && a.z - g.d < .42 * g.v
      );
      if (obstacle?.kind === 'jump' && !g.jump) control('up');
      if (obstacle?.kind === 'slide' && !g.slide) control('down');
      g.power = 0;
      if (!step(.01)) assert.fail('Collision on course ' + course + ' at ' + g.d + ' m');
      assert(g.items.length < 100);
    }
  }
  console.log('PASS  25 courses of 2,500 metres each with the shield disabled');
}

const source = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
vm.runInNewContext(source + '\n(' + checkGameplay.toString() + ')();', sandbox, {
  timeout: 60000, filename: 'gameplay-simulation.js'
});
