import { fork } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fourDomainPolicy } from '../phase-policy.mjs';
import { createKeys, prepareTrust, verifyRecord, VERSION } from '../protocol.mjs';
import { createElection, ElectionError, freshState } from './election.mjs';
import { jsonBody, send } from './http.mjs';
import { readJson, writeJson } from './storage.mjs';

const phaseMode = process.argv.includes('--phase-policy');
const folder = resolve(process.env.SWARAJYA_DATA_DIR ||
  (phaseMode ? '.swaraajya-demo/phase-policy' : '.swaraajya-demo'));
const port = Number(process.env.SWARAJYA_API_PORT || (phaseMode ? 4175 : 4174));
const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/lab.css', ['lab.css', 'text/css']],
  ['/lab.js', ['lab.js', 'text/javascript']],
]);
const server = createServer();
await new Promise((ready, reject) => {
  server.once('error', reject);
  server.listen(port, '127.0.0.1', ready);
});

const children = [];
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    for (const child of children) child.kill();
    server.close(() => process.exit());
  });
}

try {
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const trustFile = join(folder, 'trust.json');
  const stateFile = join(folder, 'state.json');
  const ids = ['witness-a', 'witness-b', 'witness-c', 'witness-d'];
  if (phaseMode) ids.push('witness-e', 'witness-f');

  function identity(directory, file, metadata) {
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    const path = join(directory, file);
    if (!existsSync(path)) writeJson(path, { ...metadata, ...createKeys() });
    return readJson(path);
  }

  const board = identity(folder, 'board.json', { adminCode: randomBytes(18).toString('base64url') });
  const witnesses = ids.map((id) => identity(join(folder, id), 'identity.json', { id }));
  if (!existsSync(trustFile) && existsSync(stateFile)) throw new Error('Restore the missing trust manifest before restart.');
  if (!existsSync(trustFile)) {
    writeJson(trustFile, {
      version: VERSION,
      electionId: `demo-${randomBytes(8).toString('hex')}`,
      title: 'Campus Sustainability Council',
      candidates: [
        { id: 'i-shah', name: 'Ira Shah' },
        { id: 'r-mehta', name: 'Rohan Mehta' },
        { id: 'm-nair', name: 'Meera Nair' },
      ],
      boardKey: board.publicKey,
      ...(phaseMode ? { phasePolicy: fourDomainPolicy(ids) } : { quorum: 3 }),
      witnesses: witnesses.map(({ id, publicKey }) => ({ id, publicKey })),
    });
  }
  const context = prepareTrust(readJson(trustFile));
  if (Boolean(context.policy) !== phaseMode || context.witnesses.size !== witnesses.length ||
      context.trust.boardKey !== board.publicKey ||
      witnesses.some(({ id, publicKey }) => !context.trust.witnesses.some((entry) => entry.id === id && entry.publicKey === publicKey))) {
    throw new Error('Stored identities do not match the pinned trust manifest.');
  }

  const witnessClients = await Promise.all(ids.map(async (id) => {
    const child = fork(fileURLToPath(new URL('./witness-process.mjs', import.meta.url)), [join(folder, id), trustFile]);
    children.push(child);
    const childPort = await new Promise((ready, reject) => {
      child.once('message', ready);
      child.once('error', reject);
      child.once('exit', () => reject(new Error(`${id} exited before startup`)));
    });
    async function request(path, payload) {
      const response = await fetch(`http://127.0.0.1:${childPort}${path}`, {
        signal: AbortSignal.timeout(1200),
        ...(payload && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
      });
      if (!response.ok) throw new Error(`${id} declined checkpoint`);
      return response.json();
    }
    return {
      head: () => request('/head'),
      cosign: (checkpoint, previousSize, proof) => request('/cosign', { checkpoint, previousSize, proof }),
    };
  }));

  const election = createElection({
    context, boardKey: board.privateKey, witnesses: witnessClients,
    initial: existsSync(stateFile) ? readJson(stateFile) : freshState(),
    persist: (state) => writeJson(stateFile, state),
  });

  function requireAdmin(value) {
    const expected = Buffer.from(board.adminCode);
    const provided = Buffer.from(typeof value === 'string' ? value : '');
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      throw new ElectionError(403, 'Enter the demo administrator code printed in the terminal.');
    }
  }

  server.on('request', async (request, response) => {
    try {
      const route = `${request.method} ${request.url}`;
      const asset = request.method === 'GET' && assets.get(request.url);
      if (asset) {
        const [file, type] = asset;
        const body = readFileSync(new URL(`../web/${file}`, import.meta.url));
        response.writeHead(200, {
          'Content-Type': `${type}; charset=utf-8`,
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
        });
        return response.end(body);
      }
      if (route === 'GET /api/election') return send(response, 200, { ...election.status(), trust: context.trust, fingerprint: context.fingerprint });
      if (route === 'GET /api/trust') return send(response, 200, context.trust);
      if (route === 'GET /api/phase-policy' && context.policy) {
        return send(response, 200, { receipt: context.policy.minimalReceipts(), close: context.policy.close });
      }
      if (route === 'GET /api/record') return send(response, 200, election.record());
      if (route === 'GET /api/tally') {
        const { tally, total } = verifyRecord(context, election.record());
        return send(response, 200, { tally, total });
      }
      if (route === 'POST /api/ballots') {
        const { code, candidateId } = await jsonBody(request);
        return send(response, 200, await election.cast(code, candidateId));
      }
      if (route === 'POST /api/codes') {
        const { adminCode, count } = await jsonBody(request);
        requireAdmin(adminCode);
        return send(response, 200, { codes: await election.issue(count) });
      }
      if (route === 'POST /api/close') {
        const { adminCode } = await jsonBody(request);
        requireAdmin(adminCode);
        await election.close();
        return send(response, 200, election.status());
      }
      return send(response, 404, { error: 'Unknown election route.' });
    } catch (error) {
      if (!error.status) console.error(error);
      return send(response, error.status ?? 500, { error: error.status ? error.message : 'Election service error.' });
    }
  });

  console.log(`Election Audit Lab: http://127.0.0.1:${server.address().port}\nDemo administrator code: ${board.adminCode}\nTrust fingerprint: ${context.fingerprint}`);
} catch (error) {
  for (const child of children) child.kill();
  server.close();
  throw error;
}
