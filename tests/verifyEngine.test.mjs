import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_LABEL_SCENARIOS } from '../src/data/biharAgriData.js';
import { calculateInputBasket, runOfflineLabelVerification } from '../src/utils/verifyEngine.js';

test('Sample 1 certified Swarna Sub-1 paddy passes verification', () => {
  const sample = SAMPLE_LABEL_SCENARIOS[0];
  const res = runOfflineLabelVerification({
    rawText: sample.rawLabelText,
    district: sample.district,
    crop: sample.crop,
    condition: sample.condition
  });
  assert.equal(res.verdictLevel, 'pass');
  assert.equal(res.verdict, 'VERIFIED FIT');
  assert.match(res.lotNumber, /BHR-DBG-2026-4418/);
});

test('Sample 2 expired & missing-lot wheat packet flags HIGH RISK', () => {
  const sample = SAMPLE_LABEL_SCENARIOS[1];
  const res = runOfflineLabelVerification({
    rawText: sample.rawLabelText,
    district: sample.district,
    crop: sample.crop,
    condition: sample.condition
  });
  assert.equal(res.verdictLevel, 'danger');
  assert.equal(res.verdict, 'HIGH RISK — DO NOT BUY');
  assert.ok(res.redFlags.length >= 2);
});

test('Sample 3 overpriced DAP bag catches Govt MRP violation', () => {
  const sample = SAMPLE_LABEL_SCENARIOS[2];
  const res = runOfflineLabelVerification({
    rawText: sample.rawLabelText,
    district: sample.district,
    crop: sample.crop,
    condition: sample.condition
  });
  assert.equal(res.verdictLevel, 'warn');
  assert.match(res.priceAssessment, /OVERCHARGED/);
});

test('Input basket converts 20 Bihar Kattha to 0.625 Acres and computes positive savings', () => {
  const basket = calculateInputBasket({
    districtName: 'Darbhanga',
    cropId: 'paddy',
    condition: 'flood',
    unit: 'kattha',
    quantity: 20
  });
  assert.equal(basket.acres, 0.625);
  assert.equal(basket.recommendedVarieties[0].name, 'Swarna Sub-1');
  assert.ok(basket.estimatedSavings > 0);
  assert.equal(basket.items.length, 5);
});
