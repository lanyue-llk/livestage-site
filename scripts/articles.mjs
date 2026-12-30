import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function checkArticles(registry, catalog, previous = []) {
  assert(Array.isArray(registry?.articles), "Expected an articles list");
  const {articles, retired} = registry;
  assert(Array.isArray(retired) && retired.every(id => typeof id === "string"), "Expected a retired ID list");
  assert(Array.isArray(catalog?.benchmarks), "Expected a benchmark list");
  const ids = new Set();
  const links = new Map();
  for (const article of articles) {
    assert(article && typeof article === "object", "Invalid article");
    const {id, benchmarks, official, date} = article;
    assert(typeof id === "string" && /^[a-z0-9-]+$/.test(id) && !ids.has(id) && !retired.includes(id), 'Invalid or duplicate article '+id);
    ids.add(id);
    assert.equal(typeof official, 'boolean');
    assert(Number.isFinite(Date.parse(date)));
    assert(Array.isArray(benchmarks) && benchmarks.length && benchmarks.every(key => catalog.benchmarks.some(b => b?.id === key)), 'Unknown benchmark for '+id);
    for (const translation of [article.en, article.zh]) {
      const {url, title, summary} = translation ?? {};
      assert([url, title, summary].every(value => typeof value === "string" && value.trim()) &&
        URL.canParse(url) && new URL(url).protocol === 'https:', 'Incomplete article '+id);
      assert(!links.has(url) || links.get(url) === id, 'Duplicate article link '+url);
      links.set(url, id);
    }
  }
  for (const {id, official} of previous) {
    if (official) assert(articles.some(a => a.id === id && a.official) || retired.includes(id),
      'Official report missing or demoted. To remove it explicitly, add its ID to retired: '+id);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = 'reports/articles.json';
  const base = process.argv[2];
  const git = (...args) => execFileSync('git', args, {encoding:'utf8'});
  const previous = base && git('ls-tree', base, '--', path) ? JSON.parse(git('show', base+':'+path)).articles : [];
  checkArticles(JSON.parse(readFileSync(path)), JSON.parse(readFileSync('benchmarks/catalog.json')), previous);
}
