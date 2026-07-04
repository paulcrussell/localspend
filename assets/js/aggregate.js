/**
 * Spend aggregation and currency formatting helpers.
 *
 * These are pure calculators over the project list (no DOM, no fetch), which is what makes them
 * worth unit testing: the logic for summing spend and choosing a display scale (k/m/bn) has real
 * branches that can silently go wrong, unlike a plain field-to-DOM mapping.
 */

/**
 * @typedef {import('./dataLoader.js').JoinedProject} JoinedProject
 */

/**
 * Summarises budgeted vs actual spend across a set of projects.
 *
 * `actualSpendGbp` is `null` on projects that have not started spending yet, so the actual-spend
 * total and count are only accumulated over projects where it is known.
 *
 * @param {JoinedProject[]} projects
 * @returns {{
 *   projectCount: number,
 *   totalBudgetGbp: number,
 *   totalActualSpendGbp: number,
 *   projectsWithActualSpend: number,
 * }}
 */
export function aggregateSpend(projects) {
  let totalBudgetGbp = 0;
  let totalActualSpendGbp = 0;
  let projectsWithActualSpend = 0;

  for (const project of projects) {
    totalBudgetGbp += project.budgetGbp;
    if (project.actualSpendGbp !== null) {
      totalActualSpendGbp += project.actualSpendGbp;
      projectsWithActualSpend += 1;
    }
  }

  return {
    projectCount: projects.length,
    totalBudgetGbp,
    totalActualSpendGbp,
    projectsWithActualSpend,
  };
}

const SCALES = [
  { threshold: 1_000_000_000, suffix: 'bn', divisor: 1_000_000_000 },
  { threshold: 1_000_000, suffix: 'm', divisor: 1_000_000 },
  { threshold: 1_000, suffix: 'k', divisor: 1_000 },
];

/**
 * Formats a whole-pound GBP amount for compact display, e.g. 150000000 -> "£150.0m".
 * Amounts under 1,000 are shown in full, e.g. 450 -> "£450".
 *
 * @param {number} amountGbp
 * @returns {string}
 */
export function formatGbp(amountGbp) {
  const sign = amountGbp < 0 ? '-' : '';
  const magnitude = Math.abs(amountGbp);

  const scale = SCALES.find((candidate) => magnitude >= candidate.threshold);
  if (!scale) {
    return `${sign}£${magnitude.toLocaleString('en-GB')}`;
  }

  const scaled = magnitude / scale.divisor;
  return `${sign}£${scaled.toFixed(1)}${scale.suffix}`;
}
