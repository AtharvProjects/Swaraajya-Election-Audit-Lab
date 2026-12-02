import { collectPhaseCertificate } from './phase-collector.mjs';
import { randomBytes } from 'node:crypto';
import { MerkleTree, sha256 } from '../merkle.mjs';
import { ballotCommitment, MAX_BALLOTS, signCheckpoint, verifyCertificate, verifyWitness, VERSION } from '../protocol.mjs';

export const freshState = () => ({ ballots: [], tokens: {}, pending: null, final: null });
const secret = () => randomBytes(24).toString('base64url');
const tokenDigest = (token) => sha256('swaraajya-demo-token/v1:', token);

export class ElectionError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function certify(context, tree, checkpoint, witnesses) {
  const unavailable = () => new ElectionError(503, 'Witness quorum is unavailable. Retry the pending operation when the witnesses return.');
  async function request(witness) {
    const head = await witness.head();
    const previousSize = head?.size ?? 0;
    return witness.cosign(checkpoint, previousSize, tree.consistency(previousSize, checkpoint.size));
  }
  if (context.policy) {
    try {
      const certificate = await collectPhaseCertificate(context, checkpoint, witnesses, request);
      if (!verifyCertificate(context, certificate)) throw unavailable();
      return certificate;
    } catch {
      throw unavailable();
    }
  }
  const signatures = [];
  if (context.trust.quorum > 0) {
    const attempts = await Promise.allSettled(witnesses.map(request));
    const seen = new Set();
    for (const attempt of attempts) {
      if (attempt.status === 'fulfilled' && verifyWitness(context, checkpoint, attempt.value) && !seen.has(attempt.value.id)) {
        signatures.push(attempt.value);
        seen.add(attempt.value.id);
      }
    }
  }
  const certificate = { checkpoint, signatures };
  if (!verifyCertificate(context, certificate)) {
    throw unavailable();
  }
  return certificate;
}

export function createElection({ context, boardKey, witnesses, initial = freshState(), persist = () => {} }) {
  let state = initial;
  const tree = new MerkleTree(state.ballots.map((ballot) =>
    ballotCommitment(context.fingerprint, ballot.candidateId, ballot.nonce)));
  let queue = Promise.resolve();

  function serialize(action) {
    const result = queue.then(action);
    queue = result.catch(() => {});
    return result;
  }

  function save(next) {
    persist(next);
    state = next;
  }

  function receipt(ballot, index) {
    const commitment = ballotCommitment(context.fingerprint, ballot.candidateId, ballot.nonce);
    const certificate = ballot.certificate;
    return { version: VERSION, commitment, index, certificate, proof: tree.inclusion(index, certificate.checkpoint.size) };
  }

  async function finishPending() {
    if (!state.pending) return;
    const { phase, size } = state.pending;
    const checkpoint = signCheckpoint(context, size, tree.root(size), phase, boardKey);
    const certificate = await certify(context, tree, checkpoint, witnesses);
    if (phase === 'closed') {
      save({ ...state, final: certificate, pending: null });
    } else {
      const ballots = [...state.ballots];
      ballots[size - 1] = { ...ballots[size - 1], certificate };
      save({ ...state, ballots, pending: null });
    }
  }

  return {
    status: () => ({
      phase: state.final ? 'closed' : state.pending?.phase === 'closed' ? 'closing' : 'open',
      accepted: state.ballots.length - Number(state.pending?.phase === 'open'),
      pending: Boolean(state.pending),
    }),
    issue(count) {
      return serialize(() => {
        if (state.final || state.pending?.phase === 'closed') throw new ElectionError(409, 'The election is closing or closed.');
        if (!Number.isInteger(count) || count < 1 || count > 20) throw new ElectionError(400, 'Request 1 to 20 demo codes.');
        if (Object.keys(state.tokens).length + count > MAX_BALLOTS) throw new ElectionError(409, 'All demo codes have been issued.');
        const codes = Array.from({ length: count }, secret);
        const tokens = { ...state.tokens, ...Object.fromEntries(codes.map((code) => [tokenDigest(code), null])) };
        save({ ...state, tokens });
        return codes;
      });
    },
    cast(token, candidateId) {
      return serialize(async () => {
        if (typeof token !== 'string' || !/^[\w-]{32}$/.test(token) ||
            !context.trust.candidates.some(({ id }) => id === candidateId)) {
          throw new ElectionError(400, 'Enter a valid demo code and select a candidate.');
        }
        const digest = tokenDigest(token);
        if (!Object.hasOwn(state.tokens, digest)) throw new ElectionError(403, 'This demo code was not issued.');
        const index = state.tokens[digest];
        if (index !== null) {
          const ballot = state.ballots[index];
          if (ballot.candidateId !== candidateId) throw new ElectionError(409, 'This code is already bound to another selection.');
          if (!ballot.certificate) await finishPending();
          return receipt(state.ballots[index], index);
        }
        if (state.final || state.pending?.phase === 'closed') throw new ElectionError(409, 'The election is closing or closed.');
        if (state.ballots.length >= MAX_BALLOTS) throw new ElectionError(409, 'The ballot limit has been reached.');
        await finishPending();

        const nonce = randomBytes(32).toString('hex');
        const size = state.ballots.length + 1;
        save({
          ...state,
          ballots: [...state.ballots, { candidateId, nonce }],
          tokens: { ...state.tokens, [digest]: size - 1 },
          pending: { phase: 'open', size },
        });
        tree.append(ballotCommitment(context.fingerprint, candidateId, nonce));
        await finishPending();
        return receipt(state.ballots[size - 1], size - 1);
      });
    },
    close() {
      return serialize(async () => {
        if (state.final) return;
        if (state.pending?.phase === 'open') await finishPending();
        if (!state.pending) save({ ...state, pending: { phase: 'closed', size: state.ballots.length } });
        await finishPending();
      });
    },
    record() {
      if (!state.final) throw new ElectionError(409, 'The audit record is available after certification at close.');
      return {
        version: VERSION,
        certificate: state.final,
        ballots: state.ballots.map(({ candidateId, nonce }) => ({ candidateId, nonce })),
      };
    },
  };
}
