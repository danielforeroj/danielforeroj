// Run with npx tsx scripts/check-diagnostic.ts
import assert from 'node:assert/strict';
import { QUESTIONS, answerLines, isComplete, readout, type DxAnswers } from '../lib/diagnostico';

const values = {
  bottleneck: ['demand', 'conversion', 'operations', 'expansion', 'partnerships'],
  tried: ['agency', 'ads', 'sales', 'ai', 'consulting', 'nothing'],
  role: ['owner', 'growth', 'ops', 'other'],
  team: ['1-10', '11-50', '51-200', '201-1000', 'gt1000'],
  revenue: ['lt250k', '250k-1m', '1m-5m', '5m-20m', 'gt20m'],
  urgency: ['month', 'quarter', 'year', 'exploring'],
};
assert.deepEqual(QUESTIONS.map(q => q.key), Object.keys(values));
for (const q of QUESTIONS) {
  assert.equal(!!q.multi, q.key === 'tried');
  assert.deepEqual(q.options.map(o => o.value), values[q.key]);
}

const sample: DxAnswers = {
  bottleneck: 'conversion', tried: ['ads', 'sales'], role: 'owner',
  team: '1-10', revenue: 'lt250k', urgency: 'month',
};
assert.ok(isComplete(sample));
for (const { key } of QUESTIONS) assert.ok(!isComplete({ ...sample, [key]: undefined }));
assert.ok(!isComplete({ ...sample, tried: [] }));
const lead = answerLines(sample);
assert.equal(lead.length, QUESTIONS.length);
QUESTIONS.forEach(({ key, title }, i) => {
  assert.ok(lead[i].startsWith(title.es));
  assert.ok(lead[i].endsWith(`[${key}=${sample[key]}]`));
});
assert.match(lead[1], /anuncios, Contratar vendedores/);

// All 31 nonempty subsets plus the exclusive "nothing" option.
const prior = values.tried.filter(v => v !== 'nothing');
const selections = Array.from({ length: 2 ** prior.length }, (_, mask) =>
  mask === 0 ? ['nothing'] : prior.filter((_, index) => mask & (1 << index)),
);
for (const lang of ['es', 'en'] as const) {
  const check = (changes: DxAnswers) => {
    const lines = readout({ ...sample, ...changes }, lang);
    assert.equal(lines.length, 3);
    for (const line of lines) {
      assert.ok(line.trim() && line.length <= 150, line);
      assert.doesNotMatch(line, /[—;]|undefined/);
    }
    return lines;
  };
  const measures = new Set<string>();
  for (const bottleneck of values.bottleneck) {
    const [measure] = check({ bottleneck });
    measures.add(measure);
    const tests = new Set(values.tried.map(v => check({ bottleneck, tried: [v] })[1]));
    assert.equal(tests.size, values.tried.length);
    for (const tried of selections) {
      const lines = check({ bottleneck, tried });
      assert.equal(lines[0], measure);
      assert.deepEqual(lines, check({ bottleneck, tried: [...tried].reverse() }));
      if (tried.length > 1) {
        assert.ok(!tests.has(lines[1]));
        assert.ok(tried.some(v => lines[1].includes(check({ bottleneck, tried: [v] })[1])));
      }
    }
  }
  assert.equal(measures.size, values.bottleneck.length);
  for (const key of ['urgency', 'role', 'team'] as const) {
    const plans = new Set(values[key].map(v => check({ [key]: v })[2]));
    assert.ok(plans.size > 1, key);
  }
}

console.log('Diagnostic checks passed in Spanish and English.');
