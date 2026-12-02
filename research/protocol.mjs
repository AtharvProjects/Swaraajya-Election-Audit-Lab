import { compilePhasePolicy } from './phase-policy.mjs';
import { createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto';
import { EMPTY_ROOT, isHash, MerkleTree, sha256, verifyConsistency, verifyInclusion } from './merkle.mjs';

export const VERSION = 'swaraajya-audit/v1';
export const MAX_BALLOTS = 10_000;

const message = (tag, ...values) => Buffer.from(JSON.stringify([VERSION, tag, ...values]), 'utf8');
const validId = (value) => typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(value);
const label = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 120;

export function createKeys() {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  return {
    publicKey: publicKey.export({ type: 'spki', format: 'der' }).toString('base64url'),
    privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }),
  };
}

function readPublicKey(encoded) {
  if (typeof encoded !== 'string' || !/^[\w-]{59}$/.test(encoded)) throw new Error('Invalid public key');
  const der = Buffer.from(encoded, 'base64url');
  const key = createPublicKey({ key: der, type: 'spki', format: 'der' });
  if (key.asymmetricKeyType !== 'ed25519' || key.export({ type: 'spki', format: 'der' }).toString('base64url') !== encoded) {
    throw new Error('Invalid Ed25519 public key');
  }
  return key;
}

export function prepareTrust(trust) {
  if (trust?.version !== VERSION || !validId(trust.electionId) || !label(trust.title) ||
      !Array.isArray(trust.candidates) || trust.candidates.length < 2 || trust.candidates.length > 32 ||
      !trust.candidates.every((item) => validId(item?.id) && label(item.name)) ||
      new Set(trust.candidates.map(({ id }) => id)).size !== trust.candidates.length ||
      !Array.isArray(trust.witnesses) || trust.witnesses.length > 16 ||
      !trust.witnesses.every((item) => validId(item?.id)) ||
      new Set(trust.witnesses.map(({ id }) => id)).size !== trust.witnesses.length ||
      (trust.phasePolicy === undefined
        ? !Number.isInteger(trust.quorum) || trust.quorum < 0 || trust.quorum > trust.witnesses.length
        : trust.quorum !== undefined)) {
    throw new Error('Invalid election trust manifest');
  }
  const encodedKeys = [trust.boardKey, ...trust.witnesses.map(({ publicKey }) => publicKey)];
  if (new Set(encodedKeys).size !== encodedKeys.length) throw new Error('Election keys must be distinct');
  const boardKey = readPublicKey(trust.boardKey);
  const witnesses = new Map(trust.witnesses.map(({ id, publicKey }) => [id, readPublicKey(publicKey)]));
  const policy = trust.phasePolicy === undefined
    ? null
    : compilePhasePolicy(trust.witnesses.map(({ id }) => id), trust.phasePolicy);
  const phaseBinding = policy
    ? ['phase-quorums/v1', policy.canonical.corrupt, policy.canonical.closeUnavailable]
    : [];
  const fingerprint = sha256(message('manifest', trust.electionId, trust.title,
    trust.candidates.map(({ id, name }) => [id, name]), trust.boardKey, trust.quorum,
    trust.witnesses.map(({ id, publicKey }) => [id, publicKey]), ...phaseBinding));
  return { trust, fingerprint, boardKey, witnesses, policy };
}

export function ballotCommitment(fingerprint, candidateId, nonce) {
  return sha256(message('ballot', fingerprint, candidateId, nonce));
}

const signature = (payload, key) => sign(null, payload, key).toString('base64url');
const validSignature = (payload, key, value) =>
  typeof value === 'string' && /^[\w-]{86}$/.test(value) &&
  Buffer.from(value, 'base64url').toString('base64url') === value &&
  verify(null, payload, key, Buffer.from(value, 'base64url'));

const checkpointMessage = (checkpoint) =>
  message('checkpoint', checkpoint.manifest, checkpoint.size, checkpoint.root, checkpoint.phase);

export function signCheckpoint(context, size, root, phase, privateKey) {
  const checkpoint = { manifest: context.fingerprint, size, root, phase };
  return { ...checkpoint, signature: signature(checkpointMessage(checkpoint), privateKey) };
}

export function verifyCheckpoint(context, checkpoint) {
  return checkpoint?.manifest === context.fingerprint &&
    Number.isSafeInteger(checkpoint.size) && checkpoint.size >= 0 && checkpoint.size <= MAX_BALLOTS &&
    isHash(checkpoint.root) && (checkpoint.size !== 0 || checkpoint.root === EMPTY_ROOT) &&
    ['open', 'closed'].includes(checkpoint.phase) &&
    validSignature(checkpointMessage(checkpoint), context.boardKey, checkpoint.signature);
}

const witnessMessage = (checkpoint, id) => message('witness', id, checkpoint.signature);

export function signWitness(checkpoint, id, key) {
  return { id, signature: signature(witnessMessage(checkpoint, id), key) };
}

export function verifyWitness(context, checkpoint, signer) {
  const key = context.witnesses.get(signer?.id);
  return Boolean(key && validSignature(witnessMessage(checkpoint, signer.id), key, signer.signature));
}

export function meetsQuorum(context, phase, ids) {
  return context.policy ? context.policy.accepts(phase, ids) : ids.length >= context.trust.quorum;
}

export function verifyCertificate(context, certificate) {
  if (!verifyCheckpoint(context, certificate?.checkpoint) || !Array.isArray(certificate.signatures) ||
      certificate.signatures.length > context.witnesses.size) return false;
  const seen = new Set();
  for (const signer of certificate.signatures) {
    if (!verifyWitness(context, certificate.checkpoint, signer) || seen.has(signer.id)) {
      return false;
    }
    seen.add(signer.id);
  }
  return meetsQuorum(context, certificate.checkpoint.phase, [...seen]);
}

export function verifyReceipt(context, receipt) {
  if (receipt?.version !== VERSION || !verifyCertificate(context, receipt.certificate)) return false;
  const { size, root, phase } = receipt.certificate.checkpoint;
  return phase === 'open' && verifyInclusion(receipt.commitment, receipt.index, size, root, receipt.proof);
}

export function verifyRecord(context, record) {
  const fail = (message) => { throw new Error(message); };
  if (record?.version !== VERSION || !verifyCertificate(context, record.certificate)) fail('Invalid final certificate');
  const { size, root, phase } = record.certificate.checkpoint;
  if (phase !== 'closed' || !Array.isArray(record.ballots) || record.ballots.length !== size) fail('Incomplete final record');

  const candidates = new Map(context.trust.candidates.map(({ id }) => [id, 0]));
  const commitments = [];
  const unique = new Set();
  for (const ballot of record.ballots) {
    if (!candidates.has(ballot?.candidateId) || !isHash(ballot.nonce)) fail('Invalid ballot opening');
    const commitment = ballotCommitment(context.fingerprint, ballot.candidateId, ballot.nonce);
    if (unique.has(commitment)) fail('Duplicate ballot commitment');
    unique.add(commitment);
    commitments.push(commitment);
    candidates.set(ballot.candidateId, candidates.get(ballot.candidateId) + 1);
  }
  const tree = new MerkleTree(commitments);
  if (tree.root() !== root) fail('Ballot openings do not match the certified tree root');
  return {
    total: size,
    tally: context.trust.candidates.map(({ id, name }) => ({ id, name, votes: candidates.get(id) })),
    tree,
    commitments,
  };
}

export function verifyReceiptAgainstRecord(context, receipt, record) {
  if (!verifyReceipt(context, receipt)) throw new Error('Invalid ballot receipt');
  const final = verifyRecord(context, record);
  const issued = receipt.certificate.checkpoint;
  const closed = record.certificate.checkpoint;
  if (issued.size > closed.size || final.commitments[receipt.index] !== receipt.commitment ||
      !verifyConsistency(issued.size, closed.size, issued.root, closed.root,
        final.tree.consistency(issued.size))) {
    throw new Error('The final record does not extend the receipt checkpoint');
  }
  return { index: receipt.index, commitment: receipt.commitment };
}
