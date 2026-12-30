import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkArticles } from './articles.mjs';
import registry from '../reports/articles.json' with {type:'json'};
import catalog from '../benchmarks/catalog.json' with {type:'json'};

test('published articles resolve to catalog entries', () => checkArticles(registry, catalog));

test('official articles allow edits but require explicit retirement by ID', () => {
  const article = {...registry.articles[0], id:'first', official:true};
  const check = (articles, retired=[]) => checkArticles({articles, retired}, catalog, [article]);
  check([{...article, en:{...article.en, title:'Updated', url:'https://example.org/revision'}}]);
  assert.throws(() => check([]), /first/);
  assert.throws(() => check([{...article, official:false}]), /first/);
  assert.throws(() => check([{...article, id:'replacement'}], ['other']), /first/);
  check([], ['first']);
});

import { publications } from './review-publications.mjs';
import metadata from '../reports/metadata.json' with {type:'json'};

test("the review includes both generated studies and comparison articles", () => {
  const entries = publications(metadata, registry, catalog);
  assert.equal(Object.keys(entries).length, Object.keys(metadata.reports).length + registry.articles.length);
  const study = Object.values(metadata.reports).find(item => item.version);
  const article = registry.articles.find(a => a.benchmarks.includes(study.benchmarkIds[0]));
  assert(entries[article.id].benchmarkIds.includes(study.benchmarkIds[0]));
  assert.equal(entries[article.id].urls.zh, article.zh.url);
  assert.throws(() => publications({reports:{[article.id]:study}}, registry, catalog), /Duplicate/);
  assert.throws(() => publications({reports:{new:{...study, benchmarkIds:["missing"]}}}, registry, catalog), /binding/);
});

test("reject malformed registries before matching articles to studies", () => {
  const article = registry.articles[0];
  const check = change => publications(metadata, {...registry, ...change}, catalog);
  for (const retired of [undefined, {}, "missing"]) assert.throws(() => check({retired}), /retired/);
  for (const lang of ["en","zh"])
    assert.throws(() => check({articles:[{...article,[lang]:null}]}), /Incomplete article/);
  assert.throws(() => check({articles:[{...article,id:"invalid id"}]}), /Invalid or duplicate article/);
  assert.throws(() => check({articles:null}), /articles/);
  assert.throws(() => publications({reports:null},registry,catalog), /metadata/);
});
