import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { aggregateSpend, formatGbp } from '../../assets/js/aggregate.js';

describe('aggregateSpend', () => {
  test('sums budget across all projects and actual spend only where known', () => {
    const projects = [
      { budgetGbp: 100, actualSpendGbp: 40 },
      { budgetGbp: 200, actualSpendGbp: null },
      { budgetGbp: 50, actualSpendGbp: 50 },
    ];

    const result = aggregateSpend(projects);

    assert.equal(result.projectCount, 3);
    assert.equal(result.totalBudgetGbp, 350);
    assert.equal(result.totalActualSpendGbp, 90);
    assert.equal(result.projectsWithActualSpend, 2);
  });

  test('handles an empty project list', () => {
    assert.deepEqual(aggregateSpend([]), {
      projectCount: 0,
      totalBudgetGbp: 0,
      totalActualSpendGbp: 0,
      projectsWithActualSpend: 0,
    });
  });
});

describe('formatGbp', () => {
  test('formats amounts under 1,000 in full', () => {
    assert.equal(formatGbp(0), '£0');
    assert.equal(formatGbp(450), '£450');
  });

  test('formats thousands with a k suffix', () => {
    assert.equal(formatGbp(1_500), '£1.5k');
  });

  test('formats millions with an m suffix', () => {
    assert.equal(formatGbp(150_000_000), '£150.0m');
  });

  test('formats billions with a bn suffix', () => {
    assert.equal(formatGbp(2_300_000_000), '£2.3bn');
  });

  test('preserves a negative sign', () => {
    assert.equal(formatGbp(-1_500), '-£1.5k');
  });
});
