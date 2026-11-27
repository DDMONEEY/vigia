import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPlanWhatsAppUrl,
  calculateTeamTotals,
  calculateUnproductiveCost,
  formatMinutesAsHours,
  validateTrialForm,
} from './evigia-calc';

test('calculates monthly unproductive cost over 21 working days', () => {
  const result = calculateUnproductiveCost({
    people: 10,
    hourlyCost: 20,
    unproductiveMinutesPerDay: 90,
  });

  assert.equal(result.monthlyUnproductiveCost, 6300);
  assert.equal(result.profissionalMonthlyCost, 299);
  assert.equal(result.formattedDuration, '1h30');
  assert.equal(result.estimatedRatio, 21);
});

test('formats minutes cleanly into compact durations', () => {
  assert.equal(formatMinutesAsHours(30), '30min');
  assert.equal(formatMinutesAsHours(60), '1h');
  assert.equal(formatMinutesAsHours(90), '1h30');
  assert.equal(formatMinutesAsHours(135), '2h15');
});

test('computes team pricing accurately for mensal and anual billing cycles', () => {
  const mensal = calculateTeamTotals(10, 'mensal');
  assert.equal(mensal[0].monthlyTotal, 199);
  assert.equal(mensal[1].monthlyTotal, 299);
  assert.equal(mensal[2].monthlyTotal, 399);

  const anual = calculateTeamTotals(10, 'anual');
  assert.equal(anual[0].unitPrice, 16.9);
  assert.equal(anual[0].monthlyTotal, 169);
  assert.equal(anual[1].unitPrice, 25.4);
  assert.equal(anual[1].monthlyTotal, 254);
  assert.equal(anual[2].unitPrice, 33.9);
  assert.equal(anual[2].monthlyTotal, 339);
});

test('validates trial request form and builds plan-aware WhatsApp URL', () => {
  const invalid = validateTrialForm('', '0', 'Total');
  assert.equal(invalid.valid, false);
  assert.ok(invalid.nameError);
  assert.ok(invalid.machinesError);

  const valid = validateTrialForm('Mariana Costa', '24', 'Profissional');
  assert.equal(valid.valid, true);
  assert.ok(valid.whatsappUrl?.startsWith('https://wa.me/5544999914796?text='));
  assert.ok(valid.whatsappUrl?.includes('Mariana%20Costa'));
  assert.ok(valid.whatsappUrl?.includes('Profissional'));
  assert.ok(valid.whatsappUrl?.includes('24'));
});

test('builds plan-specific WhatsApp URL cleanly', () => {
  const url = buildPlanWhatsAppUrl('Total', 'anual', 40);
  assert.ok(url.includes('Total'));
  assert.ok(url.includes('anual'));
  assert.ok(url.includes('40'));
});
