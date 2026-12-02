import { cpus, platform, release, arch } from 'node:os';
import { performance } from 'node:perf_hooks';
import { ballotCommitment, signWitness, verifyCertificate, verifyCheckpoint, verifyReceipt, verifyRecord, VERSION } from './protocol.mjs';
import { MerkleTree } from './merkle.mjs';
import { certify } from './server/election.mjs';
import { ballotTree, checkpointFor, openings, scenario, subsets, witnessesFor } from './scenarios.mjs';

function proofTrials(quorum, faults, target) {
  const setup = scenario(quorum);
  const { context, boardKey, identities } = setup;
  const first = ballotTree(context, openings(3));
  const second = target === 'fork' ? ballotTree(context, openings(3, 'fork')) : ballotTree(context, openings(2));
  const checkpointA = checkpointFor(context, boardKey, first);
  const checkpointB = checkpointFor(context, boardKey, second, 'closed');
  const ids = identities.map((_, index) => index);
  const quorums = subsets(ids, quorum);
  let patterns = 0;
  let bothVerify = 0;
  for (const corrupted of subsets(ids, faults)) {
    for (const firstGroup of quorums) {
      for (const secondGroup of quorums) {
        const witnesses = witnessesFor(setup);
        const signaturesA = firstGroup.map((id) =>
          witnesses[id].cosign(checkpointA, 0, []));
        const signaturesB = [];
        for (const index of secondGroup) {
          const { id, privateKey } = identities[index];
          if (corrupted.includes(index)) {
            signaturesB.push(signWitness(checkpointB, id, privateKey));
            continue;
          }
          const witness = witnesses[index];
          const oldSize = witness.head()?.size ?? 0;
          try {
            signaturesB.push(witness.cosign(checkpointB, oldSize,
              oldSize <= second.size ? second.consistency(oldSize) : []));
          } catch {
            // An honest witness rejects an incompatible or shortened history.
          }
        }
        patterns += 1;
        bothVerify += Number(verifyCertificate(context, { checkpoint: checkpointA, signatures: signaturesA }) &&
          verifyCertificate(context, { checkpoint: checkpointB, signatures: signaturesB }));
      }
    }
  }
  return { quorum, faults, target, patterns, bothVerify };
}

async function availability() {
  const cases = [];
  for (const quorum of [0, 2, 3, 4]) {
    const setup = scenario(quorum);
    const tree = ballotTree(setup.context, openings(1));
    const checkpoint = checkpointFor(setup.context, setup.boardKey, tree);
    for (let offline = 0; offline <= 4; offline++) {
      const patterns = subsets([0, 1, 2, 3], offline);
      let certified = 0;
      for (const unavailable of patterns) {
        const witnesses = witnessesFor(setup).filter((_, index) => !unavailable.includes(index));
        try {
          await certify(setup.context, tree, checkpoint, witnesses);
          certified += 1;
        } catch (error) {
          if (error.status !== 503) throw error;
        }
      }
      cases.push({ quorum, offline, patterns: patterns.length, certified });
    }
  }
  return cases;
}

const quantile = (samples, fraction) => {
  const ordered = [...samples].sort((a, b) => a - b);
  return Number(ordered[Math.ceil(ordered.length * fraction) - 1].toFixed(3));
};

async function measure(policy, count, runs) {
  const quorum = policy === 'board-only' ? 0 : 3;
  const setup = scenario(quorum);
  const { context, boardKey } = setup;
  const ballots = openings(count);
  const metrics = { cast: [], close: [], verify: [] };
  let receiptBytes = 0;
  let recordBytes = 0;
  let maxProofHashes = 0;
  for (let repetition = -1; repetition < runs; repetition++) {
    const witnesses = witnessesFor(setup);
    const tree = new MerkleTree();
    let sampleReceipt;
    for (const [index, { candidateId, nonce }] of ballots.entries()) {
      const start = performance.now();
      const commitment = ballotCommitment(context.fingerprint, candidateId, nonce);
      tree.append(commitment);
      const checkpoint = checkpointFor(context, boardKey, tree);
      const certificate = policy === 'close-only'
        ? { checkpoint, signatures: [] }
        : await certify(context, tree, checkpoint, witnesses);
      if (policy === 'close-only' && !verifyCheckpoint(context, checkpoint)) throw new Error('Invalid board signature');
      const proof = tree.inclusion(index);
      sampleReceipt = { version: VERSION, commitment, index, certificate, proof };
      if (repetition >= 0) metrics.cast.push(performance.now() - start);
      maxProofHashes = Math.max(maxProofHashes, proof.length);
    }
    const startClose = performance.now();
    const certificate = await certify(context, tree, checkpointFor(context, boardKey, tree, 'closed'), witnesses);
    if (repetition >= 0) metrics.close.push(performance.now() - startClose);
    const record = { version: VERSION, certificate, ballots };
    const startVerify = performance.now();
    const verified = verifyRecord(context, record);
    if (verified.total !== count || verified.tally[0].votes !== Math.ceil(count / 2)) throw new Error('Unexpected tally');
    if (repetition >= 0) metrics.verify.push(performance.now() - startVerify);
    if (verifyReceipt(context, sampleReceipt) !== (policy !== 'close-only')) throw new Error('Unexpected receipt policy');
    receiptBytes = Buffer.byteLength(JSON.stringify(sampleReceipt));
    recordBytes = Buffer.byteLength(JSON.stringify(record));
  }
  return {
    policy, ballots: count, repetitions: runs,
    castMedianMs: quantile(metrics.cast, 0.5), castP95Ms: quantile(metrics.cast, 0.95),
    closeMedianMs: quantile(metrics.close, 0.5), verifyMedianMs: quantile(metrics.verify, 0.5),
    finalCastReceiptBytes: receiptBytes, finalRecordBytes: recordBytes, maxProofHashes,
  };
}

const results = {
  environment: { node: process.version, platform: platform(), release: release(), arch: arch(), cpu: cpus()[0]?.model },
  methodology: {
    latency: 'Sequential in-process microbenchmark with four in-memory witnesses and one discarded warm-up per cell.',
    policies: ['board-only', 'close-only', 'cast-and-close'],
    ballotCounts: [100, 1000, 5000],
    repetitions: 5,
  },
  performance: [],
  incompatibleViews: [],
  availability: await availability(),
};

for (const quorum of [0, 2, 3, 4]) {
  for (const faults of [0, 1, 2]) {
    for (const target of ['fork', 'omit-tail']) results.incompatibleViews.push(proofTrials(quorum, faults, target));
  }
}
for (const count of results.methodology.ballotCounts) {
  for (const policy of results.methodology.policies) {
    results.performance.push(await measure(policy, count, results.methodology.repetitions));
  }
}
console.log(JSON.stringify(results, null, 2));
