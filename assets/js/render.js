/**
 * DOM rendering glue. Everything here is a straightforward mapping from data to elements,
 * so unlike `filter.js` / `aggregate.js` / `validate.js` it is not unit tested (per project
 * convention: mapping/rendering glue doesn't need unit coverage, only functions with real logic).
 */

import { formatGbp } from './aggregate.js';

const STATUS_LABELS = {
  planned: 'Planned',
  'in-progress': 'In progress',
  'on-hold': 'On hold',
  complete: 'Complete',
};

/**
 * @param {string} text
 * @returns {string} `text` with `&`, `<`, `>`, `"` and `'` escaped, safe for insertion into
 * HTML text content and into quoted attribute values
 */
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * @param {HTMLElement} container
 * @param {import('./aggregate.js').aggregateSpend extends (...args: any) => infer R ? R : never} summary
 */
export function renderSummary(container, summary) {
  container.innerHTML = `
    <dl>
      <div>
        <dt>Projects shown</dt>
        <dd>${summary.projectCount}</dd>
      </div>
      <div>
        <dt>Total budgeted</dt>
        <dd>${formatGbp(summary.totalBudgetGbp)}</dd>
      </div>
      <div>
        <dt>Total spent so far</dt>
        <dd>${formatGbp(summary.totalActualSpendGbp)}<span class="unit"> (${summary.projectsWithActualSpend} of ${summary.projectCount} projects)</span></dd>
      </div>
    </dl>
  `;
}

/**
 * @param {import('./dataLoader.js').JoinedProject} project
 * @returns {string} HTML for a single project card
 */
function projectCardHtml(project) {
  const spendLine =
    project.actualSpendGbp === null
      ? `Budget ${formatGbp(project.budgetGbp)}`
      : `${formatGbp(project.actualSpendGbp)} <span class="unit">of ${formatGbp(project.budgetGbp)} budget</span>`;

  return `
    <article class="project-card">
      <header class="project-card__header">
        <span class="project-card__council">${escapeHtml(project.council.name)}</span>
        <span class="status-pill status-${project.status}">${STATUS_LABELS[project.status]}</span>
      </header>
      <div class="project-card__body">
        <h3 class="project-card__title">${escapeHtml(project.name)}</h3>
        <p class="project-card__description">${escapeHtml(project.description)}</p>
      </div>
      <footer class="project-card__footer">
        <span class="category-tag">${escapeHtml(project.category)}</span>
        <span class="project-card__spend">${spendLine}</span>
      </footer>
    </article>
  `;
}

/**
 * @param {HTMLElement} container
 * @param {import('./dataLoader.js').JoinedProject[]} projects
 */
export function renderGrid(container, projects) {
  if (projects.length === 0) {
    container.innerHTML = '<p class="empty-state">No projects match your filters.</p>';
    return;
  }
  container.innerHTML = projects.map(projectCardHtml).join('');
}

/**
 * @param {HTMLSelectElement} select
 * @param {{value: string, label: string}[]} options
 * @param {string} allLabel label for the "no filter" option, whose value is always "all"
 */
export function populateSelect(select, options, allLabel) {
  select.innerHTML = [
    `<option value="all">${escapeHtml(allLabel)}</option>`,
    ...options.map((option) => `<option value="${escapeHtml(option.value)}">${escapeHtml(option.label)}</option>`),
  ].join('');
}

/**
 * @param {HTMLElement} banner
 * @param {string} message
 */
export function renderError(banner, message) {
  banner.textContent = message;
  banner.hidden = false;
}
