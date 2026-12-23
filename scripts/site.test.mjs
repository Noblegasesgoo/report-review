import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Script, runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8');
const { REVIEWS: catalog } = runInNewContext(read('assets/catalog.js') + '\nwindow', { window: {} });
const ids = Array.from(catalog, article => article.id);

test('文章、速读和深入研究入口一一对应', () => {
  const publicIds = JSON.parse(readFileSync(new URL('../content/archive.json',import.meta.url),'utf8')).articles.map(a=>a.id);
  assert.equal(new Set(ids).size, ids.length);
  const historyIds = JSON.parse(read('history/sources.json')).nodes.map(n=>n.id);
  assert.deepEqual([...publicIds,...historyIds].sort(), [...ids].sort());
  assert.deepEqual(Array.from(catalog).filter(a=>a.history).map(a=>a.id).sort(), historyIds.sort());
  for (const article of catalog) {
    const html = read(article.href);
    assert.equal(html.split('data-article="' + article.id + '"').length, 2, article.id);
    assert.ok(html.includes('id="' + article.deep + '"'), article.id);
    assert.equal(new Date(article.date).toISOString().slice(0, article.history ? article.date.length : 10), article.date);
  }
});

test('专题路线引用有效，全部上架文章都进入全站关系图', () => {
  const { topics, comparisons, bridges } = runInNewContext(
    read('graph/topics.js') + '\n;({topics, comparisons, bridges})', { window: { REVIEWS: catalog } });
  const steps = Array.from(topics).flatMap(topic => topic.steps);
  const data = {window:{},URL};
  runInNewContext(read('assets/catalog.js')+'\n'+read('assets/history.js')+'\n'+read('radar/data.js')+'\n'+read('assets/network.js'),data);
  const graph = data.window.ARCHIVE_GRAPH;
  const all = new Set(Array.from(graph.nodes,n=>n.id));
  assert.deepEqual(Array.from(graph.nodes).filter(n=>n.scope!=='radar').map(n=>n.id).sort(),[...ids].sort());
  for (const edge of graph.edges) {
    assert.ok(all.has(edge.from)&&all.has(edge.to)&&edge.from!==edge.to&&edge.reason);
  }
  assert.equal(graph.edges.filter(e=>!e.inferred).length,data.window.ARCHIVE_RELATIONS.length+data.window.HISTORY_INDEX.relations.length);
  assert.ok(steps.every(step=>ids.includes(step.article.id)));
  const names = new Set(steps.map(step => step.short));
  assert.equal(names.size, steps.length);
  for (const [a, b] of [...comparisons, ...bridges]) {
    assert.ok(a !== b, a + ' / ' + b);
  }
});

test('交互论文的对比链接指向原文对应章节', () => {
  const notes = runInNewContext(read('compare/notes.js') + '\nwindow.paperNotes', { window: {} });
  const papers = Array.from(catalog).filter(article => article.type === 'papers' && article.legacy);
  assert.ok(papers.every(p=>notes[p.id]));
  for (const {id, href} of papers) {
    const html = read(href);
    for (const key of ['demo', 'data', 'end']) {
      const anchor = notes[id][key];
      assert.ok(html.includes('id="' + anchor + '"'), id + '#' + anchor);
    }
  }
});

test('各页引用的本地样式和脚本可读，脚本语法有效', () => {
  const tools = ['explore','history','topology','graph','paths','lab','compare','shelf','radar','daily','trends'];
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
