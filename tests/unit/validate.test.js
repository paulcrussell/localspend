import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { validateCouncil, validateProject, validateDataset } from '../../assets/js/validate.js';

const validCouncil = {
  id: 'testville',
  name: 'Testville Council',
  nation: 'England',
  region: 'Test Region',
  type: 'Unitary Authority',
  website: 'https://example.com',
};

const validProject = {
  id: 'testville-park',
  councilId: 'testville',
  name: 'New Park',
  description: 'A new park.',
  category: 'Environment',
  status: 'planned',
  budgetGbp: 100,
  actualSpendGbp: null,
  startDate: '2026-01-01',
  estimatedCompletionDate: null,
  sourceUrl: null,
  lastUpdated: '2026-01-01',
};

describe('validateCouncil', () => {
  test('accepts a well-formed council', () => {
    assert.deepEqual(validateCouncil(validCouncil), []);
  });

  test('rejects an unknown nation', () => {
    const errors = validateCouncil({ ...validCouncil, nation: 'Narnia' });
    assert.equal(errors.length, 1);
    assert.match(errors[0], /nation must be one of/);
  });

  test('rejects a missing name', () => {
    const errors = validateCouncil({ ...validCouncil, name: '' });
    assert.equal(errors.length, 1);
    assert.match(errors[0], /name must be a non-empty string/);
  });

  test('rejects a non-object', () => {
    assert.deepEqual(validateCouncil(null), ['council is not an object']);
  });
});

describe('validateProject', () => {
  const knownIds = new Set(['testville']);

  test('accepts a well-formed project', () => {
    assert.deepEqual(validateProject(validProject, knownIds), []);
  });

  test('rejects an unknown status', () => {
    const errors = validateProject({ ...validProject, status: 'cancelled' }, knownIds);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /status must be one of/);
  });

  test('rejects a councilId with no matching council', () => {
    const errors = validateProject({ ...validProject, councilId: 'nowhereville' }, knownIds);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /does not match any council/);
  });

  test('rejects a negative budget', () => {
    const errors = validateProject({ ...validProject, budgetGbp: -5 }, knownIds);
    assert.match(errors[0], /budgetGbp must be a non-negative number/);
  });

  test('accepts null actualSpendGbp but rejects a negative one', () => {
    assert.deepEqual(validateProject({ ...validProject, actualSpendGbp: null }, knownIds), []);
    const errors = validateProject({ ...validProject, actualSpendGbp: -1 }, knownIds);
    assert.match(errors[0], /actualSpendGbp must be a non-negative number or null/);
  });

  test('rejects a malformed date', () => {
    const errors = validateProject({ ...validProject, startDate: '01/01/2026' }, knownIds);
    assert.match(errors[0], /startDate must be an ISO 8601 date string/);
  });
});

describe('validateDataset', () => {
  test('accepts a consistent dataset', () => {
    const result = validateDataset({ councils: [validCouncil], projects: [validProject] });
    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, []);
  });

  test('flags duplicate council ids', () => {
    const result = validateDataset({
      councils: [validCouncil, validCouncil],
      projects: [validProject],
    });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((error) => /duplicate council id/.test(error)));
  });

  test('flags duplicate project ids', () => {
    const result = validateDataset({
      councils: [validCouncil],
      projects: [validProject, validProject],
    });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((error) => /duplicate project id/.test(error)));
  });

  test('rejects non-array inputs', () => {
    const result = validateDataset({ councils: 'nope', projects: [] });
    assert.equal(result.valid, false);
    assert.deepEqual(result.errors, ['councils must be an array']);
  });

  test('does not crash on non-object entries within the councils or projects arrays', () => {
    const result = validateDataset({
      councils: [validCouncil, null, 'not-a-council', 42],
      projects: [validProject, null, 'not-a-project', 42],
    });
    assert.equal(result.valid, false);
    assert.ok(result.errors.filter((error) => error === 'council is not an object').length === 3);
    assert.ok(result.errors.filter((error) => error === 'project is not an object').length === 3);
  });
});
