import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { filterProjects, getUniqueCategories, getSortedCouncilOptions } from '../../assets/js/filter.js';

const councilA = { id: 'a-council', name: 'Alphaville Council' };
const councilB = { id: 'b-council', name: 'Betatown Council' };

const projects = [
  {
    id: 'p1',
    councilId: 'a-council',
    council: councilA,
    name: 'New Library',
    description: 'A shiny new library for Alphaville.',
    category: 'Culture and Leisure',
    status: 'in-progress',
  },
  {
    id: 'p2',
    councilId: 'a-council',
    council: councilA,
    name: 'Cycle Lane Network',
    description: 'Protected cycle lanes across the town centre.',
    category: 'Transport',
    status: 'planned',
  },
  {
    id: 'p3',
    councilId: 'b-council',
    council: councilB,
    name: 'Flood Defence Wall',
    description: 'River wall to protect Betatown from flooding.',
    category: 'Environment',
    status: 'complete',
  },
];

describe('filterProjects', () => {
  test('returns all projects when no filters are given', () => {
    assert.equal(filterProjects(projects).length, 3);
    assert.equal(filterProjects(projects, {}).length, 3);
  });

  test('filters by councilId', () => {
    const result = filterProjects(projects, { councilId: 'a-council' });
    assert.deepEqual(result.map((p) => p.id), ['p1', 'p2']);
  });

  test('"all" councilId is treated as no filter', () => {
    assert.equal(filterProjects(projects, { councilId: 'all' }).length, 3);
  });

  test('filters by category', () => {
    const result = filterProjects(projects, { category: 'Transport' });
    assert.deepEqual(result.map((p) => p.id), ['p2']);
  });

  test('filters by status', () => {
    const result = filterProjects(projects, { status: 'complete' });
    assert.deepEqual(result.map((p) => p.id), ['p3']);
  });

  test('search query matches name, description, category and council name, case-insensitively', () => {
    assert.deepEqual(
      filterProjects(projects, { query: 'LIBRARY' }).map((p) => p.id),
      ['p1'],
    );
    assert.deepEqual(
      filterProjects(projects, { query: 'flooding' }).map((p) => p.id),
      ['p3'],
    );
    assert.deepEqual(
      filterProjects(projects, { query: 'betatown' }).map((p) => p.id),
      ['p3'],
    );
    assert.deepEqual(
      filterProjects(projects, { query: 'transport' }).map((p) => p.id),
      ['p2'],
    );
  });

  test('combines multiple filters with AND semantics', () => {
    const result = filterProjects(projects, { councilId: 'a-council', category: 'Transport' });
    assert.deepEqual(result.map((p) => p.id), ['p2']);
  });

  test('blank/whitespace query behaves as no filter', () => {
    assert.equal(filterProjects(projects, { query: '   ' }).length, 3);
  });
});

describe('getUniqueCategories', () => {
  test('returns sorted, de-duplicated categories', () => {
    assert.deepEqual(getUniqueCategories(projects), [
      'Culture and Leisure',
      'Environment',
      'Transport',
    ]);
  });
});

describe('getSortedCouncilOptions', () => {
  test('sorts councils alphabetically by name without mutating the input', () => {
    const input = [councilB, councilA];
    const result = getSortedCouncilOptions(input);
    assert.deepEqual(result, [councilA, councilB]);
    assert.deepEqual(input, [councilB, councilA]);
  });
});
