// -----------------------------------------------------------------------------
// Date formatters are created once and reused: a new Intl.DateTimeFormat at
// every call keeps native memory, freed too late for a small container.
// -----------------------------------------------------------------------------

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueText } from '../src/tasks.js';

const START = Date.parse('2026-10-14T12:05:00.000Z');
const HOUR = 3_600_000;

/** How many formatters `run` creates over 200 calls, one hour apart. */
function created(run) {
  const Original = Intl.DateTimeFormat;
  let count = 0;
  Intl.DateTimeFormat = class extends Original {
    constructor(...args) {
      super(...args);
      count += 1;
    }
  };
  try {
    for (let i = 0; i < 200; i += 1) run(START + i * HOUR);
  } finally {
    Intl.DateTimeFormat = Original;
  }
  return count;
}

test('the due day', () => {
  const count = created((at) =>
    dueText({ date: '2026-10-01', time: null }, { now: at, timeZone: 'Europe/Paris' }, 'fr'),
  );
  assert.ok(count <= 2, `${count} formatters created`);
});
