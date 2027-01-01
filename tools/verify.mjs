import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v004');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="IN"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msTotalVal"/);
  assert.match(html, /id="msStampVal"/);
  assert.match(html, /id="msRegVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual en + hi + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const hiKeys = Object.keys(messages.hi).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(hiKeys, enKeys);
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages.hi[field], `Missing hi.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages.hi[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T2-MEDIUM statutory regression guards: Delhi no ₹100 pasting fee, Karnataka no 12% cess, MH ₹30,000 reg cap', () => {
  const dlFemale = calc.computeInStampDuty({ state: 'delhi', propertyValueInr: '10000000.00', buyerGender: 'female' }, { evaluationDate: '2026-06-01' });
  assert.equal(dlFemale.ok, true);
  assert.equal(dlFemale.stampDutyInr, 40000000);
  assert.equal(dlFemale.regFeeInr, 10000000, 'Delhi registration fee must be exact 1% without ₹100 pasting fee');
  assert.equal(dlFemale.totalCostInr, 50000000);

  const dlJoint = calc.computeInStampDuty({ state: 'delhi', propertyValueInr: '10000000.00', buyerGender: 'joint' }, { evaluationDate: '2026-06-01' });
  assert.equal(dlJoint.ok, true);
  assert.equal(dlJoint.stampDutyInr, 50000000);
  assert.equal(dlJoint.regFeeInr, 10000000);
  assert.equal(dlJoint.totalCostInr, 60000000);

  const kaFemale = calc.computeInStampDuty({ state: 'karnataka', propertyValueInr: '10000000.00', buyerGender: 'female' }, { evaluationDate: '2026-06-01' });
  assert.equal(kaFemale.ok, true);
  assert.equal(kaFemale.stampDutyInr, 50000000, 'Karnataka (>35L) stamp duty must be exact 5% without 12% cess/surcharge');
  assert.equal(kaFemale.regFeeInr, 20000000);
  assert.equal(kaFemale.totalCostInr, 70000000);

  const mhBelowCap = calc.computeInStampDuty({ state: 'maharashtra_metro', propertyValueInr: '2999900.00', buyerGender: 'male' }, { evaluationDate: '2026-06-01' });
  assert.equal(mhBelowCap.ok, true);
  assert.equal(mhBelowCap.regFeeInr, 2999900);
  assert.equal(mhBelowCap.isRegFeeCapped, false);

  const mhAboveCap = calc.computeInStampDuty({ state: 'maharashtra_metro', propertyValueInr: '3000100.00', buyerGender: 'male' }, { evaluationDate: '2026-06-01' });
  assert.equal(mhAboveCap.ok, true);
  assert.equal(mhAboveCap.regFeeInr, 3000000);
  assert.equal(mhAboveCap.isRegFeeCapped, true);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeInStampDuty AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeInStampDuty(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal INR, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, propertyValueInr: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyValueInr: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyValueInr: '10000000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyValueInr: '10,000,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyValueInr: '10000000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, state: 'tamil_nadu' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, state: 'MH' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, buyerGender: 'company' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeInStampDuty(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('in-stamp-duty', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/in-stamp-duty/');
  assert.equal(shell.getCleanShareUrl('in-stamp-duty', { protocol: 'https:', origin: 'https://example.test', pathname: '/in-stamp-duty/' }), 'https://example.test/in-stamp-duty/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, state: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeInStampDuty(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
