import assert from 'node:assert/strict';
import { compilePhasePolicy } from './phase-policy.mjs';

const ids = ['a', 'b', 'c', 'd'];
const all = 15;
const has = (set, subset) => (set & subset) === subset;
const toIds = (mask) => ids.filter((_, index) => mask & (1 << index));

function allMonotonePolicies() {
  const families = [];
  const masks = Array.from({ length: all + 1 }, (_, index) => index);
  const supersets = masks.map((mask) =>
    masks.reduce((bits, superset) => has(superset, mask) ? bits | (1 << superset) : bits, 0));
  for (let truth = 1; truth < 1 << masks.length; truth++) {
    const accepted = masks.filter((mask) => truth & (1 << mask));
    if (accepted.some((mask) => (truth & supersets[mask]) !== supersets[mask])) continue;
    families.push(accepted.filter((mask) => !accepted.some((other) => other !== mask && has(mask, other))));
  }
  return families;
}

export function modelCheck() {
  const families = allMonotonePolicies();
  let feasible = 0;
  let infeasible = 0;
  let candidateReceiptSetsChecked = 0;
  let admissibleFinalPoliciesChecked = 0;
  for (const corruptionComplements of families) {
    const failures = corruptionComplements.map((mask) => all ^ mask);
    // Independent oracle searches the entire space of nonempty monotone close policies.
    const safeFinal = families.filter((family) => family.every((left) => family.every((right) =>
      failures.every((fault) => !has(fault, left & right)))));
    for (const survivors of families) {
      const allowed = safeFinal.filter((family) =>
        survivors.every((available) => family.some((close) => has(available, close))));
      admissibleFinalPoliciesChecked += allowed.length;
      const input = { corrupt: failures.map(toIds), closeUnavailable: survivors.map((set) => toIds(all ^ set)) };
      if (!allowed.length) {
        assert.throws(() => compilePhasePolicy(ids, input), (error) => Boolean(error.counterexample));
        infeasible++;
        continue;
      }
      const compiled = compilePhasePolicy(ids, input);
      feasible++;
      for (let receipt = 0; receipt <= all; receipt++) {
        const possible = allowed.some((family) => family.every((close) =>
          failures.every((fault) => !has(fault, receipt & close))));
        assert.equal(compiled.acceptsMask('open', receipt), possible);
        candidateReceiptSetsChecked++;
      }
    }
  }
  return { witnesses: 4, monotoneFamilies: families.length, models: families.length ** 2,
    feasible, infeasible, candidateReceiptSetsChecked, admissibleFinalPoliciesChecked };
}
