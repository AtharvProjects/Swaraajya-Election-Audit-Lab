import { cpus, platform, release, arch } from 'node:os';
import { performance } from 'node:perf_hooks';
import { setTimeout } from 'node:timers/promises';
import { compilePhasePolicy, fourDomainPolicy } from './phase-policy.mjs';
import { modelCheck } from './phase-modelcheck.mjs';
import { createKeys, prepareTrust, VERSION } from './protocol.mjs';
import { ballotTree, checkpointFor, openings } from './scenarios.mjs';
import { certify } from './server/election.mjs';
import { createWitness } from './server/witness.mjs';

const range = (count) => Array.from({ length: count }, (_, index) => index);
const names = (count) => range(count).map((index) => String.fromCharCode(97 + index));
const round = (value) => Number(value.toFixed(3));

function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function topology(sizes, base, name) {
  const ids = names(base.length);
  let offset = 0;
  const domains = sizes.map((size) => {
    const members = ids.slice(offset, offset + size);
    offset += size;
    return members;
  });
  return { name, ids, domains, base };
}

function chosenThresholds(size, worstCorrupt) {
  const policies = [];
  for (let close = 1; close <= size; close++) {
    for (let receipt = 1; receipt <= size; receipt++) {
      if (2 * close > size + worstCorrupt && receipt + close > size + worstCorrupt) {
        policies.push({ receipt, close });
      }
    }
  }
  return policies.filter((a) => !policies.some((b) => a !== b && b.receipt <= a.receipt && b.close <= a.close));
}

function kth(samples, percentile) {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  return round(sorted[Math.ceil(sorted.length * percentile) - 1]);
}

function stats(samples, deadline) {
  const finite = samples.filter(Number.isFinite);
  return {
    trials: samples.length,
    complete: finite.length,
    byDeadline: samples.filter((value) => value <= deadline).length,
    medianMsOnCompletion: kth(finite, 0.5),
    p95MsOnCompletion: kth(finite, 0.95),
  };
}

function quorumTime(rule, vector, indices) {
  if (Number.isInteger(rule)) return [...vector].sort((a, b) => a - b)[rule - 1];
  return Math.min(...rule.map((group) => Math.max(...group.map((id) => vector[indices.get(id)]))));
}

function evaluate(profile) {
  const { ids, domains, base } = profile;
  const compiled = compilePhasePolicy(ids, { corrupt: domains, closeUnavailable: domains });
  const indices = new Map(ids.map((id, index) => [id, index]));
  const receiptSets = compiled.minimalReceipts();
  const policies = [
    { name: 'compiled', receipt: receiptSets, close: compiled.close },
    { name: 'symmetric-survivors', receipt: compiled.close, close: compiled.close },
    ...chosenThresholds(ids.length, Math.max(...domains.map(({ length }) => length))).map(({ receipt, close }) => ({
      name: `count-${receipt}-${close}`, receipt, close,
    })),
  ];
  const time = (rule, vector) => quorumTime(rule, vector, indices);
  const result = [];
  for (const regime of ['all-up', 'one-domain-offline', 'two-domains-offline']) {
    const observations = new Map(policies.map(({ name }) => [name, { receipt: [], close: [] }]));
    const random = rng(63025);
    const nTrials = 3000;
    for (let iteration = 0; iteration < nTrials; iteration++) {
      const first = iteration % domains.length;
      const second = (first + 1 + Math.floor(iteration / domains.length) % (domains.length - 1)) % domains.length;
      const vector = [...base];
      for (const [index, domain] of domains.entries()) {
        const offline = (regime !== 'all-up' && index === first) ||
          (regime === 'two-domains-offline' && index === second);
        const shared = 10 * random() + (random() < 0.08 ? 50 : 0);
        for (const id of domain) {
          const position = indices.get(id);
          vector[position] = offline ? Infinity : vector[position] + shared + 6 * random();
        }
      }
      for (const policy of policies) {
        for (const phase of ['receipt', 'close']) {
          observations.get(policy.name)[phase].push(time(policy[phase], vector));
        }
      }
    }
    for (const [name, observed] of observations) {
      result.push({ regime, policy: name, receipt: stats(observed.receipt, 60), close: stats(observed.close, 180) });
    }
  }
  const outageSurvivors = domains.map((offline) => ids.map((id) => offline.includes(id) ? Infinity : 0));
  return {
    name: profile.name, domains, baseDelayMs: base, receiptSets, closeSets: compiled.close,
    guarantees: policies.map(({ name, close }) => ({
      policy: name, domainOutagesWithCloseQuorum: outageSurvivors.filter((vector) => Number.isFinite(time(close, vector))).length,
    })),
    observations: result,
  };
}

function permutations(values) {
  if (values.length === 1) return [values];
  return values.flatMap((value, index) =>
    permutations(values.filter((_, position) => position !== index)).map((rest) => [value, ...rest]));
}

function azureSensitivity() {
  const rttMs = { 'North Europe': 17, 'UK South': 11, 'France Central': 13,
    'East US': 85, 'Central India': 140, 'Australia East': 265 };
  const ids = names(6);
  const indices = new Map(ids.map((id, index) => [id, index]));
  const { close, minimalReceipts } = compilePhasePolicy(ids, fourDomainPolicy(ids));
  const receipts = minimalReceipts();
  const placements = permutations(Object.values(rttMs));
  const pairs = placements.map((placement) => {
    const vector = placement.map((rtt) => 2 * rtt);
    return { compiled: quorumTime(receipts, vector, indices), symmetric: quorumTime(close, vector, indices) };
  });
  return {
    source: 'https://learn.microsoft.com/en-us/azure/networking/azure-network-latency',
    snapshotWindowEnd: '2026-07-30',
    sourceRegion: 'West Europe',
    rttMs,
    method: 'All assignments of six regions to the 3/1/1/1 logical witness slots. Each decision delay is modeled as two published P50 RTTs per responding witness. All links are available.',
    placements: pairs.length,
    compiledFaster: pairs.filter(({ compiled, symmetric }) => compiled < symmetric).length,
    compiledMedianMs: kth(pairs.map(({ compiled }) => compiled), 0.5),
    symmetricMedianMs: kth(pairs.map(({ symmetric }) => symmetric), 0.5),
  };
}

async function timedCollector() {
  const ids = names(6);
  const board = createKeys();
  const witnesses = ids.map((id) => ({ id, ...createKeys() }));
  const context = prepareTrust({
    version: VERSION, electionId: 'timed-test', title: 'Timed collector experiment',
    candidates: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
    boardKey: board.publicKey, witnesses: witnesses.map(({ id, publicKey }) => ({ id, publicKey })),
    phasePolicy: fourDomainPolicy(ids),
  });
  const tree = ballotTree(context, openings(1));
  const delays = [12, 65, 72, 13, 15, 76];
  const records = { open: [], closed: [] };
  for (let iteration = -1; iteration < 20; iteration++) {
    for (const phase of (iteration % 2 === 0 ? ['closed', 'open'] : ['open', 'closed'])) {
      const pending = [];
      const clients = witnesses.map(({ id, privateKey }, index) => {
        const witness = createWitness(context, id, privateKey);
        return {
          head: witness.head,
          cosign(checkpoint, previousSize, proof) {
            const work = setTimeout(delays[index]).then(() => witness.cosign(checkpoint, previousSize, proof));
            pending.push(work);
            return work;
          },
        };
      });
      const checkpoint = checkpointFor(context, board.privateKey, tree, phase);
      const start = performance.now();
      const { signatures } = await certify(context, tree, checkpoint, clients);
      if (iteration >= 0) records[phase].push({ ms: round(performance.now() - start), signatures: signatures.length });
      await Promise.all(pending);
    }
  }
  return { delays, repetitions: 20, results: Object.fromEntries(Object.entries(records).map(([phase, data]) =>
    [phase, { ...stats(data.map(({ ms }) => ms), phase === 'open' ? 60 : 180), samples: data }])) };
}

const profiles = [
  topology([2, 2, 2, 2], [24, 31, 29, 33, 24, 38, 34, 30], 'balanced-2-2-2-2'),
  topology([3, 1, 1, 1], [14, 100, 105, 17, 19, 105], 'heterogeneous-3-1-1-1'),
  topology([4, 2, 2, 1, 1], [15, 68, 92, 110, 22, 65, 21, 71, 18, 95], 'heterogeneous-4-2-2-1-1'),
];

const results = {
  environment: { node: process.version, platform: platform(), release: release(), arch: arch(), cpu: cpus()[0]?.model },
  modelCheck: modelCheck(),
  assumptions: {
    trialsPerTopologyRegime: 3000, seed: 63025, receiptDeadlineMs: 60, closeDeadlineMs: 180,
    delay: 'Base plus uniform witness [0,6) and shared domain [0,10) jitter, with a shared 50 ms delay with probability 0.08.',
    outages: 'Cyclic single-domain and balanced ordered domain-pair placements. Unavailable witnesses never respond.',
  },
  profiles: profiles.map(evaluate),
  azureSensitivity: azureSensitivity(),
  collector: await timedCollector(),
};

console.log(JSON.stringify(results, null, 2));
