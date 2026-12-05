const { setTimeout: sleep } = require('node:timers/promises');
const { parse } = require('../lazy');

// Passes: the lazy require() happens in beforeAll, before any concurrent test runs.
beforeAll(() => {
  parse('warm-up');
});

test.concurrent('fast', async () => {
  expect(1).toBe(1);
});

test.concurrent('slow: first use triggers a lazy require()', async () => {
  await sleep(50);
  expect(parse('ok')).toBe('OK');
});
