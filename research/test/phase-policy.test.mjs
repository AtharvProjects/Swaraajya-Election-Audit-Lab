import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ballotCommitment, createKeys, prepareTrust, signWitness, VERSION, verifyCertificate, verifyReceiptAgainstRecord } from '../protocol.mjs';
import { compilePhasePolicy, fourDomainPolicy } from '../phase-policy.mjs';
import { createElection } from '../server/election.mjs';
import { createWitness } from '../server/witness.mjs';
import { ballotTree, checkpointFor, openings } from '../scenarios.mjs';

const ids = ['a', 'b', 'c', 'd', 'e', 'f'];

function setup() {
  const board = createKeys();
  const identities = ids.map((id) => ({ id, ...createKeys() }));
  const trust = {
    version: VERSION, electionId: 'four-domain-council', title: 'Synthetic council',
    candidates: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
    boardKey: board.publicKey,
    witnesses: identities.map(({ id, publicKey }) => ({ id, publicKey })),
    phasePolicy: fourDomainPolicy(ids),
  };
  return { trust, context: prepareTrust(trust), boardKey: board.privateKey, identities };
}

test('receipt and close policies distinguish the same signer group', () => {
  const { context, boardKey, identities } = setup();
  const tree = ballotTree(context, openings(1));
  for (const phase of ['open', 'closed']) {
    const checkpoint = checkpointFor(context, boardKey, tree, phase);
    const signatures = identities.filter(({ id }) => ['a', 'd', 'e'].includes(id))
      .map(({ id, privateKey }) => signWitness(checkpoint, id, privateKey));
    assert.equal(verifyCertificate(context, { checkpoint, signatures }), phase === 'open');
  }
  assert.equal(context.policy.close.length, 4);
  assert.deepEqual(context.policy.minimalReceipts().map((quorum) => quorum.length), Array(10).fill(3));
});

test('infeasible close requirements emit witnessed fault-model counterexamples', () => {
  const names = ['a', 'b', 'c'];
  const domains = names.map((id) => [id]);
  assert.throws(() => compilePhasePolicy(names, { corrupt: domains, closeUnavailable: domains }), (error) => {
    const { left, right, corrupt } = error.counterexample;
    assert.ok(left.every((id) => !right.includes(id) || corrupt.includes(id)));
    return true;
  });
  assert.throws(() => compilePhasePolicy(names, { corrupt: [['unknown']], closeUnavailable: [[]] }), /Unknown/);
});

test('phase manifest binding is stable under reordering and changes with the allowed close outages', () => {
  const { trust, context } = setup();
  const equivalent = {
    corrupt: [...trust.phasePolicy.corrupt].reverse(),
    closeUnavailable: [...trust.phasePolicy.closeUnavailable].reverse(),
  };
  assert.equal(prepareTrust({ ...trust, phasePolicy: equivalent }).fingerprint, context.fingerprint);
  assert.notEqual(prepareTrust({ ...trust, phasePolicy: { ...equivalent, closeUnavailable: [[]] } }).fingerprint, context.fingerprint);
  assert.throws(() => prepareTrust({ ...trust, quorum: 4 }), /manifest/);
});

test('two incompatible open proofs can verify while no allowed close can extend both', () => {
  const { context, boardKey, identities } = setup();
  const trees = [ballotTree(context, openings(1, 'first')), ballotTree(context, openings(1, 'second'))];
  const witnesses = identities.map(({ id, privateKey }) => createWitness(context, id, privateKey));
  for (const [index, group] of [[0, [0, 3, 4]], [1, [1, 3, 5]]]) {
    const checkpoint = checkpointFor(context, boardKey, trees[index]);
    const signatures = group.map((id) => id === 3
      ? signWitness(checkpoint, identities[id].id, identities[id].privateKey)
      : witnesses[id].cosign(checkpoint, 0, []));
    assert.ok(verifyCertificate(context, { checkpoint, signatures }));
  }
  for (const tree of trees) {
    const checkpoint = checkpointFor(context, boardKey, tree, 'closed');
    const signatures = witnesses.flatMap((witness, index) => {
      const head = witness.head();
      try {
        return [index === 3 ? signWitness(checkpoint, identities[index].id, identities[index].privateKey)
          : witness.cosign(checkpoint, head?.size ?? 0, tree.consistency(head?.size ?? 0))];
      } catch {
        return [];
      }
    });
    assert.equal(verifyCertificate(context, { checkpoint, signatures }), false);
  }
});

test('collector skips obsolete queued checkpoints and catches up delayed witnesses for close', async () => {
  const { context, boardKey, identities } = setup();
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const delayed = new Set(['b', 'c', 'f']);
  const attempts = new Map(ids.map((id) => [id, []]));
  const witnesses = identities.map(({ id, privateKey }) => {
    const signer = createWitness(context, id, privateKey);
    return {
      head: signer.head,
      async cosign(checkpoint, previousSize, proof) {
        attempts.get(id).push([checkpoint.phase, checkpoint.size]);
        if (delayed.has(id)) await gate;
        return signer.cosign(checkpoint, previousSize, proof);
      },
    };
  });
  const election = createElection({ context, boardKey, witnesses });
  const codes = await election.issue(3);
  const receipts = [];
  for (const code of codes) receipts.push(await election.cast(code, 'a'));
  const closing = election.close();
  await new Promise((resolve) => setImmediate(resolve));
  release();
  await closing;
  const record = election.record();
  for (const [index, receipt] of receipts.entries()) {
    assert.equal(verifyReceiptAgainstRecord(context, receipt, record).index, index);
    assert.equal(receipt.certificate.signatures.length, 3);
    assert.equal(receipt.commitment, ballotCommitment(context.fingerprint, 'a', record.ballots[index].nonce));
  }
  assert.deepEqual(attempts.get('f'), [['open', 1], ['closed', 3]]);
});
