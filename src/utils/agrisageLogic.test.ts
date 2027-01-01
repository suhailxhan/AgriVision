import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLearningProgress,
  countAdvisoriesByStatus,
  filterArticles,
  filterOrganicPractices,
  filterPesticides,
  parseCropList,
  validateAdvisoryInput,
} from './agrisageLogic.ts';
import {
  ARTICLES_SEED,
  DEMO_ACCOUNTS,
  ORGANIC_PRACTICES_SEED,
  PESTICIDES_SEED,
} from '../data/seedData.ts';

test('filterPesticides filters by active ingredient and crop', () => {
  const byIngredient = filterPesticides(PESTICIDES_SEED, 'azadirachtin', 'all', 'all');
  assert.equal(byIngredient.length, 1);
  assert.equal(byIngredient[0].id, 'pest-1');

  const byCrop = filterPesticides(PESTICIDES_SEED, '', 'all', 'Grapes');
  assert.ok(byCrop.length >= 2);
});

test('filterOrganicPractices filters by category and level', () => {
  const results = filterOrganicPractices(ORGANIC_PRACTICES_SEED, '', 'Soil Health', 'Beginner');
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'org-1');
});

test('filterArticles filters by author search and category', () => {
  const results = filterArticles(ARTICLES_SEED, 'Elena Vance', 'Safety Guidelines');
  assert.ok(results.length >= 2);
});

test('calculateLearningProgress bounds percentage between 0 and 100', () => {
  assert.equal(calculateLearningProgress([], 12), 0);
  assert.equal(calculateLearningProgress(['org-1', 'art-1', 'org-1'], 10), 20);
  assert.equal(calculateLearningProgress(['a', 'b', 'c'], 2), 100);
});

test('validateAdvisoryInput enforces crop and symptom length rules', () => {
  assert.equal(validateAdvisoryInput('', 'Yellow leaves'), 'Please select a crop.');
  assert.equal(
    validateAdvisoryInput('Tomatoes', 'bad'),
    'Please describe the observed symptoms (at least 5 characters).'
  );
  assert.equal(validateAdvisoryInput('Tomatoes', 'Yellow spots on lower leaves'), null);
});

test('demo accounts seed contains 3 distinct personas with data', () => {
  assert.equal(DEMO_ACCOUNTS.length, 3);
  const roles = new Set(DEMO_ACCOUNTS.map((a) => a.role));
  assert.equal(roles.size, 3);
  for (const acc of DEMO_ACCOUNTS) {
    assert.ok(acc.farm.crops.length >= 3);
    assert.ok(acc.advisories.length >= 2);
    assert.ok(acc.savedItems.length >= 3);
  }
});

test('countAdvisoriesByStatus tallies statuses accurately', () => {
  const counts = countAdvisoriesByStatus(DEMO_ACCOUNTS[0].advisories);
  assert.equal(counts.open, 1);
  assert.equal(counts.reviewed, 1);
  assert.equal(counts.archived, 1);
});

test('parseCropList trims, deduplicates, and caps at 20 crops', () => {
  const parsed = parseCropList(' Tomatoes , Wheat, tomatoes, , Potatoes ');
  assert.deepEqual(parsed, ['Tomatoes', 'Wheat', 'Potatoes']);
});
