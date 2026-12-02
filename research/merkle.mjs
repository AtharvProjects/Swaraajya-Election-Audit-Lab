import { createHash } from 'node:crypto';

export const isHash = (value) => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
export const sha256 = (...parts) => {
  const hash = createHash('sha256');
  for (const part of parts) hash.update(part);
  return hash.digest('hex');
};
export const EMPTY_ROOT = sha256();

const leaf = (value) => sha256(Buffer.of(0), Buffer.from(value, 'hex'));
const node = (left, right) => sha256(Buffer.of(1), Buffer.from(left, 'hex'), Buffer.from(right, 'hex'));

function split(size) {
  let power = 1;
  while (power * 2 < size) power *= 2;
  return power;
}

export class MerkleTree {
  #leaves = [];
  #complete = new Map();

  constructor(commitments = []) {
    for (const commitment of commitments) this.append(commitment);
  }

  get size() { return this.#leaves.length; }

  append(commitment) {
    if (!isHash(commitment)) throw new TypeError('Invalid ballot commitment');
    this.#leaves.push(leaf(commitment));
  }

  #root(start, size) {
    if (size === 0) return EMPTY_ROOT;
    if (size === 1) return this.#leaves[start];
    const left = split(size);
    const complete = left * 2 === size;
    const key = `${start}:${size}`;
    if (complete && this.#complete.has(key)) return this.#complete.get(key);
    const root = node(this.#root(start, left), this.#root(start + left, size - left));
    if (complete) this.#complete.set(key, root);
    return root;
  }

  root(size = this.size) {
    this.#checkSize(size);
    return this.#root(0, size);
  }

  #checkSize(size) {
    if (!Number.isSafeInteger(size) || size < 0 || size > this.size) throw new RangeError('Invalid tree size');
  }

  inclusion(index, size = this.size) {
    this.#checkSize(size);
    if (!Number.isSafeInteger(index) || index < 0 || index >= size) throw new RangeError('Invalid leaf index');
    const proof = [];
    const walk = (start, count, offset) => {
      if (count === 1) return;
      const left = split(count);
      if (offset < left) {
        walk(start, left, offset);
        proof.push(this.#root(start + left, count - left));
      } else {
        walk(start + left, count - left, offset - left);
        proof.push(this.#root(start, left));
      }
    };
    walk(0, size, index);
    return proof;
  }

  consistency(oldSize, size = this.size) {
    this.#checkSize(size);
    this.#checkSize(oldSize);
    if (oldSize > size) throw new RangeError('Invalid previous tree size');
    if (oldSize === 0 || oldSize === size) return [];
    const proof = [];
    const walk = (start, count, previous, knownRoot) => {
      if (previous === count) {
        if (!knownRoot) proof.push(this.#root(start, count));
        return;
      }
      const left = split(count);
      if (previous <= left) {
        walk(start, left, previous, knownRoot);
        proof.push(this.#root(start + left, count - left));
      } else {
        walk(start + left, count - left, previous - left, false);
        proof.push(this.#root(start, left));
      }
    };
    walk(0, size, oldSize, true);
    return proof;
  }
}

function isProof(proof) {
  return Array.isArray(proof) && proof.length <= 54 && proof.every(isHash);
}

export function verifyInclusion(commitment, index, size, root, proof) {
  if (!isHash(commitment) || !isHash(root) || !isProof(proof) ||
      !Number.isSafeInteger(size) || !Number.isSafeInteger(index) || index < 0 || index >= size) return false;
  let cursor = 0;
  const walk = (offset, count) => {
    if (count === 1) return leaf(commitment);
    const left = split(count);
    if (offset < left) return node(walk(offset, left), proof[cursor++] ?? EMPTY_ROOT);
    const right = walk(offset - left, count - left);
    return node(proof[cursor++] ?? EMPTY_ROOT, right);
  };
  return walk(index, size) === root && cursor === proof.length;
}

export function verifyConsistency(oldSize, size, oldRoot, root, proof) {
  if (!Number.isSafeInteger(oldSize) || !Number.isSafeInteger(size) || oldSize < 0 ||
      oldSize > size || !isHash(oldRoot) || !isHash(root) || !isProof(proof)) return false;
  if (oldSize === size) return oldRoot === root && proof.length === 0 && (size !== 0 || root === EMPTY_ROOT);
  if (oldSize === 0) return oldRoot === EMPTY_ROOT && proof.length === 0;
  let cursor = 0;
  const walk = (previous, count, knownRoot) => {
    if (previous === count) {
      const hash = knownRoot ? oldRoot : (proof[cursor++] ?? EMPTY_ROOT);
      return [hash, hash];
    }
    const left = split(count);
    if (previous <= left) {
      const [oldLeft, newLeft] = walk(previous, left, knownRoot);
      return [oldLeft, node(newLeft, proof[cursor++] ?? EMPTY_ROOT)];
    }
    const [oldRight, newRight] = walk(previous - left, count - left, false);
    const leftRoot = proof[cursor++] ?? EMPTY_ROOT;
    return [node(leftRoot, oldRight), node(leftRoot, newRight)];
  };
  const [computedOld, computedNew] = walk(oldSize, size, true);
  return cursor === proof.length && computedOld === oldRoot && computedNew === root;
}
