import { EMPTY_ROOT, verifyConsistency } from '../merkle.mjs';
import { signWitness, verifyCheckpoint } from '../protocol.mjs';

export function createWitness(context, id, key, { initial = null, persist = () => {} } = {}) {
  let head = initial;
  if (head && !verifyCheckpoint(context, head)) throw new Error('Invalid persisted witness checkpoint');
  return {
    head: () => head,
    cosign(checkpoint, previousSize, proof) {
      if (!verifyCheckpoint(context, checkpoint)) throw new Error('Invalid board signature');
      const oldSize = head?.size ?? 0;
      if (previousSize !== oldSize) throw new Error('Witness checkpoint moved');
      if (head?.phase === 'closed' && head.signature !== checkpoint.signature) {
        throw new Error('Witness already signed a final checkpoint');
      }
      if (!verifyConsistency(oldSize, checkpoint.size, head?.root ?? EMPTY_ROOT, checkpoint.root, proof)) {
        throw new Error('Checkpoint does not extend the witnessed prefix');
      }
      if (!head || head.signature !== checkpoint.signature) {
        persist(checkpoint);
        head = checkpoint;
      }
      return signWitness(checkpoint, id, key);
    },
  };
}
