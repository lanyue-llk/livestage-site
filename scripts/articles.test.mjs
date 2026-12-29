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
