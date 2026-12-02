const byId = (id) => document.getElementById(id);
const ballotForm = byId('ballot-form');
const dialog = byId('close-dialog');
let election;
let receipt;
let working = false;
let resultsLoaded = false;

async function api(path, body) {
  const response = await fetch(`/api/${path}`, body ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  } : {});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function message(id, value, error = false) {
  const element = byId(id);
  element.textContent = value;
  element.hidden = !value;
  element.classList.toggle('error', error);
}

function controls() {
  byId('candidates').disabled = working || !election;
  byId('cast').disabled = working || !election;
  byId('cast').textContent = election?.phase === 'closed' ? 'Recover my receipt' : 'Submit ballot';
  byId('issue').disabled = working || election?.phase !== 'open';
  byId('close').disabled = working || !election || election.phase === 'closed';
  byId('close').textContent = election?.phase === 'closing' ? 'Retry publication' : 'Close election';
}

function populateCandidates(candidates) {
  byId('candidate-options').replaceChildren(...candidates.map((candidate) => {
    const label = document.createElement('label');
    label.className = 'choice';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'candidateId';
    input.value = candidate.id;
    input.required = true;
    label.append(input, document.createTextNode(candidate.name));
    return label;
  }));
}

function showTally(tally) {
  byId('tally').replaceChildren(...tally.map(({ name, votes }) => {
    const row = document.createElement('li');
    const candidate = document.createElement('span');
    const count = document.createElement('strong');
    candidate.textContent = name;
    count.textContent = new Intl.NumberFormat().format(votes);
    row.append(candidate, count);
    return row;
  }));
  byId('results').hidden = false;
}

async function showPhasePolicy() {
  const { receipt, close } = await api('phase-policy');
  const groups = [];
  for (const [label, alternatives] of [['Receipt signer groups', receipt], ['Close signer groups', close]]) {
    const heading = document.createElement('dt');
    heading.textContent = label;
    groups.push(heading);
    for (const ids of alternatives) {
      const entry = document.createElement('dd');
      entry.textContent = ids.join(', ');
      groups.push(entry);
    }
  }
  byId('policy-groups').replaceChildren(...groups);
  byId('phase-policy').hidden = false;
}

async function refresh() {
  const next = await api('election');
  if (election?.fingerprint !== next.fingerprint) {
    populateCandidates(next.trust.candidates);
    byId('phase-policy').hidden = true;
    if (next.trust.phasePolicy) await showPhasePolicy();
    resultsLoaded = false;
    byId('results').hidden = true;
  }
  election = next;
  byId('election-title').textContent = election.trust.title;
  byId('phase').textContent = election.phase;
  byId('phase').dataset.phase = election.phase;
  byId('accepted').textContent = new Intl.NumberFormat().format(election.accepted);
  byId('quorum').textContent = election.trust.phasePolicy
    ? 'Separate receipt and close rules'
    : `${election.trust.quorum} of ${election.trust.witnesses.length}`;
  byId('fingerprint').textContent = election.fingerprint;
  byId('record').hidden = election.phase !== 'closed';
  byId('ballot-help').textContent = election.phase === 'closed'
    ? 'To recover an existing receipt, enter the same voter code and selection.'
    : 'Use a demo voter code to select one candidate.';
  byId('record-note').textContent = election.phase === 'closed'
    ? 'Download the record to independently recompute the complete tally.'
    : 'The public record becomes available when the election closes.';
  message('connection', election.pending
    ? 'A checkpoint is pending. If an operation timed out, retry it with the same inputs.'
    : '');
  if (election.phase === 'closed' && !resultsLoaded) {
    showTally((await api('tally')).tally);
    resultsLoaded = true;
  }
}

async function action(messageId, work) {
  if (working) return;
  working = true;
  controls();
  message(messageId, '');
  try {
    await work();
  } catch (error) {
    message(messageId, error.message, true);
  } finally {
    try {
      await refresh();
    } catch {
      message('connection', 'Unable to refresh the election. Reload this page to reconnect.', true);
    }
    working = false;
    controls();
  }
}

ballotForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(ballotForm);
  const code = fields.get('code');
  const candidateId = fields.get('candidateId');
  void action('ballot-message', async () => {
    receipt = await api('ballots', { code, candidateId });
    byId('receipt-hash').textContent = receipt.commitment;
    byId('receipt').hidden = false;
    ballotForm.reset();
    message('ballot-message', 'The witnesses certified your ballot receipt.');
  });
});

byId('download-receipt').addEventListener('click', () => {
  if (!receipt) return;
  const url = URL.createObjectURL(new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `receipt-${receipt.index + 1}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

byId('issue').addEventListener('click', () => {
  void action('operator-message', async () => {
    const { codes } = await api('codes', { adminCode: byId('admin-code').value, count: 3 });
    byId('issued-codes').replaceChildren(...codes.map((code) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary';
      button.textContent = code;
      button.addEventListener('click', () => {
        byId('voter-code').value = code;
        byId('voter-code').focus();
      });
      return button;
    }));
    byId('code-note').hidden = false;
    message('operator-message', 'Three demo voter codes issued. Each code can certify one ballot.');
  });
});

byId('close').addEventListener('click', () => {
  dialog.returnValue = 'cancel';
  dialog.showModal();
});
dialog.addEventListener('close', () => {
  if (dialog.returnValue !== 'confirm') return;
  void action('operator-message', async () => {
    await api('close', { adminCode: byId('admin-code').value });
    message('operator-message', 'The final checkpoint is certified and the audit record is published.');
  });
});

try {
  await refresh();
} catch {
  message('connection', 'Election service unavailable. Reload this page to reconnect.', true);
}
controls();
setInterval(async () => {
  if (working) return;
  working = true;
  try {
    await refresh();
  } catch {
    message('connection', 'Connection interrupted. Retrying shortly.', true);
  } finally {
    working = false;
    controls();
  }
}, 8000);
