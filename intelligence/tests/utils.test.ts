import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeCsvField, constantTimeEqual, rateMetric, validateDays, validateJobName } from '../src/utils.ts';

test('escapeCsvField: plain string', () => {
  assert.equal(escapeCsvField('hello'), 'hello');
});

test('escapeCsvField: null/undefined', () => {
  assert.equal(escapeCsvField(null), '');
  assert.equal(escapeCsvField(undefined), '');
});

test('escapeCsvField: comma quoting', () => {
  assert.equal(escapeCsvField('a,b'), '"a,b"');
});

test('escapeCsvField: quote doubling', () => {
  assert.equal(escapeCsvField('say "hi"'), '"say ""hi"""');
});

test('escapeCsvField: newline', () => {
  assert.equal(escapeCsvField('a\nb'), '"a\nb"');
});

test('constantTimeEqual: equal', () => {
  assert.equal(constantTimeEqual('abc', 'abc'), true);
});

test('constantTimeEqual: not equal', () => {
  assert.equal(constantTimeEqual('abc', 'abd'), false);
});

test('constantTimeEqual: different length', () => {
  assert.equal(constantTimeEqual('abc', 'abcd'), false);
});

test('rateMetric: good', () => {
  assert.equal(rateMetric({ histogram: [{ density: 0.8 }, { density: 0.15 }] }), 'good');
});

test('rateMetric: needs_improvement', () => {
  assert.equal(rateMetric({ histogram: [{ density: 0.5 }, { density: 0.3 }] }), 'needs_improvement');
});

test('rateMetric: poor', () => {
  assert.equal(rateMetric({ histogram: [{ density: 0.3 }, { density: 0.2 }] }), 'poor');
});

test('rateMetric: unknown (no histogram)', () => {
  assert.equal(rateMetric({}), 'unknown');
});

test('validateDays: valid', () => {
  assert.deepEqual(validateDays('28'), { ok: true, days: 28 });
});

test('validateDays: invalid (NaN)', () => {
  assert.equal(validateDays('abc').ok, false);
});

test('validateDays: out of range', () => {
  assert.equal(validateDays('0').ok, false);
  assert.equal(validateDays('366').ok, false);
});

test('validateJobName: valid', () => {
  assert.equal(validateJobName('daily'), true);
  assert.equal(validateJobName('weekly'), true);
  assert.equal(validateJobName('monthly'), true);
});

test('validateJobName: invalid', () => {
  assert.equal(validateJobName('foo'), false);
});