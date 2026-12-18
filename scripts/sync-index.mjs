// Regenerate the static library from README. No build step or server is needed to read it.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, file), 'utf8');
const readme = read('README.md');
const html = read('index.html');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Optional short cover lines. New reviews default to their README title and topic illustration.
const covers = {
  '2026-12-18': ['weekly', 'AI 行业周报 · 第 01 期', '从可打断的语音助手到智能体搭建仿真场景，读懂四家团队的六条新进展。'],
  'autoresearch': ['flask', 'Karpathy 的 autoresearch', '让智能体在一张 GPU 上跑一夜，哪些改动值得保留？亲手给四轮实验打分。', 'teal'],
  'rltr': ['picture', 'RLTR 视觉 token 剪枝', '看车身颜色，还是读站牌？换个问题，看看模型会保留图中的哪些区域。', 'indigo'],
  'always-on-agents': ['boxes', '谁来叫醒智能体？', '一次测试失败后，怎样判断要不要自动启动修复，又该由谁验收？'],
  'x-algorithm': ['branches', 'X 推荐算法', '一条熟人的更新和一条陌生人的笔记，改变回复概率，谁的排名会更高？'],
  'reasoning-on-demand': ['split', '按需推理 RoD', '用一笔广告预算试做调度员，判断什么时候该停下来检查智能体的计划。', 'teal'],
  'answer-first-dllm': ['tokens', 'dLLM 的「先答后想」', '如果答案比推理过程更早确定，扩散大模型还能把数学题算对吗？'],
  'beyond-topk': ['document', 'Beyond Top-K', '读一份 780 页的财报，为什么直接翻到原文，比先切块再检索更有效？'],
  'sample-more-reflect-less': ['branches', 'Sample More, Reflect Less', '同样的 token 预算，花在反思和改写上，还是多试几次再投票？', 'indigo'],
  'zero-mem': ['memory', 'Zero-Mem', '不让模型生成额外的 token，怎样给智能体留一份能追溯来处的长期记忆？'],
  'cot-unfaithfulness': ['split', '思维链可信吗？', '模型给出错误答案时，为什么更难从它写下的推理过程里看出破绽？'],
  'touch-vla': ['touch', 'τ 机器人的指尖触觉', '让机械手一边看一边摸，体验触觉如何帮助它完成精细操作。'],
  'decorag-documents': ['focus', 'DeCoRAG', '面对图文混排的文档，先描述整页再局部放大，能帮模型找准证据吗？'],
  'evidence-attribution': ['document', '视觉文档的证据归因', '模型明明读对了文字，却框错了出处。让它复述原文再定位会怎样？'],
  'mxattention-mxfp4': ['matrix', 'MXAttention', '拖动量化标尺，看看缩放系数如何影响 4 位注意力计算的精度。'],
  'sol-attn-video': ['film', 'Sol-Attn', '生成视频时，怎样省下一部分注意力计算，又尽量保留画面细节？'],
  'cfg-diffusion-distillation': ['noise', 'CFG 扩散蒸馏', '两条分支的误差刚好抵消时，怎样看出模型到底有没有学会？'],
  'larec-latent-reasoning': ['branches', 'LaRec', '推荐模型能不能把推理留在内部，省去逐字写出思考过程的时间？'],
  'specbox-agent-serving': ['boxes', 'SpecBox', '智能体还在生成指令时就准备好沙箱，一次工具调用能省多久？'],
  'inference-time-controllers': ['tokens', 'CALM', '训练时轮流换推理策略，模型面对新的解题规则时还能配合吗？'],
  'invisible-reasoning': ['split', '不可见推理', '看起来毫无意义的一串 token，为什么也能帮模型解题？'],
  'memchain-agent-memory': ['document', 'MemChain', '检索出一大段记忆后，智能体如何提取能支撑答案的关键证据？'],
  'cader-long-video': ['film', 'CADER', '看长视频回答问题，模型该在什么时候回看录像、补充证据？'],
  'pivot-sparse-attention': ['matrix', 'PIVOT', '一组相邻的查询能共享多少工作？看看稀疏注意力如何减少重复检索。'],
  'reward-model-memory': ['memory', '奖励模型记住了什么？', '把训练样本换个说法，看看负责打分的模型会怎样改变判断。'],
  'agentic-distillation': ['branches', '智能体的长程规划', '需要连续做很多步决策的任务，如何让智能体从多位老师那里学会规划？'],
  'd-score': ['noise', 'D-Score', '从模型内部的隐藏状态中，能找到回答出现幻觉的信号吗？'],
  'kimi-k3': ['boxes', 'Kimi K3 技术报告', '从注意力到专家分工，拆解一个拥有 2.8 万亿参数的开源模型。'],
};

const topics = new Map([
  ['推理与思维链', ['blue', 'branches']],
  ['检索增强生成', ['teal', 'document']],
  ['LLM 智能体', ['amber', 'boxes']],
  ['AI 安全与对齐', ['rose', 'split']],
  ['具身智能与机器人', ['indigo', 'touch']],
  ['多模态大模型', ['teal', 'focus']],
  ['高效推理与压缩', ['blue', 'matrix']],
  ['视频生成', ['rose', 'film']],
  ['扩散模型', ['indigo', 'noise']],
  ['技术报告', ['blue', 'boxes']],
  ['推荐系统', ['rose', 'branches']],
  ['行业动态', ['blue', 'weekly']],
]);
const sections = new Map(readme.split(/^### /m).slice(1).map(section =>
  [section.match(/`((?:reports|papers|x|news)\/[\w-]+)\/index\.html`/)?.[1], section]));
const pending = new Set(['reports', 'papers', 'x', 'news'].flatMap(dir =>
  readdirSync(join(root, dir), {withFileTypes:true}).filter(f => f.isDirectory()).map(f => dir + '/' + f.name)));
const ids = new Set();
const cards = [];
const briefs = JSON.parse(read('scripts/briefs.json'));
const reviews = [];
const updates = new Map();
for (const line of readme.split('\n')) {
  const row = line.match(/^\| (.+?) \| (.+?) \| \[在线阅读\]\(https:\/\/noblegasesgoo\.github\.io\/report-review\/((papers|reports|x|news)\/([\w-]+))\/\) \|$/);
  if (!row) continue;
  const [, category, caption, path, type, slug] = row;
  if (!pending.delete(path)) throw Error('重复收录或目录不存在 ' + path);
  const report = type === 'reports';
  const topic = report ? '技术报告' : category.match(/（(.+?)）/)?.[1];
  if (!topic) throw Error('请在 README 表格注明方向 ' + path);
  const section = sections.get(path);
  if (!section) throw Error('缺少收录说明 ' + path);
  const original = ['x','news'].includes(type)
    ? section.split('\n\n')[1]?.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    : section.match(/《(.+?)》/)?.[1];
  const id = type === 'papers' && section.match(/arXiv:(\d{4}\.\d{4,5})/)?.[1];
  if (!original || (type === 'papers' && !id)) throw Error('请补充收录说明中的原文标题或 arXiv 编号 ' + path);
  if (id && ids.has(id)) throw Error('重复 arXiv 编号 ' + id);
  if (id) ids.add(id);
  const page = read(path + '/index.html');
  if (id && !page.includes(id)) throw Error('文章中未找到对应 arXiv 编号 ' + path);
  if (!page.includes('href="../../index.html"')) throw Error('缺少返回首页的入口 ' + path);
  const [palette, art] = topics.get(topic) || ['blue', 'document'];
  const [name, ...rest] = caption.replace(/^看懂\s*/, '').split('：');
  const [picture, title, summary, color = palette] = covers[slug] || [art, name, rest.join('：')];
  if (!html.includes('id="art-' + picture + '"')) throw Error('缺少插图 ' + picture);
  const label = {reports:'技术报告', x:'X 技术拆解', news:'行业前沿'}[type];
  const subtitle = type === 'news' ? slug : label;
  const source = id ? `<a class="source" href="https://arxiv.org/abs/${id}" title="${escape(original)}" target="_blank" rel="noopener">arXiv ${id} ↗</a>` : (report ? '' : `<small>${subtitle}</small>`);
  const info = briefs[path];
  if (!info || !/^\d{4}-\d{2}-\d{2}$/.test(info.date)) throw Error('请在 scripts/briefs.json 中补充收录日期 ' + path);
  if (!Array.isArray(info.brief) || info.brief.length !== 3 || !info.brief.every(t=>typeof t==='string' && t.trim()) ||
      !info.focus || !/^[\w-]+$/.test(info.deep) || !page.includes('id="' + info.deep + '"'))
    throw Error('请检查速读文案与深入研究的章节锚点 ' + path);
  const addon = `<!-- reading:start -->
<link rel="stylesheet" href="../../assets/reading.css">
<script defer src="../../assets/catalog.js"></script>
<script defer src="../../assets/reading.js" data-article="${path}"></script>
<!-- reading:end -->`;
  const enhanced = page.includes('<!-- reading:start -->')
    ? page.replace(/<!-- reading:start -->[\s\S]*?<!-- reading:end -->/,addon)
    : page.replace('</head>', addon+'\n</head>');
  if (!enhanced.includes(addon)) throw Error('请检查阅读工具标记 ' + path);
  if (enhanced !== page) {
    if (process.argv.includes('--check')) throw Error('请重新同步阅读工具 ' + path);
    updates.set(join(root,path,'index.html'), enhanced);
  }
  reviews.push({id: path, href: path + '/index.html', type, topic, title, summary,
    arxiv: id || '', original, color, ...info});
  cards.push(`    <article class="${color}" data-type="${type}" data-search="${escape([label, original, caption].join(' '))}">
      <svg class="cover" viewBox="0 0 320 144" aria-hidden="true"><use href="#art-${picture}"/></svg>
      <div class="copy">
        <div class="meta"><span>${escape(topic)}</span>${source}</div>
        <h2><a href="${path}/index.html">${escape(title)}</a></h2>
        <p>${escape(summary)}</p>
      </div>
    </article>`);
}
if (pending.size) throw Error('README 在线访问表缺少 ' + [...pending].join(', '));
const marker = /<!-- catalog:start -->[\s\S]*?<!-- catalog:end -->/;
if (!cards.length || !marker.test(html)) throw Error('找不到目录或目录标记');
const output = html.replace(marker, () => '<!-- catalog:start -->\n' + cards.reverse().join('\n') + '\n    <!-- catalog:end -->');
const catalog = 'window.REVIEWS = ' + JSON.stringify(reviews.reverse(), null, 2) + ';\n';
if (process.argv.includes('--check')) {
  if (catalog !== read('assets/catalog.js')) throw Error('请运行 node scripts/sync-index.mjs 同步文章数据');
  if (output !== html) throw Error('目录需要更新，请运行 node scripts/sync-index.mjs');
} else {
  for (const [file, content] of updates) writeFileSync(file,content);
  if (output !== html) writeFileSync(join(root, 'index.html'), output);
  writeFileSync(join(root, 'assets/catalog.js'), catalog);
}
console.log('目录已同步，共 ' + cards.length + ' 篇。');
