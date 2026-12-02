import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { prepareTrust, verifyReceipt, verifyReceiptAgainstRecord, verifyRecord } from './protocol.mjs';

const load = (filename) => JSON.parse(readFileSync(filename, 'utf8'));

try {
  const { values, positionals } = parseArgs({
    options: {
      pin: { type: 'string' },
      'receipt-only': { type: 'boolean' },
    },
    allowPositionals: true,
  });
  const [trustFile, evidenceFile, receiptFile] = positionals;
  if (!trustFile || !evidenceFile || positionals.length > 3 || (values['receipt-only'] && receiptFile)) {
    throw new Error('Usage: npm run verify -- [--pin FINGERPRINT] trust.json record.json [receipt.json]\n' +
      '       npm run verify -- [--pin FINGERPRINT] --receipt-only trust.json receipt.json');
  }
  const context = prepareTrust(load(trustFile));
  if (values.pin !== undefined && context.fingerprint !== values.pin) throw new Error('Trust manifest fingerprint does not match the pin.');
  const evidence = load(evidenceFile);
  const output = { manifest: context.fingerprint, pinChecked: values.pin !== undefined };
  if (values['receipt-only']) {
    if (!verifyReceipt(context, evidence)) throw new Error('Invalid ballot receipt');
    output.receipt = { index: evidence.index, commitment: evidence.commitment, scope: 'open-checkpoint' };
  } else {
    const final = verifyRecord(context, evidence);
    const { total, tally } = final;
    Object.assign(output, { total, tally });
    if (receiptFile) output.receipt = { ...verifyReceiptAgainstRecord(context, load(receiptFile), evidence), scope: 'final-record' };
  }
  console.log(JSON.stringify(output, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
