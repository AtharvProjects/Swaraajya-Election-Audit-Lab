import { meetsQuorum, verifyWitness } from '../protocol.mjs';

const witnessQueues = new WeakMap();

function enqueue(witness, work) {
  let queue = witnessQueues.get(witness);
  if (!queue) {
    queue = { busy: false, waiting: null };
    witnessQueues.set(witness, queue);
  }

  function dispatch(job) {
    queue.busy = true;
    void Promise.resolve().then(job.work).then(job.resolve, job.reject).finally(() => {
      const waiting = queue.waiting;
      queue.waiting = null;
      if (waiting) dispatch(waiting);
      else queue.busy = false;
    });
  }

  return new Promise((resolve, reject) => {
    const job = { work, resolve, reject };
    if (!queue.busy) dispatch(job);
    else {
      queue.waiting?.reject(new Error('A newer checkpoint is ready for this witness'));
      queue.waiting = job;
    }
  });
}

export function collectPhaseCertificate(context, checkpoint, witnesses, request) {
  const signatures = new Map();
  return new Promise((resolve, reject) => {
    let remaining = witnesses.length;
    if (remaining === 0) reject(new Error('No witnesses available'));
    for (const witness of witnesses) {
      void enqueue(witness, () => request(witness)).then((signer) => {
        if (verifyWitness(context, checkpoint, signer)) signatures.set(signer.id, signer);
        if (meetsQuorum(context, checkpoint.phase, [...signatures.keys()])) {
          resolve({ checkpoint, signatures: [...signatures.values()] });
        }
      }).catch(() => {}).finally(() => {
        remaining--;
        if (remaining === 0) reject(new Error('Witness policy could not be satisfied'));
      });
    }
  });
}
