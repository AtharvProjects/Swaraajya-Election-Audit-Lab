import { MerkleTree, sha256 } from './merkle.mjs';
import { ballotCommitment, createKeys, prepareTrust, signCheckpoint, VERSION } from './protocol.mjs';
import { createWitness } from './server/witness.mjs';

export function scenario(quorum = 3) {
  const board = createKeys();
  const identities = ['a', 'b', 'c', 'd'].map((id) => ({ id, ...createKeys() }));
  const context = prepareTrust({
    version: VERSION,
    electionId: 'synthetic-council',
    title: 'Synthetic Council',
    candidates: [{ id: 'a', name: 'Candidate A' }, { id: 'b', name: 'Candidate B' }],
    boardKey: board.publicKey,
    witnesses: identities.map(({ id, publicKey }) => ({ id, publicKey })),
    quorum,
  });
  return { context, boardKey: board.privateKey, identities };
}

export function openings(count, group = 'main') {
  return Array.from({ length: count }, (_, i) => ({
    candidateId: i % 2 === 0 ? 'a' : 'b',
    nonce: sha256(`benchmark-only:${group}:${i}`),
  }));
}

export const ballotTree = (context, ballots) => new MerkleTree(ballots.map(({ candidateId, nonce }) =>
  ballotCommitment(context.fingerprint, candidateId, nonce)));

export const checkpointFor = (context, boardKey, tree, phase = 'open') =>
  signCheckpoint(context, tree.size, tree.root(), phase, boardKey);

export const witnessesFor = ({ context, identities }) =>
  identities.map(({ id, privateKey }) => createWitness(context, id, privateKey));

export function subsets(items, size) {
  if (size === 0) return [[]];
  if (!items.length) return [];
  const [first, ...rest] = items;
  return [...subsets(rest, size - 1).map((tail) => [first, ...tail]), ...subsets(rest, size)];
}
