# Jest: a lazy `require()` throws inside a running `test.concurrent` test

When one `test.concurrent` test finishes while another in the same file is still running, Jest 30 treats the file as being *between tests*. Any `require()` the still-running test makes from then on throws:

```text
ReferenceError: You are trying to `require` a file outside of the scope of the test code.

      at TestState.throwIfBetweenTests (node_modules/jest-runtime/build/index.js:3672:13)
      at require (lazy.js:7:14)
      at Object.parse (__tests__/concurrent.test.js:13:10)
```

The test that throws is still running: it hasn't returned, and nothing it started has leaked past its end. The guard's purpose is to catch code that runs after a test has finished, so this looks like the "between tests" state being tracked per file rather than per test.

## Reproduce

```sh
npm ci
npm run test:concurrent   # fails: 1 failed, 1 passed
npm run test:sequential   # passes: the same tests run with `test`
npm run test:warmed       # passes: the same concurrent tests, with the lazy require done in beforeAll
```

- `lazy.js` loads `parser.js` on first use, the way many libraries defer loading part of themselves.
- In `__tests__/concurrent.test.js`, `fast` finishes immediately, and `slow` calls `parse()` for the first time 50 ms later. That first call's `require()` throws.

It fails on every run. The [Repro workflow](.github/workflows/repro.yml) runs all three files on Node 22, 24 and 26.

## Expected

A `require()` made by a test that is still running succeeds, whether or not another concurrent test in the same file has already finished.

## Where this shows up

[undici](https://github.com/nodejs/undici) loads its HTTP/1 parser the first time it opens an HTTP/1 connection. A suite that makes its first request from inside `test.concurrent` tests can hit this error, depending on which test finishes first. Node's built-in `fetch` isn't affected, because its bundled undici loads outside Jest's module registry; the error appears when the `undici` package from npm is loaded through Jest.

## Versions

- jest 30.5.2 (`jest-circus`, `jest-environment-node` defaults)
- Node 22, 24 and 26 (reproduced locally on 26.13.1)
- No Jest configuration

## Related

- [jestjs/jest#14302](https://github.com/jestjs/jest/issues/14302): the guard was added in 29.6, reverted in 29.6.1, and re-enabled in Jest 30.
- [jestjs/jest#15823](https://github.com/jestjs/jest/issues/15823): reports of the same error on Jest 30.
- [jestjs/jest#16585](https://github.com/jestjs/jest/issues/16585): a related case where teardown triggers lazy requires.
- The Jest docs mark [`test.concurrent`](https://jestjs.io/docs/api#testconcurrentname-fn-timeout) as experimental.
