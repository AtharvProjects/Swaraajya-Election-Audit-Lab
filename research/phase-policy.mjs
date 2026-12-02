const contains = (set, subset) => (set & subset) === subset;

function minimal(masks) {
  const sorted = [...new Set(masks)].sort((a, b) => a - b);
  return sorted.filter((mask) => !sorted.some((other) => other !== mask && contains(mask, other)));
}

export function compilePhasePolicy(witnessIds, specification) {
  if (witnessIds.length < 1 || witnessIds.length > 16 || new Set(witnessIds).size !== witnessIds.length) {
    throw new Error('A phase policy requires one to sixteen distinct witnesses');
  }
  const universe = (1 << witnessIds.length) - 1;
  const bits = new Map(witnessIds.map((id, index) => [id, 1 << index]));
  const toMask = (ids) => {
    let mask = 0;
    for (const id of ids) {
      const bit = bits.get(id);
      if (!bit || (mask & bit)) throw new Error('Unknown or duplicate witness in phase policy');
      mask |= bit;
    }
    return mask;
  };
  const toIds = (mask) => witnessIds.filter((id) => mask & bits.get(id));
  const readFamily = (family) => {
    if (!Array.isArray(family) || family.length < 1 || family.length > 64 || !family.every(Array.isArray)) {
      throw new Error('Phase policies require one to sixty-four explicit sets per family');
    }
    return family.map(toMask);
  };

  const failures = readFamily(specification?.corrupt);
  const corruption = [...new Set(failures)].filter((mask) =>
    !failures.some((other) => other !== mask && contains(other, mask))).sort((a, b) => a - b);
  const close = minimal(readFamily(specification?.closeUnavailable).map((mask) => universe ^ mask));
  for (const [index, left] of close.entries()) {
    for (const right of close.slice(index)) {
      const failure = corruption.find((mask) => ((left & right) & ~mask) === 0);
      if (failure !== undefined) {
        const error = new Error('Close availability conflicts with the declared corruption model');
        error.counterexample = { left: toIds(left), right: toIds(right), corrupt: toIds(failure) };
        throw error;
      }
    }
  }

  const blockers = minimal(close.flatMap((survivors) => corruption.map((fault) => survivors & ~fault)));
  function acceptsMask(phase, mask) {
    if (phase === 'open') return blockers.every((set) => (mask & set) !== 0);
    if (phase === 'closed') return close.some((set) => contains(mask, set));
    return false;
  }

  return {
    canonical: { corrupt: corruption.map(toIds), closeUnavailable: close.map((mask) => toIds(universe ^ mask)) },
    close: close.map(toIds),
    blockers: blockers.map(toIds),
    acceptsMask,
    accepts: (phase, ids) => acceptsMask(phase, toMask(ids)),
    minimalReceipts() {
      const receipts = [];
      for (let mask = 1; mask <= universe; mask++) {
        if (acceptsMask('open', mask) && !receipts.some((receipt) => contains(mask, receipt))) receipts.push(mask);
      }
      return receipts.map(toIds);
    },
  };
}

export function fourDomainPolicy(ids) {
  if (ids.length !== 6) throw new Error('The four-domain example requires six witnesses');
  const domains = [ids.slice(0, 3), ...ids.slice(3).map((id) => [id])];
  return { corrupt: domains, closeUnavailable: domains };
}
