const { setTimeout: sleep } = require('node:timers/promises');
const { parse } = require('../lazy');

// Passes: the same two tests, run one after the other.
test('fast', async () => {
  expect(1).toBe(1);
});

test('slow: first use triggers a lazy require()', async () => {
  await sleep(50);
  expect(parse('ok')).toBe('OK');
});
