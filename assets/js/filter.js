/**
 * Pure search/filter logic for the project grid.
 *
 * These functions operate on "joined" project records, i.e. a project object with its
 * corresponding council attached under `council` (see `dataLoader.js`). Keeping this module
 * free of DOM access means it can be unit tested directly and reused if the grid is ever
 * rendered a different way (e.g. server-side).
 */

/**
 * @typedef {import('./dataLoader.js').JoinedProject} JoinedProject
 */

/**
 * @param {JoinedProject[]} projects
 * @param {{query?: string, councilId?: string, category?: string, status?: string}} [filters]
 * @returns {JoinedProject[]} the subset of `projects` matching every provided filter
 */
export function filterProjects(projects, filters = {}) {
  const { query, councilId, category, status } = filters;
  const normalisedQuery = query ? query.trim().toLowerCase() : '';

  return projects.filter((project) => {
    if (councilId && councilId !== 'all' && project.councilId !== councilId) {
      return false;
    }
    if (category && category !== 'all' && project.category !== category) {
      return false;
    }
    if (status && status !== 'all' && project.status !== status) {
      return false;
    }
    if (normalisedQuery && !projectMatchesQuery(project, normalisedQuery)) {
      return false;
    }
    return true;
  });
}

/**
 * @param {JoinedProject} project
 * @param {string} normalisedQuery already-lowercased, already-trimmed search text
 * @returns {boolean}
 */
function projectMatchesQuery(project, normalisedQuery) {
  const haystack = [
    project.name,
    project.description,
    project.category,
    project.council?.name,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalisedQuery);
}

/**
 * @param {JoinedProject[]} projects
 * @returns {string[]} unique categories present in `projects`, sorted alphabetically
 */
export function getUniqueCategories(projects) {
  return [...new Set(projects.map((project) => project.category))].sort((a, b) =>
    a.localeCompare(b),
  );
}

/**
 * @param {{id: string, name: string}[]} councils
 * @returns {{id: string, name: string}[]} councils sorted alphabetically by name
 */
export function getSortedCouncilOptions(councils) {
  return [...councils].sort((a, b) => a.name.localeCompare(b.name));
}
