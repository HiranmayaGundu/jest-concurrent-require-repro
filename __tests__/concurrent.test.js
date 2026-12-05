const { setTimeout: sleep } = require('node:timers/promises');
const { parse } = require('../lazy');

// Fails: "fast" finishes while "slow" is still running, and Jest then treats
// the file as being between tests, so slow's first-time require() throws:
// "You are trying to `require` a file outside of the scope of the test code."
test.concurrent('fast', async () => {
  expect(1).toBe(1);
});

test.concurrent('slow: first use triggers a lazy require()', async () => {
  await sleep(50);
  expect(parse('ok')).toBe('OK');
});
