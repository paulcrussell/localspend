/**
 * Schema validation for the raw JSON data in `data/councils.json` and `data/projects.json`.
 *
 * This is deliberately hand-rolled rather than a JSON Schema library: the shapes are simple,
 * the rules are documented in `data/SCHEMA.md`, and keeping validation dependency-free means
 * the same functions run unchanged in the browser and in `node --test`.
 */

export const VALID_NATIONS = ['England', 'Scotland', 'Wales', 'Northern Ireland'];

export const VALID_STATUSES = ['planned', 'in-progress', 'on-hold', 'complete'];

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @param {unknown} value
 * @returns {boolean} true if `value` is a non-empty string
 */
function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * @param {unknown} value
 * @returns {boolean} true if `value` is null or an ISO 8601 `YYYY-MM-DD` date string
 */
function isIsoDateOrNull(value) {
  return value === null || (typeof value === 'string' && ISO_DATE_PATTERN.test(value));
}

/**
 * Validates a single council record.
 *
 * @param {unknown} council
 * @returns {string[]} human-readable error messages; empty when the record is valid
 */
export function validateCouncil(council) {
  const errors = [];

  if (typeof council !== 'object' || council === null) {
    return ['council is not an object'];
  }

  if (!isNonEmptyString(council.id)) {
    errors.push('council.id must be a non-empty string');
  }
  if (!isNonEmptyString(council.name)) {
    errors.push(`council "${council.id}": name must be a non-empty string`);
  }
  if (!VALID_NATIONS.includes(council.nation)) {
    errors.push(`council "${council.id}": nation must be one of ${VALID_NATIONS.join(', ')}`);
  }
  if (!isNonEmptyString(council.region)) {
    errors.push(`council "${council.id}": region must be a non-empty string`);
  }
  if (!isNonEmptyString(council.type)) {
    errors.push(`council "${council.id}": type must be a non-empty string`);
  }
  if (!isNonEmptyString(council.website)) {
    errors.push(`council "${council.id}": website must be a non-empty string`);
  }

  return errors;
}

/**
 * Validates a single project record against a set of known council ids.
 *
 * @param {unknown} project
 * @param {Set<string>} knownCouncilIds
 * @returns {string[]} human-readable error messages; empty when the record is valid
 */
export function validateProject(project, knownCouncilIds) {
  const errors = [];

  if (typeof project !== 'object' || project === null) {
    return ['project is not an object'];
  }

  const label = isNonEmptyString(project.id) ? project.id : '(missing id)';

  if (!isNonEmptyString(project.id)) {
    errors.push('project.id must be a non-empty string');
  }
  if (!isNonEmptyString(project.councilId)) {
    errors.push(`project "${label}": councilId must be a non-empty string`);
  } else if (!knownCouncilIds.has(project.councilId)) {
    errors.push(`project "${label}": councilId "${project.councilId}" does not match any council`);
  }
  if (!isNonEmptyString(project.name)) {
    errors.push(`project "${label}": name must be a non-empty string`);
  }
  if (!isNonEmptyString(project.description)) {
    errors.push(`project "${label}": description must be a non-empty string`);
  }
  if (!isNonEmptyString(project.category)) {
    errors.push(`project "${label}": category must be a non-empty string`);
  }
  if (!VALID_STATUSES.includes(project.status)) {
    errors.push(`project "${label}": status must be one of ${VALID_STATUSES.join(', ')}`);
  }
  if (typeof project.budgetGbp !== 'number' || project.budgetGbp < 0) {
    errors.push(`project "${label}": budgetGbp must be a non-negative number`);
  }
  if (
    !(project.actualSpendGbp === null ||
      (typeof project.actualSpendGbp === 'number' && project.actualSpendGbp >= 0))
  ) {
    errors.push(`project "${label}": actualSpendGbp must be a non-negative number or null`);
  }
  if (!isIsoDateOrNull(project.startDate) || project.startDate === null) {
    errors.push(`project "${label}": startDate must be an ISO 8601 date string`);
  }
  if (!isIsoDateOrNull(project.estimatedCompletionDate)) {
    errors.push(`project "${label}": estimatedCompletionDate must be an ISO 8601 date string or null`);
  }
  if (!(project.sourceUrl === null || isNonEmptyString(project.sourceUrl))) {
    errors.push(`project "${label}": sourceUrl must be a non-empty string or null`);
  }
  if (!isIsoDateOrNull(project.lastUpdated) || project.lastUpdated === null) {
    errors.push(`project "${label}": lastUpdated must be an ISO 8601 date string`);
  }

  return errors;
}

/**
 * Validates a full dataset of councils and projects, including cross-references between them.
 *
 * @param {{councils: unknown[], projects: unknown[]}} dataset
 * @returns {{valid: boolean, errors: string[]}}
 */
export function validateDataset({ councils, projects }) {
  const errors = [];

  if (!Array.isArray(councils)) {
    return { valid: false, errors: ['councils must be an array'] };
  }
  if (!Array.isArray(projects)) {
    return { valid: false, errors: ['projects must be an array'] };
  }

  for (const council of councils) {
    errors.push(...validateCouncil(council));
  }

  const isRecord = (value) => typeof value === 'object' && value !== null;

  const councilIds = new Set(councils.filter(isRecord).map((council) => council.id));
  const seenCouncilIds = new Set();
  for (const council of councils.filter(isRecord)) {
    if (seenCouncilIds.has(council.id)) {
      errors.push(`duplicate council id "${council.id}"`);
    }
    seenCouncilIds.add(council.id);
  }

  const seenProjectIds = new Set();
  for (const project of projects) {
    errors.push(...validateProject(project, councilIds));
    if (!isRecord(project)) {
      continue;
    }
    if (seenProjectIds.has(project.id)) {
      errors.push(`duplicate project id "${project.id}"`);
    }
    seenProjectIds.add(project.id);
  }

  return { valid: errors.length === 0, errors };
}
