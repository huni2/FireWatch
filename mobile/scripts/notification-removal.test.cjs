const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function fixture(stored, { lookupFails = false, saveFails = false, granted = true, canAskAgain = true, grantOnRequest = true, channelBlocked = false } = {}) {
  const calls = [];
  const module = { exports: {} };
  const mocks = {
    'expo-constants': { __esModule: true, default: { expoConfig: { extra: { eas: { projectId: 'fixture' } } } } },
    'expo-notifications': {
      setNotificationHandler() {},
      AndroidImportance: { NONE: 0 },
      async getPermissionsAsync() { calls.push('permission'); return { granted, canAskAgain }; },
      async requestPermissionsAsync() { calls.push('request'); return { granted: grantOnRequest }; },
      async setNotificationChannelAsync() { calls.push('channel'); },
      async getNotificationChannelAsync() { return { importance: channelBlocked ? 0 : 3 }; },
      async getExpoPushTokenAsync() { calls.push('lookup'); if (lookupFails) throw Error('offline'); return { data: 'this-device' }; },
    },
    'expo-secure-store': { async getItemAsync() { return stored; }, async setItemAsync(key, value) { calls.push('store'); stored = value; }, async deleteItemAsync() { calls.push('delete'); stored = null; } },
    'expo-router': { router: {} }, react: { useEffect() {} }, 'react-native': { Platform: { OS: 'android' } },
    '@/lib/api': { async updateSettings(payload) { calls.push(JSON.parse(JSON.stringify(payload))); if (saveFails) throw Error('server unavailable'); } },
  };
  const code = ts.transpileModule(fs.readFileSync(require('node:path').resolve(__dirname, '../src/features/notifications/hooks/useNotificationRegistration.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { module, exports: module.exports, require: name => { if (!mocks[name]) throw Error(name); return mocks[name]; } });
  return { api: module.exports, calls, stored: () => stored };
}
test('one click removes only this device token and clears local status after server success', async () => {
  const f = fixture('this-device'); await f.api.unregisterPushToken();
  assert.deepEqual(f.calls, [{ removeFcmToken: 'this-device' }, 'delete']); assert.equal(f.stored(), null);
});
test('failed server removal keeps the registered token for a later retry', async () => {
  const f = fixture('this-device', { saveFails: true }); await assert.rejects(f.api.unregisterPushToken(), /server unavailable/);
  assert.equal(f.stored(), 'this-device'); assert.equal(f.calls.includes('delete'), false);
});
test('older APK registration resolves its existing token without permission request and does not fake success offline', async () => {
  const f = fixture(null); await f.api.unregisterPushToken();
  assert.deepEqual(f.calls, ['lookup', { removeFcmToken: 'this-device' }, 'delete']);
  const failed = fixture(null, { lookupFails: true }); await assert.rejects(failed.api.unregisterPushToken(), /offline/);
  assert.deepEqual(failed.calls, ['lookup']);
});

test('a fresh install needs registration even when a default briefing time exists', async () => {
  const f = fixture(null);
  assert.equal(await f.api.hasRegisteredPush(), false);
  assert.deepEqual(f.calls, ['permission']);
});

test('enabling on a fresh install requests permission and completes server registration before marking enabled', async () => {
  const f = fixture(null, { granted: false });
  assert.equal(await f.api.registerPushToken(), true);
  assert.deepEqual(f.calls, ['channel', 'permission', 'request', 'lookup', { fcmToken: 'this-device' }, 'store']);
  assert.equal(f.stored(), 'this-device');
});

test('permission denial, permanent denial and a blocked channel never register a token', async () => {
  for (const options of [{ granted: false, grantOnRequest: false }, { granted: false, canAskAgain: false }, { channelBlocked: true }]) {
    const f = fixture(null, options);
    assert.equal(await f.api.registerPushToken(), false);
    assert.equal(f.calls.includes('lookup'), false);
    assert.equal(f.stored(), null);
    if (options.canAskAgain === false) assert.equal(f.calls.includes('request'), false);
  }
});

test('failed server registration does not mark a fresh install enabled', async () => {
  const f = fixture(null, { saveFails: true });
  await assert.rejects(f.api.registerPushToken(), /server unavailable/);
  assert.equal(f.stored(), null);
  assert.equal(f.calls.includes('store'), false);
});

test('a saved token is not shown as enabled when system permission or channel is blocked', async () => {
  assert.equal(await fixture('this-device', { granted: false }).api.hasRegisteredPush(), false);
  assert.equal(await fixture('this-device', { channelBlocked: true }).api.hasRegisteredPush(), false);
  assert.equal(await fixture('this-device').api.hasRegisteredPush(), true);
});
