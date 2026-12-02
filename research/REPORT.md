# Witnessed Ballot Receipts for a Synthetic Election

**Swaraajya research prototype · December 2026**

The phase-specific follow-up derives admissible receipt policies from required close outages and correlated corruption assumptions. Its proof, counterexample, evaluation and related work appear in the [conference manuscript](../output/pdf/phase-specific-quorums.pdf).

## Abstract

A ballot receipt signed by an election board can establish that the board acknowledged an entry. A dishonest board can still sign a different final history for another observer. This work implements and evaluates an election policy that releases receipts and the final record only after a quorum of stateful witnesses cosigns each checkpoint. The verifier uses a pinned election manifest, Merkle inclusion and consistency proofs, and published synthetic ballot openings. We compare board-only, close-only, and cast-and-close policies. Exhaustive four-witness experiments found zero accepted conflicting certificate pairs across 64 signer and fault configurations per scenario with a 3-of-4 policy and one corrupt witness. The system certified under all four single-witness outage placements. In a 5,000-ballot sequential microbenchmark, cast-and-close added approximately 1.24 ms to the median cast computation relative to close-only.

## I. Research question and contribution

**What protection does requiring a witness quorum at receipt issuance add over witnessing only the final tally, and what does this cost?** The artifact applies the same authenticated data structure and final verifier across three policies. Its contribution is a runnable implementation and a reproducible, controlled comparison of those policies on synthetic elections. A claim of research novelty for that comparison would require a broader survey and evaluation against published implementations.

Culnane and Schneider's peered bulletin board is the closest election-specific precedent. The peers use threshold signatures for receipts and publication, and their analysis explicitly covers the requirement that items carrying a valid receipt appear on the published board. Their Example 4.2 also illustrates why a threshold at or below two-thirds can permit an omission. The system was developed for vVote, which was deployed in Victoria's 2014 state election. Kiayias et al. later formalized security requirements for distributed election bulletin boards. [Culnane and Schneider, IEEE CSF 2014](https://arxiv.org/html/1401.4151) · [vVote deployment report](https://arxiv.org/abs/1504.07098) · [Kiayias et al., 2018](https://eprint.iacr.org/2018/567)

Transparency logs provide compact evidence of inclusion and append consistency. C2SP describes a stateful witness protocol for checking consistency before cosigning. CoSi studies witness cosigning at authority scale using aggregated signatures. Swaraajya keeps ballot openings at one board and uses separate Ed25519 witness signatures over Merkle checkpoints. This implementation choice leaves access to the final record dependent on that board. [RFC 9162, §2.1](https://www.rfc-editor.org/rfc/rfc9162.html#section-2.1) · [C2SP Transparency Log Witness Protocol](https://c2sp.org/tlog-witness@v1.0.0-rc.1) · [Syta et al., IEEE S&P 2016](https://arxiv.org/abs/1503.08768)

Helios and ElectionGuard provide a broader treatment of verifiable voting, including cryptographic protection of selections and mechanisms to check ballot preparation. The lab isolates the integrity of a public log of synthetic ballots and publishes ballot openings after close. Its measurements compare its own checkpoint policies. [Adida, USENIX Security 2008](https://www.usenix.org/legacy/event/sec08/tech/adida.html) · [ElectionGuard specification](https://electionguard.vote/spec/)

## II. Protocol and threat model

1. **Setup.** The verifier pins a SHA-256 fingerprint of the manifest, which binds the election identifier, candidate order and labels, board key, witness keys, and quorum. The board issues random single-use demo codes. A code can be retried with its original candidate to recover the original receipt.
2. **Cast.** For candidate identifier `c` and a 32-byte random nonce `r`, the board computes `H(JSON([version, "ballot", manifestFingerprint, c, r]))` and appends the commitment. The byte prefixes `0x00` and `0x01` distinguish Merkle leaves and internal nodes. The board signs the manifest fingerprint, tree size, root, and phase.
3. **Witness.** A witness checks the board signature and a consistency proof from its persisted head. It writes the new head before signing. After witnessing closure, it signs only retries of the same final checkpoint. The board persists the pending operation before contacting witnesses, releases an acceptance receipt after quorum, and preserves the operation for retry if quorum is unavailable. The receipt contains the indexed commitment, inclusion path, and certificate.
4. **Close and audit.** The board publishes a certified closed checkpoint and every synthetic opening in log order. The offline verifier checks signatures, distinct witnesses, record size and shape, every opening, commitment uniqueness, and the root. It then counts choices. Given a receipt, it also checks inclusion in the open checkpoint and prefix consistency with the final record.

The model allows an arbitrary board and up to `f` witnesses that sign incompatible checkpoints. Honest witnesses keep their state across restarts, protect their signing keys, and verify transitions for the same pinned manifest. We assume signature unforgeability and SHA-256 collision resistance. Availability experiments vary offline witnesses independently of corrupt witness placements and use a functioning board. The local demo separates witness processes and files on one host. An adversary with control of that host can violate the independence assumption.

### Quorum argument

Any two signer sets of size at least `q` drawn from `n` witnesses overlap in at least `2q − n` positions. If `2q − n > f`, at least one common signer is honest. Its checkpoint history can only grow by authenticated prefix extension, and closure is terminal. Therefore two certified views cannot diverge. If one is a certified receipt and one is a certified close, the close must include the receipt's prefix. If at most `u` witnesses are unavailable, quorum is possible only if `q ≤ n − u`. For `n = 4`, `f = 1`, and `u = 1`, both inequalities hold at `q = 3`.

The result concerns accepted receipts. A board may refuse to record an attempted vote, issue unauthorized synthetic codes, change a selection before commitment, or withhold the final record. A witness sees a checkpoint and consistency proof, so it has no basis to adjudicate these actions.

## III. Experimental design

| Policy | Open receipt | Final certificate | Integrity implication |
|---|---|---|---|
| Board-only | Board signature | Board signature | A paired audit can detect divergence after evidence is exchanged |
| Close-only | Provisional board signature | 3-of-4 witness quorum | Final views can be certified consistently while provisional receipts have no witness-backed inclusion guarantee |
| Cast-and-close | 3-of-4 witness quorum | 3-of-4 witness quorum | Certified receipt prefixes must survive in a certified final view under the threat model |

- **Conflicting histories.** Enumerate the Cartesian product of corrupt-witness placements, receipt signer sets, and final signer sets of exactly the specified quorum size. Construct both a different root at the same size and a smaller certified prefix that omits the acknowledged tail. Count cases in which both certificates verify. Exactly quorum-size sets suffice because any larger valid signer set contains a quorum-size subset. Counts describe exhaustive placements in this model and should be interpreted as counts, with no assumption about attack probabilities.
- **Availability.** Enumerate all placements of zero through four unavailable witnesses and attempt to certify an otherwise valid checkpoint.
- **Performance.** Run one warm-up and five measured sequential repetitions for each policy and size (100, 1,000, 5,000 synthetic ballots). Run on Apple M4 with Node 22.21.0. Cast timing covers commitment, Merkle update, checkpoint signing and validation, applicable witness operations, and inclusion proof generation. Final verification timing covers certificate validation, opening reconstruction, and tally recomputation. Percentiles use nearest rank, and cast samples are pooled within each configuration. All four healthy witnesses are collected for full certificates. Compact JSON byte counts refer to the last receipt and full final record. The microbenchmark uses in-process witnesses and excludes HTTP and disk I/O.
- **Lifecycle.** Automated tests cover Merkle paths, malformed evidence, witness restart state, quorum loss and retry, duplicate submission, empty closure, process restarts, and CLI pinning. A Chromium test exercised code issuance, two ballots, receipt and record downloads, closure, tally, and the mobile layout at 390 px width.

## IV. Results

### Conflicting verified pairs

Both conflict scenarios produced the same counts in this experiment.

| Quorum | No corrupt witnesses | One corrupt witness | Two corrupt witnesses |
|---|---:|---:|---:|
| Board-only | 1 / 1 | 4 / 4 | 6 / 6 |
| 2 of 4 | 6 / 36 | 48 / 144 | 114 / 216 |
| 3 of 4 | 0 / 16 | 0 / 64 | 12 / 96 |
| 4 of 4 | 0 / 1 | 0 / 4 | 0 / 6 |

At 3-of-4, the availability sweep certified all 4 placements with one witness offline and 0 of 6 placements with two offline. At 4-of-4, a single outage blocked certification. At 2-of-4, two offline witnesses can be tolerated, but disjoint honest signer sets allowed six conflicting pairs even with zero corrupt witnesses. The 3-of-4 result with two corrupt witnesses identifies the boundary of the stated guarantee.

### Performance at 5,000 ballots

| Policy | Cast median | Cast p95 | Close median | Final verification median | Last receipt | Final record |
|---|---:|---:|---:|---:|---:|---:|
| Board-only | 0.162 ms | 0.170 ms | 0.159 ms | 24.574 ms | 931 B | 475,373 B |
| Close-only | 0.162 ms | 0.171 ms | 1.407 ms | 25.448 ms | 931 B | 475,820 B |
| Cast-and-close | 1.406 ms | 1.456 ms | 1.340 ms | 24.826 ms | 1,378 B | 475,820 B |

The maximum inclusion path in cast-and-close was 6, 9, and 12 hashes at 100, 1,000, and 5,000 ballots respectively. A witness stores one checkpoint for the election. The verifier reads the complete final record and reconstructs a tree in linear time. The 5,000-ballot policy comparison measures a 1.244 ms median cast increase and a 447 B increase in the last receipt from requiring witness signatures during casting. Those signatures move verification of checkpoint continuity to receipt issuance. [Complete raw measurements](results/benchmark.json)

## V. Validity limits

The tests and quorum argument address log integrity under a pinned trust policy and durable independent witnesses. The implementation uses a single board process and rewrites a JSON state snapshot for each accepted ballot. The microbenchmark leaves that cost, network geography, concurrent workloads, correlated outages, and real voter behavior unmeasured. A malicious board can stall progress by obtaining signatures from different groups on divergent histories before any voter receives a certified receipt. The availability enumeration assumes a valid checkpoint consistent with the participating witnesses' heads.

The board learns each selection and keeps the private code-to-ballot mapping. Published synthetic openings let receipt holders link a receipt to a choice. The lab makes no claim of ballot secrecy after close, receipt-freeness, independently verified eligibility, coercion resistance, or cast-as-intended verification. Key compromise and witness storage rollback beyond the fault budget invalidate the quorum guarantee.

## VI. Reproduction

```sh
npm test
npm run --silent benchmark > benchmark-local.json

npm run verify -- --pin fc9628aa976bdc7100e7956e4390f2982d67c4aa39869310f5b9c3479eacf647 \
  research/results/example/trust.json research/results/example/record.json research/results/example/receipt-1.json
```

The included browser-generated record verifies two ballots with a tally of 1 for Ira Shah, 0 for Rohan Mehta, and 1 for Meera Nair. The included pin identifies this example only. [Example evidence](results/example) · [Expected verifier output](results/example/verified-tally.json)
