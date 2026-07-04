/**
 * Loads and validates the site's dataset (`data/councils.json` and `data/projects.json`),
 * then joins each project to its council so the rest of the app can work with a single,
 * denormalised list.
 *
 * This module intentionally does the minimum: fetch, validate, join. All actual filtering,
 * searching and aggregation logic lives in `filter.js` and `aggregate.js` where it can be
 * unit tested without a DOM or network.
 */

import { validateDataset } from './validate.js';

/**
 * @typedef {Object} JoinedProject
 * @property {string} id
 * @property {string} councilId
 * @property {{id: string, name: string, nation: string, region: string, type: string, website: string}} council
 * @property {string} name
 * @property {string} description
 * @property {string} category
 * @property {'planned'|'in-progress'|'on-hold'|'complete'} status
 * @property {number} budgetGbp
 * @property {number|null} actualSpendGbp
 * @property {string} startDate
 * @property {string|null} estimatedCompletionDate
 * @property {string|null} sourceUrl
 * @property {string} lastUpdated
 */

/** Thrown when the fetched dataset fails schema validation. */
export class DataValidationError extends Error {
  /** @param {string[]} errors */
  constructor(errors) {
    super(`Dataset failed validation:\n${errors.map((error) => `- ${error}`).join('\n')}`);
    this.name = 'DataValidationError';
    this.errors = errors;
  }
}

/**
 * @param {string} path
 * @returns {Promise<unknown>}
 */
async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${path}: HTTP ${response.status}`);
  }
  return response.json();
}

/**
 * Fetches and validates the dataset, returning councils and projects joined together.
 *
 * @returns {Promise<{councils: object[], projects: JoinedProject[]}>}
 * @throws {DataValidationError} if the dataset does not match the documented schema
 */
export async function loadData() {
  const [councilsDoc, projectsDoc] = await Promise.all([
    fetchJson('data/councils.json'),
    fetchJson('data/projects.json'),
  ]);

  const councils = councilsDoc.councils;
  const projects = projectsDoc.projects;

  const { valid, errors } = validateDataset({ councils, projects });
  if (!valid) {
    throw new DataValidationError(errors);
  }

  const councilsById = new Map(councils.map((council) => [council.id, council]));
  const joinedProjects = projects.map((project) => ({
    ...project,
    council: councilsById.get(project.councilId),
  }));

  return { councils, projects: joinedProjects };
}
