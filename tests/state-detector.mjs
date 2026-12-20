import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { build } from 'esbuild';

const { outputFiles } = await build({ entryPoints: ['src/providers/chatgpt.ts'], bundle: true, format: 'iife', globalName: 'Detector', write: false });
const browser = await chromium.launch({ headless: true });
const action = '<button data-testid="copy-turn-action-button">Copy</button>';
const turn = (id, text, actions = '') => `<section data-content-search-unit-key="${id}:assistant"><div data-markdown-text-style="assistant-message">${text}</div>${actions}</section>`;
// Work fixture shape: controls are siblings of the searchable content.
const workActions = (labels = ['복사', '응답 평가', '공유']) => `<div class="turn-action-controls">${labels.map(label => `<button aria-label="${label}">${label}</button>`).join('')}</div>`;
const workTurn = (id, text, actions = workActions()) => `<div class="group flex flex-col"><section data-content-search-unit-key="${id}:user">Question<div class="turn-action-controls"><button aria-label="메시지 복사">Copy message</button></div></section><div><div data-content-search-unit-key="${id}:assistant"><div data-markdown-text-style="assistant-message">${text}</div></div>${actions}</div></div>`;
const imageLoading = '<div data-testid="image-gen-loading-game-board"><canvas></canvas><button aria-label="이미지를 생성하는 동안 스네이크 게임 플레이"></button></div>';
const cases = [];
async function scenario(name, run, profile = 'work') {
  const page = await browser.newPage();
  await page.route('https://fixture.test/', route => route.fulfill({ contentType: 'text/html', body: `<main><section data-content-search-unit-key="old:user">Old question</section>${profile === 'work' ? turn('old', 'Old answer', action) : profile === 'standard' ? '<article><div data-message-author-role="assistant">Old answer</div>' + action + '</article>' : '<div data-message-role="assistant" data-message-complete>Old answer</div>'}</main><form><textarea id="prompt-textarea"></textarea><button id="control">Send</button></form>` }));
  await page.goto('https://fixture.test/');
  await page.clock.install();
  await page.evaluate(() => { window.states = []; sessionStorage.setItem('ai-visualizer-debug', '1'); document.querySelector('form').addEventListener('submit', e => e.preventDefault()); });
  await page.addScriptTag({ content: outputFiles[0].text });
  await page.evaluate(() => { window.cleanup = Detector.startChatGPTStateDetector((_, state) => states.push(state)); });
  const append = html => page.evaluate(html => document.querySelector('main').insertAdjacentHTML('beforeend', html), html);
  const submit = () => page.evaluate(() => document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  const advance = ms => page.clock.runFor(ms);
  const states = () => page.evaluate(() => window.states);
  try { await run({ page, append, submit, advance, states }); cases.push(name); console.log(`PASS ${name}`); }
  finally { await page.close(); }
}
try {
  await scenario('Work detects streaming text before a later tool turn', async ({ append, submit, advance, states, page }) => {
    await submit();
    await page.evaluate(() => document.querySelector('#control').setAttribute('data-testid', 'stop-button'));
    await append(turn('stream', '') + '<section data-content-search-unit-key="tool:assistant"><span>Tool activity</span></section>');
    assert.deepEqual(await states(), ['THINKING']);
    await page.evaluate(() => {
      const body = document.querySelector('[data-content-search-unit-key="stream:assistant"] [data-markdown-text-style]');
      body.append('Streaming answer');
    });
    assert.deepEqual(await states(), ['THINKING', 'ANSWERING']);
    await page.evaluate(() => document.querySelector('#control').removeAttribute('data-testid'));
    await advance(4500);
    assert.deepEqual(await states(), ['THINKING', 'ANSWERING', 'COMPLETE', 'IDLE']);
  });
  await scenario('a new submission cancels the previous COMPLETE idle timer', async ({ append, submit, advance, states }) => {
    await submit(); await append(workTurn('first', 'First answer'));
    await advance(2900); assert.equal((await states()).at(-1), 'COMPLETE');
    await submit(); await append(workTurn('second', 'Second answer'));
    await advance(1100); assert.equal((await states()).at(-1), 'ANSWERING');
    await advance(1900); assert.equal((await states()).filter(x => x === 'COMPLETE').length, 2);
  });
  await scenario('submission without a response returns to IDLE without COMPLETE', async ({ submit, advance, states }) => {
    await submit(); await advance(18000);
    assert.deepEqual(await states(), ['THINKING', 'IDLE']);
  });
  await scenario('generation error returns to IDLE without false COMPLETE', async ({ append, submit, advance, states }) => {
    await submit(); await append(turn('error', '<div role="alert">응답을 생성하는 중 오류가 발생했습니다.</div>'));
    await advance(4000); assert.equal((await states()).at(-1), 'IDLE');
    assert(!(await states()).includes('COMPLETE'));
  });
  await scenario('image board outside assistant content still blocks completion', async ({ append, submit, advance, states, page }) => {
    await submit(); await append(workTurn('image', '') + imageLoading);
    await advance(18000); assert.equal((await states()).at(-1), 'ANSWERING');
    await page.evaluate(() => document.querySelector('[data-testid="image-gen-loading-game-board"]').remove());
    await advance(1800); assert((await states()).includes('COMPLETE'));
  });
  for (const labels of [['복사', '응답 평가', '공유'], ['Copy', 'Rate response', 'Share']]) {
    await scenario(`Work sibling controls confirm completion (${labels[0]})`, async ({ append, submit, advance, states, page }) => {
      await submit(); await append('<span id="activity">2초 동안 작업 중</span>');
      await advance(2000); await page.evaluate(() => document.querySelector('#activity').remove());
      await append(workTurn('final', 'Final answer', workActions(labels)));
      await advance(2900); assert((await states()).includes('COMPLETE'));
      const reasons = await page.evaluate(() => JSON.parse(sessionStorage.getItem('ai-visualizer-diagnostics')).map(x => x.reason));
      assert(reasons.includes('completion-confirmed:current-answer-actions'));
      assert(!reasons.includes('completion-confirmed:fallback'));
    });
  }
  await scenario('Work old sibling controls and user copy cannot finish latest answer', async ({ append, submit, advance, states, page }) => {
    await append(workTurn('history', 'Old answer'));
    await submit(); await append('<span id="activity">2초 동안 작업 중</span>');
    await advance(2000); await page.evaluate(() => document.querySelector('#activity').remove());
    await append(workTurn('final', 'Final answer', ''));
    await advance(5000); assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(html => document.querySelector('[data-content-search-unit-key="final:assistant"]').parentElement.insertAdjacentHTML('beforeend', html), workActions());
    await advance(1500); assert((await states()).includes('COMPLETE'));
  });
  await scenario('Work intermediate sibling controls do not finish while tools run', async ({ append, submit, advance, states, page }) => {
    await submit(); await append(workTurn('intro', 'Checking now') + '<span id="activity">2초 동안 작업 중</span>');
    await advance(20000); assert(!(await states()).includes('COMPLETE'));
    await append(turn('final', 'Final answer'));
    await page.evaluate(() => document.querySelector('#activity').remove());
    await advance(5000); assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(html => document.querySelector('[data-content-search-unit-key="final:assistant"]').insertAdjacentHTML('beforeend', html), workActions());
    await advance(1500); assert((await states()).includes('COMPLETE'));
  });
  await scenario('hidden Work sibling controls do not confirm completion', async ({ append, submit, advance, states, page }) => {
    await submit(); await append('<span id="activity">2초 동안 작업 중</span>');
    await advance(2000); await page.evaluate(() => document.querySelector('#activity').remove());
    await append(workTurn('final', 'Answer', `<div style="display:none">${workActions()}</div>`));
    await advance(5000); assert(!(await states()).includes('COMPLETE'));
  });
  await scenario('image loading enters ANSWERING and preview cannot finish generation', async ({ append, submit, advance, states, page }) => {
    await submit(); await append('<section data-content-search-unit-key="image:user">Draw</section>' + turn('image', '', imageLoading + workActions()));
    await advance(1000); assert.equal((await states()).at(-1), 'ANSWERING');
    await append('<div data-testid="generated-image-gallery"><button data-testid="generated-image-preview">Preview</button></div>');
    await advance(20000); assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(() => document.querySelector('[data-testid="image-gen-loading-game-board"]').remove());
    await advance(1800); assert((await states()).includes('COMPLETE'));
  });
  await scenario('image loading can start automatically without text or stop button', async ({ append, advance, states }) => {
    await append('<section data-content-search-unit-key="image:user">Draw</section>' + turn('image', '', imageLoading));
    await advance(1000); assert.equal((await states()).at(-1), 'ANSWERING');
    assert(!(await states()).includes('COMPLETE'));
  });
  await scenario('old and hidden image boards cannot start or block a new response', async ({ append, submit, advance, states }) => {
    // Insert the new user and hidden current board in one mutation, as navigation does.
    await append(imageLoading + '<section data-content-search-unit-key="image:user">New question</section><div style="display:none">' + imageLoading + '</div>');
    await advance(1000); assert.deepEqual(await states(), []);
    await submit(); await append(turn('final', 'Answer', action));
    await advance(2900); assert((await states()).includes('COMPLETE'));
  });
  await scenario('old actions cannot complete a new question', async ({ submit, advance, states }) => {
    await submit(); await advance(5000);
    assert.deepEqual(await states(), ['THINKING']);
  });
  await scenario('tools and typing stay active; latest actions finish without 15s delay', async ({ page, append, submit, advance, states }) => {
    await submit();
    await append('<section data-content-search-unit-key="new:user">New question</section>' + turn('intro', 'Searching now', action) + '<span id="activity">3초 동안 작업 중</span>');
    await advance(6000);
    assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(() => { document.querySelector('#prompt-textarea').value = 'Next question'; document.querySelector('#control').textContent = 'Send'; });
    await advance(6000); assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(() => document.querySelector('#activity').remove());
    await append(turn('final', 'Final answer', action));
    await advance(2900);
    assert((await states()).includes('COMPLETE'));
    await advance(1200); assert.equal((await states()).at(-1), 'IDLE');
    const reasons = await page.evaluate(() => JSON.parse(sessionStorage.getItem('ai-visualizer-diagnostics')).map(x => x.reason));
    assert(reasons.includes('completion-confirmed:current-answer-actions'));
  });
  await scenario('stream continues after stop button becomes Send', async ({ append, submit, advance, states, page }) => {
    await submit(); await append('<section data-content-search-unit-key="new:user">Question</section>' + turn('final', 'A', action));
    for (let i = 0; i < 5; i++) {
      await advance(900);
      await page.evaluate(() => document.querySelector('[data-content-search-unit-key="final:assistant"] [data-markdown-text-style]').append(' more'));
      assert(!(await states()).includes('COMPLETE'));
    }
    await advance(3000); assert((await states()).includes('COMPLETE'));
  });
  await scenario('old completed-work label does not bypass fallback', async ({ append, submit, advance, states, page }) => {
    await append('<span>12초 동안 작업함</span>'); await submit();
    await append('<section data-content-search-unit-key="new:user">Question</section>' + turn('final', 'Answer') + '<span id="activity">2초 동안 작업 중</span>');
    await advance(2000); await page.evaluate(() => document.querySelector('#activity').remove());
    await advance(5000); assert(!(await states()).includes('COMPLETE'));
    await advance(12000); assert((await states()).includes('COMPLETE'));
  });
  await scenario('late latest action row beats fallback', async ({ append, submit, advance, states, page }) => {
    await submit(); await append('<section data-content-search-unit-key="new:user">Question</section>' + turn('final', 'Answer') + '<span id="activity">2초 동안 작업 중</span>');
    await advance(2000); await page.evaluate(() => document.querySelector('#activity').remove());
    await advance(4000); assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(html => document.querySelector('[data-content-search-unit-key="final:assistant"]').insertAdjacentHTML('beforeend', html), action);
    await advance(1500); assert((await states()).includes('COMPLETE'));
  });
  await scenario('stop signal wins over action row', async ({ append, submit, advance, states, page }) => {
    await submit(); await page.evaluate(() => document.querySelector('#control').setAttribute('data-testid', 'stop-button'));
    await append('<section data-content-search-unit-key="new:user">Question</section>' + turn('final', 'Answer', action));
    await advance(5000); assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(() => document.querySelector('#control').removeAttribute('data-testid'));
    await advance(1500); assert((await states()).includes('COMPLETE'));
  });
  await scenario('visible stop button wins when a hidden match comes first', async ({ append, submit, advance, states, page }) => {
    await append('<button hidden data-testid="stop-button">Hidden stop</button>');
    await submit();
    await page.evaluate(() => document.querySelector('#control').setAttribute('aria-label', '중지'));
    await append('<section data-content-search-unit-key="current:assistant"><span>생각 중…</span></section>');
    await advance(2000);
    assert.deepEqual(await states(), ['THINKING']);
    await page.evaluate(() => {
      document.querySelector('[data-content-search-unit-key="current:assistant"]')
        .insertAdjacentHTML('beforeend', '<div data-markdown-text-style="assistant-message">Answer</div>');
    });
    assert.deepEqual(await states(), ['THINKING', 'ANSWERING']);
    await page.evaluate(() => document.querySelector('#control').removeAttribute('aria-label'));
    await advance(4500);
    assert.deepEqual(await states(), ['THINKING', 'ANSWERING', 'COMPLETE', 'IDLE']);
  });
  await scenario('automatic start recognizes already inserted response', async ({ append, advance, states, page }) => {
    await page.evaluate(() => document.querySelector('#control').setAttribute('data-testid', 'stop-button'));
    await append('<section data-content-search-unit-key="new:user">Question</section>' + turn('final', 'Answer', action));
    await advance(1000); assert((await states()).includes('ANSWERING'));
    await page.evaluate(() => document.querySelector('#control').removeAttribute('data-testid'));
    await advance(2500); assert((await states()).includes('COMPLETE'));
  });
  await scenario('standard profile action row is a sibling of message', async ({ append, submit, advance, states, page }) => {
    await submit(); await append('<div data-message-author-role="user">Question</div><article><div data-message-author-role="assistant" aria-busy="true">Answer</div>' + action + '</article>');
    await advance(4000); assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(() => document.querySelector('article:last-child [data-message-author-role]').removeAttribute('aria-busy'));
    await advance(1800); assert((await states()).includes('COMPLETE'));
  }, 'standard');
  await scenario('logged out profile waits for data-message-complete', async ({ append, submit, advance, states, page }) => {
    await submit(); await append('<div data-message-role="user">Question</div><div id="final" data-message-role="assistant">Answer</div>');
    await advance(4000); assert(!(await states()).includes('COMPLETE'));
    await page.evaluate(() => document.querySelector('#final').setAttribute('data-message-complete', ''));
    await advance(1800); assert((await states()).includes('COMPLETE'));
  }, 'logged-out');
  await scenario('cleanup prevents delayed state changes', async ({ append, submit, advance, states, page }) => {
    await submit(); await append(turn('new', 'Answer', action));
    await page.evaluate(() => cleanup()); const before = await states();
    await advance(20000); assert.deepEqual(await states(), before);
  });
  console.log(`${cases.length} browser scenarios passed.`);
} finally { await browser.close(); }
