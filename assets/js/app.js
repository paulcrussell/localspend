/**
 * Entry point: loads the dataset, wires up the search/filter controls, and re-renders the
 * grid and summary whenever a filter changes.
 */

import { loadData } from './dataLoader.js';
import { filterProjects, getUniqueCategories, getSortedCouncilOptions } from './filter.js';
import { aggregateSpend } from './aggregate.js';
import { renderSummary, renderGrid, populateSelect, renderError } from './render.js';

/** Current filter state, mutated in place by the control event listeners below. */
const filters = {
  query: '',
  councilId: 'all',
  category: 'all',
  status: 'all',
};

async function main() {
  const errorBanner = document.getElementById('error-banner');
  const summarySection = document.getElementById('summary');
  const grid = document.getElementById('grid');
  const searchInput = document.getElementById('search-input');
  const councilSelect = document.getElementById('council-select');
  const categorySelect = document.getElementById('category-select');
  const statusSelect = document.getElementById('status-select');

  let projects;
  try {
    const data = await loadData();
    projects = data.projects;

    populateSelect(
      councilSelect,
      getSortedCouncilOptions(data.councils).map((council) => ({ value: council.id, label: council.name })),
      'All councils',
    );
    populateSelect(
      categorySelect,
      getUniqueCategories(projects).map((category) => ({ value: category, label: category })),
      'All categories',
    );
  } catch (error) {
    renderError(errorBanner, `Could not load project data: ${error.message}`);
    return;
  }

  function applyFilters() {
    const visibleProjects = filterProjects(projects, filters);
    renderSummary(summarySection, aggregateSpend(visibleProjects));
    renderGrid(grid, visibleProjects);
  }

  searchInput.addEventListener('input', (event) => {
    filters.query = event.target.value;
    applyFilters();
  });
  councilSelect.addEventListener('change', (event) => {
    filters.councilId = event.target.value;
    applyFilters();
  });
  categorySelect.addEventListener('change', (event) => {
    filters.category = event.target.value;
    applyFilters();
  });
  statusSelect.addEventListener('change', (event) => {
    filters.status = event.target.value;
    applyFilters();
  });

  applyFilters();
}

main();
