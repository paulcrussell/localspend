/**
 * Release/black-box tests: these start the actual static server (the same one used in
 * production, via `scripts/serve.js`) and make real HTTP requests against it, rather than
 * importing internal modules. The goal is to catch "code + config is correct when served"
 * problems, e.g. a renamed element id that breaks `app.js`'s `document.getElementById` calls,
 * or a data file that no longer validates against the schema.
 */

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../../scripts/serve.js';
import { validateDataset, VALID_STATUSES } from '../../assets/js/validate.js';

let server;
let baseUrl;

before(async () => {
  const started = await startServer({ port: 0 });
  server = started;
  baseUrl = `http://127.0.0.1:${started.port}`;
});

after(async () => {
  await server.close();
});

describe('homepage', () => {
  test('serves index.html with the expected filter controls and grid container', async () => {
    const response = await fetch(`${baseUrl}/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);

    const body = await response.text();
    assert.match(body, /id="search-input"/);
    assert.match(body, /id="council-select"/);
    assert.match(body, /id="category-select"/);
    assert.match(body, /id="status-select"/);
    assert.match(body, /id="grid"/);
    assert.match(body, /id="summary"/);
    assert.match(body, /assets\/js\/app\.js/);
  });

  test('status select options match the schema\'s valid statuses', async () => {
    const response = await fetch(`${baseUrl}/`);
    const body = await response.text();
    for (const status of VALID_STATUSES) {
      assert.match(body, new RegExp(`<option value="${status}">`));
    }
  });
});

describe('static assets', () => {
  test('serves the stylesheet with a CSS content type', async () => {
    const response = await fetch(`${baseUrl}/assets/css/style.css`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/css/);
  });

  test('serves the app script with a JS content type', async () => {
    const response = await fetch(`${baseUrl}/assets/js/app.js`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /javascript/);
  });

  test('returns 404 for an unknown path', async () => {
    const response = await fetch(`${baseUrl}/does-not-exist`);
    assert.equal(response.status, 404);
  });
});

describe('seed data', () => {
  test('councils.json and projects.json are served and pass schema validation', async () => {
    const [councilsResponse, projectsResponse] = await Promise.all([
      fetch(`${baseUrl}/data/councils.json`),
      fetch(`${baseUrl}/data/projects.json`),
    ]);
    assert.equal(councilsResponse.status, 200);
    assert.equal(projectsResponse.status, 200);

    const { councils } = await councilsResponse.json();
    const { projects } = await projectsResponse.json();

    const result = validateDataset({ councils, projects });
    assert.deepEqual(result.errors, []);
    assert.equal(result.valid, true);
  });

  test('every project references a council that is actually served', async () => {
    const [councilsResponse, projectsResponse] = await Promise.all([
      fetch(`${baseUrl}/data/councils.json`),
      fetch(`${baseUrl}/data/projects.json`),
    ]);
    const { councils } = await councilsResponse.json();
    const { projects } = await projectsResponse.json();

    const councilIds = new Set(councils.map((council) => council.id));
    for (const project of projects) {
      assert.ok(
        councilIds.has(project.councilId),
        `project "${project.id}" references unknown council "${project.councilId}"`,
      );
    }
  });
});
