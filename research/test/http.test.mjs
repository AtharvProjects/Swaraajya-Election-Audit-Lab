import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const serverScript = fileURLToPath(new URL('../server/demo.mjs', import.meta.url));
const verifyScript = fileURLToPath(new URL('../verify.mjs', import.meta.url));

async function start(directory, args = []) {
  const child = spawn(process.execPath, [serverScript, ...args], {
    env: { ...process.env, SWARAJYA_DATA_DIR: directory, SWARAJYA_API_PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  let errors = '';
  child.stderr.on('data', (chunk) => { errors += chunk; });
  const ready = new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('exit', () => reject(new Error(errors || 'Demo exited early')));
    child.stdout.on('data', (chunk) => {
      output += chunk;
      const details = output.match(/Election Audit Lab: (http:\/\/127\.0\.0\.1:\d+)\nDemo administrator code: ([\w-]+)\nTrust fingerprint: ([0-9a-f]{64})/);
      if (details) resolve(details.slice(1));
    });
  });
  const stop = async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const ended = once(child, 'exit');
    child.kill();
    await ended;
  };
  const watchdog = setTimeout(() => child.kill(), 5000);
  try {
    const [url, adminCode, pin] = await ready;
    return { url, adminCode, pin, stop };
  } catch (error) {
    await stop();
    throw error;
  } finally {
    clearTimeout(watchdog);
  }
}

async function request(server, route, status, body) {
  const result = await fetch(`${server.url}/api/${route}`, {
    signal: AbortSignal.timeout(4000),
    ...(body && {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    }),
  });
  assert.equal(result.status, status, `Unexpected status for ${route}`);
  return result.json();
}

test('HTTP election persists across restart and serves evidence for the offline CLI', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'swaraajya-test-'));
  let server;
  try {
    server = await start(directory);
    const page = await fetch(server.url);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Election Audit Lab/);
    await request(server, 'codes', 403, { adminCode: 'wrong', count: 1 });
    const { codes: [code, secondCode] } = await request(server, 'codes', 200, { adminCode: server.adminCode, count: 2 });
    await request(server, 'record', 409);
    const receipt = await request(server, 'ballots', 200, { code, candidateId: 'r-mehta' });
    const initialPin = server.pin;
    await server.stop();
    server = await start(directory);
    assert.equal(server.pin, initialPin);
    assert.deepEqual(await request(server, 'ballots', 200, { code, candidateId: 'r-mehta' }), receipt);
    await request(server, 'ballots', 200, { code: secondCode, candidateId: 'm-nair' });
    await request(server, 'close', 200, { adminCode: server.adminCode });
    const record = await request(server, 'record', 200);
    const trust = await request(server, 'trust', 200);
    const { tally } = await request(server, 'tally', 200);
    assert.deepEqual(tally.map((row) => row.votes), [0, 1, 1]);

    for (const [name, value] of Object.entries({ trust, record, receipt })) {
      await writeFile(join(directory, `${name}.json`), JSON.stringify(value));
    }
    const verify = (pin) => spawnSync(process.execPath, [verifyScript, '--pin', pin, 'trust.json', 'record.json', 'receipt.json'],
      { cwd: directory, encoding: 'utf8', timeout: 4000 });
    const success = verify(server.pin);
    assert.equal(success.status, 0, success.stderr);
    assert.equal(JSON.parse(success.stdout).receipt.scope, 'final-record');
    assert.equal(verify('0'.repeat(64)).status, 1);
  } finally {
    await server?.stop();
    await rm(directory, { recursive: true, force: true });
  }
});

test('phase-policy demo serves pinned rules and certifies an offline-auditable record', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'swaraajya-phase-test-'));
  let server;
  try {
    server = await start(directory, ['--phase-policy']);
    const { receipt: openGroups, close: closeGroups } = await request(server, 'phase-policy', 200);
    assert.equal(openGroups.length, 10);
    assert.equal(closeGroups.length, 4);
    const { codes: [code] } = await request(server, 'codes', 200, { adminCode: server.adminCode, count: 1 });
    const receipt = await request(server, 'ballots', 200, { code, candidateId: 'i-shah' });
    assert.ok(openGroups.some((group) => group.every((id) => receipt.certificate.signatures.some((signature) => signature.id === id))));
    await request(server, 'close', 200, { adminCode: server.adminCode });
    const record = await request(server, 'record', 200);
    const trust = await request(server, 'trust', 200);
    for (const [name, value] of Object.entries({ trust, record, receipt })) {
      await writeFile(join(directory, `${name}.json`), JSON.stringify(value));
    }
    const offline = spawnSync(process.execPath, [verifyScript, '--pin', server.pin, 'trust.json', 'record.json', 'receipt.json'],
      { cwd: directory, encoding: 'utf8', timeout: 4000 });
    assert.equal(offline.status, 0, offline.stderr);
    assert.equal(JSON.parse(offline.stdout).total, 1);
  } finally {
    await server?.stop();
    await rm(directory, { recursive: true, force: true });
  }
});
