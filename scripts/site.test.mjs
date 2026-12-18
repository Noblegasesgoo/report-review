import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Script, runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const { REVIEWS: catalog } = runInNewContext(read('assets/catalog.js') + '\nwindow', { window: {} });
const ids = Array.from(catalog, article => article.id);

test('文章、速读和深入研究入口一一对应', () => {
  assert.ok(ids.length);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(Object.keys(JSON.parse(read('scripts/briefs.json'))).sort(), [...ids].sort());
  for (const article of catalog) {
    const html = read(article.href);
    assert.equal(html.split('data-article="' + article.id + '"').length, 2, article.id);
    assert.ok(html.includes('id="' + article.deep + '"'), article.id);
    assert.equal(new Date(article.date).toISOString().slice(0, 10), article.date);
  }
});

test('图谱和路线覆盖全部文章，对读关系的两端都有匹配节点', () => {
  const { topics, comparisons, bridges } = runInNewContext(
    read('graph/topics.js') + '\n;({topics, comparisons, bridges})', { window: { REVIEWS: catalog } });
  const steps = Array.from(topics).flatMap(topic => topic.steps);
  assert.deepEqual(steps.map(step => step.article.id).sort(), [...ids].sort());
  const names = new Set(steps.map(step => step.short));
  assert.equal(names.size, steps.length);
  for (const [a, b] of [...comparisons, ...bridges]) {
    assert.ok(a !== b && names.has(a) && names.has(b), a + ' / ' + b);
  }
});

test('每篇论文均可对比，实验、结果与局限的链接指向原文章节', () => {
  const notes = runInNewContext(read('compare/notes.js') + '\nwindow.paperNotes', { window: {} });
  const papers = Array.from(catalog).filter(article => article.type === 'papers');
  assert.deepEqual(Object.keys(notes).sort(), papers.map(p => p.id).sort());
  for (const {id, href} of papers) {
    const html = read(href);
    for (const key of ['demo', 'data', 'end']) {
      const anchor = notes[id][key];
      assert.ok(html.includes('id="' + anchor + '"'), id + '#' + anchor);
    }
  }
});

test('各页引用的本地样式和脚本可读，脚本语法有效', () => {
  const tools = ['graph','paths','lab','compare','shelf','radar'];
  const files = ['index.html', ...tools.map(t => t + '/index.html'), ...catalog.map(a => a.href)];
  const checked = new Set();
  for (const file of files) {
    const html = read(file);
    for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const src = attrs.match(/\bsrc="([^"]+)"/)?.[1];
      if (!src) {
        if (!attrs.includes('application/')) new Script(body, { filename: file });
      } else if (!src.startsWith('https:')) {
        const path = join(dirname(file), src);
        if (!checked.has(path)) new Script(read(path), { filename: path });
        checked.add(path);
      }
    }
    for (const [, src] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/gi)) {
      if (!src.startsWith('https:')) assert.ok(read(join(dirname(file), src)).trim());
    }
  }
});
