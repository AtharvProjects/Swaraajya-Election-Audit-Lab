import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { prepareTrust } from '../protocol.mjs';
import { jsonBody, send } from './http.mjs';
import { readJson, writeJson } from './storage.mjs';
import { createWitness } from './witness.mjs';

const [folder, trustFile] = process.argv.slice(2);
const { id, privateKey } = readJson(join(folder, 'identity.json'));
const context = prepareTrust(readJson(trustFile));
const headFile = join(folder, 'head.json');
const witness = createWitness(context, id, privateKey, {
  initial: existsSync(headFile) ? readJson(headFile) : null,
  persist: (head) => writeJson(headFile, head),
});

const server = createServer(async (request, response) => {
  try {
    if (request.method === 'GET' && request.url === '/head') return send(response, 200, witness.head());
    if (request.method === 'POST' && request.url === '/cosign') {
      const { checkpoint, previousSize, proof } = await jsonBody(request);
      return send(response, 200, witness.cosign(checkpoint, previousSize, proof));
    }
    return send(response, 404, { error: 'Unknown witness route.' });
  } catch (error) {
    return send(response, error.status ?? 409, { error: error.message });
  }
});

server.listen(0, '127.0.0.1', () => process.send?.(server.address().port));
process.on('disconnect', () => server.close());
