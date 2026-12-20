import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const { outputFiles } = await build({
  stdin: { contents: [
    'export * from "./src/core/state-event";',
    'export * from "./src/core/runtime-message";',
    'export * from "./src/core/runtime-query";',
    'export * from "./src/core/runtime-state";',
    'export * from "./src/core/runtime-sender";',
  ].join('\n'), resolveDir: process.cwd() }, bundle: true, format: 'esm', write: false
});
const m = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
const event = m.createAIStateEvent('chatgpt', null, 'IDLE');
assert(m.isAIStateRuntimeMessage(m.createStateRuntimeMessage(event)));
for (const patch of [{ version: 2 }, { provider: 'other' }, { state: 'invalid' }, { previousState: 'invalid' }, { timestamp: -1 }, { timestamp: Infinity }, { timestamp: 0.5 }, { timestamp: '1' }, { extra: 'not allowed' }]) {
  assert(!m.isAIStateRuntimeMessage(m.createStateRuntimeMessage({ ...event, ...patch })));
}
for (const value of [null, {}, [], { type: m.AI_STATE_RUNTIME_MESSAGE }, { ...m.createStateRuntimeMessage(event), extra: true }]) assert(!m.isAIStateRuntimeMessage(value));
assert(m.isGetRuntimeStatesMessage(m.createGetRuntimeStatesMessage()));
assert(!m.isGetRuntimeStatesMessage({ ...m.createGetRuntimeStatesMessage(), extra: true }));
const sender = { id: 'extension', url: 'https://chatgpt.com/c/example', frameId: 0, tab: { id: 42 } };
assert.equal(m.trustedStateTabId(sender, 'extension'), 42);
for (const patch of [{ id: 'other' }, { url: 'https://chatgpt.com.invalid/' }, { url: 'http://chatgpt.com/' }, { url: 'not a URL' }, { frameId: 1 }, { tab: {} }, { tab: { id: -1 } }, { tab: { id: 1.5 } }]) assert.equal(m.trustedStateTabId({ ...sender, ...patch }, 'extension'), null);
const popupUrl = 'chrome-extension://extension/popup.html';
assert(m.isTrustedQuerySender({ id: 'extension', url: popupUrl }, 'extension', popupUrl));
assert(!m.isTrustedQuerySender(sender, 'extension', popupUrl));
assert(!m.isTrustedQuerySender({ id: 'other', url: popupUrl }, 'extension', popupUrl));
const row = { tabId: 42, provider: 'chatgpt', state: 'IDLE', previousState: null, updatedAt: 123 };
assert.deepEqual(m.parseRuntimeSourceState({ ...row, extra: 'not retained' }), row);
assert.equal(m.parseRuntimeSourceState({ ...row, state: 'invalid' }), null);
console.log('PASS runtime message, sender and storage validation');


// Run the actual built service worker against mocked Chrome APIs. Validate
// message routing and persisted fields without a real account or browser profile.
let onMessage, onRemoved;
const session = { aiVisualizerRuntimeStates: [{ ...row, extra: 'SYNTHETIC_PRIVATE_TEST_MARKER' }, { ...row, tabId: 'bad' }] };
const storage = { get: async () => session, set: async patch => Object.assign(session, patch) };
const runtime = {
  id: 'extension',
  getURL: () => popupUrl,
  onMessage: { addListener: fn => { onMessage = fn; } },
};
runInNewContext(await readFile('dist/background.js', 'utf8'), {
  chrome: { runtime, storage: { session: storage }, tabs: { onRemoved: { addListener: fn => { onRemoved = fn; } } } },
  console: { info() {}, warn() {} }, URL,
});
const tick = () => new Promise(resolve => setImmediate(resolve));
await tick();
assert.deepEqual(JSON.parse(JSON.stringify(session.aiVisualizerRuntimeStates)), [row]);
let response;
const respond = value => { response = JSON.parse(JSON.stringify(value)); };
onMessage(m.createStateRuntimeMessage({ ...event, state: 'ANSWERING' }), { ...sender, url: 'https://not-chatgpt.test/' }, respond);
await tick();
assert.equal(session.aiVisualizerRuntimeStates[0].state, 'IDLE');
onMessage(m.createStateRuntimeMessage({ ...event, state: 'ANSWERING' }), sender, respond);
await tick();
assert.equal(session.aiVisualizerRuntimeStates[0].state, 'ANSWERING');
onMessage(m.createGetRuntimeStatesMessage(), sender, respond);
await tick();
assert.equal(response, undefined);
assert.equal(onMessage(m.createGetRuntimeStatesMessage(), { id: 'extension', url: popupUrl }, respond), true);
await tick();
assert.equal(response.states[0].state, 'ANSWERING');
onRemoved(42);
await tick();
assert.equal(session.aiVisualizerRuntimeStates.length, 0);
console.log('PASS built service worker with mocked Chrome API');

const browser = await chromium.launch({ headless: true });
const bundle = await readFile('dist/content.js', 'utf8');
const marker = 'SYNTHETIC_PRIVATE_TEST_MARKER';
try {
  for (const debug of [false, true]) {
    const page = await browser.newPage();
    const requests = [], logs = [];
    page.on('request', req => requests.push(req.url()));
    page.on('console', msg => logs.push(msg.text()));
    try {
      await page.route('https://fixture.test/**', route => route.fulfill({ contentType: 'text/html', body: '<main></main><form><textarea id="prompt-textarea"></textarea><button>Send</button></form>' }));
      await page.goto('https://fixture.test/');
      await page.clock.install();
      await page.evaluate(({ debug, marker }) => {
        window.sentMessages = [];
        window.chrome = {
          storage: {
            local: { get: async () => ({}), set: async () => {} },
            sync: { get: async () => ({}), remove: async () => {} },
            onChanged: { addListener() {}, removeListener() {} },
          },
          runtime: { sendMessage: async message => { sentMessages.push(message); } },
          i18n: { getMessage: () => '' },
        };
        sessionStorage.setItem('ai-visualizer-diagnostics', JSON.stringify([{ content: marker }]));
        if (debug) sessionStorage.setItem('ai-visualizer-debug', '1');
        document.addEventListener('submit', e => e.preventDefault());
      }, { debug, marker });
      await page.addScriptTag({ content: bundle });
      const overlay = page.locator('#ai-visualizer-overlay .visualizer');
      assert.equal(await overlay.getAttribute('data-state'), 'IDLE');
      assert.equal(await page.evaluate(() => sessionStorage.getItem('ai-visualizer-diagnostics')), null);
      await page.evaluate(() => window.dispatchEvent(new CustomEvent('ai-visualizer:state', { detail: { state: 'COMPLETE' } })));
      assert.equal(await overlay.getAttribute('data-state'), 'IDLE');
      await page.evaluate(({ debug, marker }) => {
        if (debug) sessionStorage.setItem('ai-visualizer-diagnostics', JSON.stringify([{ content: marker }]));
        document.querySelector('textarea').value = marker;
        document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        document.querySelector('main').insertAdjacentHTML('beforeend', '<section data-content-search-unit-key="new:assistant"><div data-markdown-text-style="assistant-message">' + marker + '</div><button data-testid="copy-turn-action-button">Copy</button></section>');
      }, { debug, marker });
      assert.equal(await overlay.getAttribute('data-state'), 'ANSWERING');
      const data = await page.evaluate(() => ({ diagnostics: sessionStorage.getItem('ai-visualizer-diagnostics'), messages: sentMessages }));
      assert(!JSON.stringify(data).includes(marker));
      assert(data.messages.every(m.isAIStateRuntimeMessage));
      assert.deepEqual(data.messages.map(msg => msg.payload.state), ['IDLE', 'THINKING', 'ANSWERING']);
      if (debug) {
        const records = JSON.parse(data.diagnostics);
        assert(records.length > 0 && records.length <= 100);
        for (const item of records) assert.deepEqual(Object.keys(item).sort(), ['at', 'reason', 'state']);
        await page.evaluate(() => sessionStorage.removeItem('ai-visualizer-debug'));
      } else {
        assert.equal(data.diagnostics, null);
      }
      await page.clock.runFor(4500);
      assert.equal(await overlay.getAttribute('data-state'), 'IDLE');
      assert.equal(await page.evaluate(() => sessionStorage.getItem('ai-visualizer-diagnostics')), null);
      assert(!JSON.stringify(logs).includes(marker));
      assert.equal(requests.length, 1);
      console.log('PASS built content script: event isolation, privacy (debug ' + (debug ? 'on then off' : 'off') + '), state cycle, no extra page requests');
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
