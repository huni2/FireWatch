const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function fixture() {
  const slots = [];
  let cursor = 0;
  let effect;
  let listener;
  let status = 'off';
  let enableResult = true;
  let enableFailure = false;
  let enableCount = 0;
  const mocks = {
    react: {
      useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = value; }]; },
      useRef(initial) { const i = cursor++; return slots[i] ??= { current: initial }; },
      useCallback(callback) { return callback; },
      useEffect(callback) { effect = callback; },
    },
    'react-native': {
      AppState: { addEventListener(name, callback) { listener = callback; return { remove() { listener = null; } }; } },
      Linking: { async openSettings() {} },
    },
    './useNotificationRegistration': {
      async getPushRegistrationStatus() { return status; },
      async registerPushToken() { enableCount++; if (enableFailure) throw Error('offline'); return enableResult; },
      async unregisterPushToken() {},
    },
  };
  const module = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../src/features/notifications/hooks/usePushSubscription.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { module, exports: module.exports, require: name => { if (!mocks[name]) throw Error(name); return mocks[name]; } });
  const render = () => { cursor = 0; return module.exports.usePushSubscription(); };
  render();
  const cleanup = effect();
  return { render, cleanup, resume: () => listener('active'), setStatus: value => { status = value; }, deny: () => { enableResult = false; }, fail: () => { enableFailure = true; }, enableCount: () => enableCount };
}

const settle = () => new Promise(resolve => setImmediate(resolve));

test('initial inspection does not request permission; returning from the chosen system settings completes enabling once', async () => {
  const f = fixture();
  await settle();
  assert.equal(f.render().status, 'off');
  assert.equal(f.enableCount(), 0);
  await f.render().openSettings();
  f.resume();
  await settle();
  assert.equal(f.render().status, 'on');
  assert.equal(f.enableCount(), 1);
  f.setStatus('on');
  f.resume();
  await settle();
  assert.equal(f.enableCount(), 1);
  f.cleanup();
});

test('denial shows blocked and a registration failure never shows enabled', async () => {
  const denied = fixture();
  await settle();
  denied.deny();
  await denied.render().enable();
  assert.equal(denied.render().status, 'blocked');
  denied.cleanup();
  const failed = fixture();
  await settle();
  failed.fail();
  await failed.render().enable();
  assert.equal(failed.render().status, 'error');
  assert.ok(failed.render().error);
  assert.equal(failed.render().busy, false);
  failed.cleanup();
});
