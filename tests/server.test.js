// Runs the real server.mjs in an empty folder, with a stand-in for "npx astro build".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';

// builds: one exit code per build, in order. The last one repeats. Returns the server's log once `until` shows in it.
async function run(builds, until) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fmc-server-'));
  fs.writeFileSync(path.join(dir, 'fake.cjs'), `
    const fs = require('fs'), codes = ${JSON.stringify(builds)};
    const n = fs.existsSync('count') ? Number(fs.readFileSync('count', 'utf8')) : 0;
    fs.writeFileSync('count', String(n + 1));
    const code = codes[Math.min(n, codes.length - 1)], out = process.argv.at(-1);
    if (code === 0) { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + '/index.html', 'hello'); }
    process.exit(code);`);
  // No email is ever sent from here: fetch only logs the subject.
  fs.writeFileSync(path.join(dir, 'no-email.mjs'), "globalThis.fetch = async (url, o) => { console.log('EMAIL', JSON.parse(o.body).subject); return { ok: true }; };");
  fs.writeFileSync(path.join(dir, 'npx.cmd'), '@node fake.cjs %*\r\n');
  fs.writeFileSync(path.join(dir, 'npx'), '#!/bin/sh\nexec node fake.cjs "$@"\n', { mode: 0o755 });
  const env = { ...process.env, PORT: '0', REBUILD_PORT: '0', REBUILD_DELAY_MS: '50', FUELCHECK_KEY: '', RESEND_API_KEY: 'test', ALERT_EMAIL: 'owner@example.com' };
  const key = Object.keys(env).find((k) => k.toUpperCase() === 'PATH'); // "Path" on Windows
  env[key] = dir + path.delimiter + env[key];
  const server = spawn(process.execPath, ['--import', pathToFileURL(path.join(dir, 'no-email.mjs')).href, path.resolve('server.mjs')], { cwd: dir, env });
  let log = '';
  try {
    await new Promise((done, fail) => {
      const timer = setTimeout(() => fail(new Error(`Never saw "${until}" in:\n${log}`)), 15_000);
      const read = (d) => { log += d; if (log.includes(until)) { clearTimeout(timer); done(); } };
      server.stdout.on('data', read);
      server.stderr.on('data', read);
    });
    return log;
  } finally {
    const gone = new Promise((r) => server.once('exit', r));
    server.kill();
    await gone;
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10 });
  }
}

test('a failed first build is tried again until there are pages', async () => {
  const log = await run([1, 1, 0], 'Now serving');
  assert.equal(log.match(/Build failed/g).length, 2);
  assert.equal(log.match(/EMAIL Find Me CBR: site not updated/g).length, 1, 'one email for the run of failures');
});
