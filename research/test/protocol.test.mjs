import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { EMPTY_ROOT, MerkleTree, sha256, verifyConsistency, verifyInclusion } from '../merkle.mjs';
import { createElection } from '../server/election.mjs';
import { createWitness } from '../server/witness.mjs';
import { ballotCommitment, prepareTrust, signWitness, verifyCertificate, verifyReceipt, verifyReceiptAgainstRecord, verifyRecord, VERSION } from '../protocol.mjs';
import { ballotTree, checkpointFor, openings, scenario, witnessesFor } from '../scenarios.mjs';

const hash = (...parts) => createHash('sha256').update(Buffer.concat(parts)).digest();
function referenceRoot(leaves) {
  if (leaves.length === 0) return hash();
  if (leaves.length === 1) return hash(Buffer.of(0), Buffer.from(leaves[0], 'hex'));
  const split = 2 ** Math.floor(Math.log2(leaves.length - 1));
  return hash(Buffer.of(1), referenceRoot(leaves.slice(0, split)), referenceRoot(leaves.slice(split)));
}

test('RFC 9162 tree shape, inclusion, consistency, and malformed paths', () => {
  const commitments = Array.from({ length: 65 }, (_, i) => sha256(String(i)));
  const tree = new MerkleTree(commitments);
  for (let size = 0; size <= tree.size; size++) {
    const root = referenceRoot(commitments.slice(0, size)).toString('hex');
    assert.equal(tree.root(size), root);
    for (let old = 0; old <= size; old++) {
      const proof = tree.consistency(old, size);
      assert.equal(verifyConsistency(old, size, tree.root(old), root, proof), true);
      assert.equal(verifyConsistency(old, size, tree.root(old), root, [...proof, EMPTY_ROOT]), false);
      if (proof.length) assert.equal(verifyConsistency(old, size, tree.root(old), root, proof.slice(1)), false);
    }
    for (let index = 0; index < size; index++) {
      const proof = tree.inclusion(index, size);
      assert.equal(verifyInclusion(commitments[index], index, size, root, proof), true);
      assert.equal(verifyInclusion(EMPTY_ROOT, index, size, root, proof), false);
      assert.equal(verifyInclusion(commitments[index], index, size, root, [...proof, EMPTY_ROOT]), false);
    }
  }
});

test('a durable honest witness rejects forks, shrinking history and reopening', () => {
  const { context, boardKey, identities } = scenario();
  const { id, privateKey } = identities[0];
  const main = ballotTree(context, openings(3));
  const open = checkpointFor(context, boardKey, main);
  const close = checkpointFor(context, boardKey, main, 'closed');
  let stored;
  const first = createWitness(context, id, privateKey, { persist: (head) => { stored = head; } });
  first.cosign(open, 0, []);
  const restored = createWitness(context, id, privateKey, { initial: stored });
  assert.throws(() => restored.cosign(checkpointFor(context, boardKey, ballotTree(context, openings(3, 'fork'))), 3, []), /extend/);
  assert.throws(() => restored.cosign(checkpointFor(context, boardKey, ballotTree(context, openings(2))), 3, []), /extend/);
  assert.throws(() => restored.cosign(close, 0, []), /moved/);
  const signed = restored.cosign(close, 3, []);
  assert.deepEqual(restored.cosign(close, 3, []), signed);
  assert.throws(() => restored.cosign(open, 3, []), /final checkpoint/);
});

test('receipt is withheld without quorum, and the pending cast resumes with the same receipt', async () => {
  const setup = scenario();
  const witnesses = witnessesFor(setup);
  const active = witnesses.slice(0, 2);
  let stored;
  const create = (initial) => createElection({ ...setup, witnesses: active, initial, persist: (state) => { stored = structuredClone(state); } });
  let election = create();
  const [code, secondCode] = await election.issue(2);
  await assert.rejects(() => election.cast(code, 'a'), { status: 503 });
  assert.deepEqual(election.status(), { phase: 'open', accepted: 0, pending: true });
  assert.throws(() => election.record(), { status: 409 });
  election = create(stored);
  active.push(witnesses[2]);
  const [first, retry] = await Promise.all([election.cast(code, 'a'), election.cast(code, 'a')]);
  assert.deepEqual(first, retry);
  assert.ok(verifyReceipt(setup.context, first));
  await assert.rejects(() => election.cast(code, 'b'), { status: 409 });
  const second = await election.cast(secondCode, 'b');
  assert.equal(second.index, 1);
  await election.close();
  await election.close();
  assert.deepEqual(election.status(), { phase: 'closed', accepted: 2, pending: false });
  assert.deepEqual(await election.cast(code, 'a'), first);
  const record = election.record();
  assert.deepEqual(verifyRecord(setup.context, record).tally.map(({ votes }) => votes), [1, 1]);
  assert.equal(verifyReceiptAgainstRecord(setup.context, first, record).index, 0);
});

test('tampering and signature substitution fail offline verification', async () => {
  const setup = scenario();
  const election = createElection({ ...setup, witnesses: witnessesFor(setup) });
  const [code] = await election.issue(1);
  const receipt = await election.cast(code, 'b');
  await election.close();
  const record = election.record();
  const { context } = setup;
  for (const mutate of [
    (copy) => { copy.ballots.length = 0; },
    (copy) => { copy.ballots[0].candidateId = 'a'; },
    (copy) => { copy.ballots[0].nonce = EMPTY_ROOT; },
    (copy) => { copy.certificate.checkpoint.phase = 'open'; },
    (copy) => { copy.certificate.signatures = Array(3).fill(copy.certificate.signatures[0]); },
    (copy) => { copy.certificate.signatures[0].id = 'unknown'; },
  ]) {
    const copy = structuredClone(record);
    mutate(copy);
    assert.throws(() => verifyRecord(context, copy));
  }
  assert.equal(verifyReceipt(context, { ...receipt, index: 1 }), false);
  assert.equal(verifyReceipt(context, { ...receipt, commitment: EMPTY_ROOT }), false);
  assert.throws(() => verifyRecord(prepareTrust({ ...context.trust, title: 'Replacement manifest' }), record));
  assert.deepEqual(Object.keys(record.ballots[0]).sort(), ['candidateId', 'nonce']);
  assert.ok(!JSON.stringify(record).includes(code));
});

test('a board-only receipt verifies at issuance but exposes a later incompatible final view', () => {
  const { context, boardKey } = scenario(0);
  const ballots = openings(2);
  const tree = ballotTree(context, ballots);
  const receipt = {
    version: VERSION, index: 1, proof: tree.inclusion(1),
    commitment: ballotCommitment(context.fingerprint, ballots[1].candidateId, ballots[1].nonce),
    certificate: { checkpoint: checkpointFor(context, boardKey, tree), signatures: [] },
  };
  const shortened = ballots.slice(0, 1);
  const record = {
    version: VERSION, ballots: shortened,
    certificate: { checkpoint: checkpointFor(context, boardKey, ballotTree(context, shortened), 'closed'), signatures: [] },
  };
  assert.equal(verifyReceipt(context, receipt), true);
  assert.equal(verifyRecord(context, record).total, 1);
  assert.throws(() => verifyReceiptAgainstRecord(context, receipt, record), /does not extend/);
});

test('a corrupt witness cannot produce an incompatible 3-of-4 certificate', () => {
  const setup = scenario();
  const { context, identities, boardKey } = setup;
  const witnesses = witnessesFor(setup);
  const main = checkpointFor(context, boardKey, ballotTree(context, openings(1)));
  const fork = checkpointFor(context, boardKey, ballotTree(context, openings(1, 'fork')));
  const signatureA = witnesses.slice(0, 3).map((witness) => witness.cosign(main, 0, []));
  const signatureB = [signWitness(fork, identities[0].id, identities[0].privateKey), witnesses[3].cosign(fork, 0, [])];
  assert.throws(() => witnesses[1].cosign(fork, 1, []), /extend/);
  assert.ok(verifyCertificate(context, { checkpoint: main, signatures: signatureA }));
  assert.equal(verifyCertificate(context, { checkpoint: fork, signatures: signatureB }), false);
});

test('an empty election can close and insufficient witnesses delay final publication', async () => {
  const setup = scenario();
  const witnesses = witnessesFor(setup);
  const active = witnesses.slice(0, 2);
  const election = createElection({ ...setup, witnesses: active });
  await assert.rejects(() => election.close(), { status: 503 });
  assert.equal(election.status().phase, 'closing');
  await assert.rejects(() => election.issue(1), { status: 409 });
  assert.throws(() => election.record(), { status: 409 });
  active.push(witnesses[2]);
  await election.close();
  assert.equal(verifyRecord(setup.context, election.record()).total, 0);
});
