// Optional QA using an existing local Chrome binary and the built-in debugging pipe.
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function openBrowser() {
  await mkdir('.qa', { recursive: true });
  const dir = await mkdtemp(resolve('.qa', 'browser-'));
  const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    '--headless', '--disable-background-networking', '--no-first-run', '--no-default-browser-check',
    '--disable-component-update', '--disable-sync', '--disable-extensions', '--disable-default-apps',
    '--disable-crash-reporter', '--disable-features=OptimizationHints', '--disable-gpu',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    '--remote-debugging-pipe', '--user-data-dir=' + dir, 'about:blank'
  ], { stdio: ['ignore','ignore','ignore','pipe','pipe'] });
  let n = 0, partial = '', sessionId;
  const pending = new Map();
  const errors = [];
  chrome.stdio[4].setEncoding('utf8');
  chrome.stdio[4].on('data', chunk => {
    const msgs = (partial + chunk).split('\0');
    partial = msgs.pop();
    for (const msg of msgs) {
      const data = JSON.parse(msg);
      if (pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message));
        else resolve(data.result);
      }
      if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text);
      if (data.method === 'Log.entryAdded' && data.params.entry.level === 'error') errors.push(data.params.entry.text);
    }
  });
  function call(method, params = {}) {
    return new Promise((resolve, reject) => {
      pending.set(++n, { resolve, reject });
      chrome.stdio[3].write(JSON.stringify({ id: n, method, params, sessionId }) + '\0');
    });
  }
  const {targetId} = await call('Target.createTarget', { url: 'about:blank' });
  sessionId = (await call('Target.attachToTarget', {targetId, flatten:true})).sessionId;
  await call('Runtime.enable');
  await call('Log.enable');
  const js = async expression => {
    const {result, exceptionDetails} = await call('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true});
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  };
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  return {
    wait, call, errors, js,
    async resize(width, height) {
      await call('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:width<700});
    },
    async go(url) {
      await call('Page.navigate', {url});
      for (let i=0; i<60; i++) {
        await wait(50);
        if (await js('document.readyState === "complete" && !!document.querySelector("#chooser")')) return;
      }
      throw new Error('Page did not load');
    },
    async snap(name) {
      await wait(230);
      const {data} = await call('Page.captureScreenshot', {format:'png'});
      await writeFile('.qa/'+name+'.png', Buffer.from(data,'base64'));
    },
    async close() {
      const finished = new Promise(resolve => chrome.once('exit', resolve));
      await call('Browser.close');
      await finished;
      await rm(dir, { recursive: true, force: true, maxRetries: 3 });
    }
  };
}
