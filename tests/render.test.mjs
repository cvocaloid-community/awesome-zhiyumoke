import test from 'node:test';
import assert from 'node:assert/strict';
import { renderStats, renderSections, entryLine, renderTagDocs, renderExcludedDoc } from '../scripts/lib/render.mjs';

const BT = String.fromCharCode(96);

const tagsConfig = {
  tags: [
    { id: 'desktop-pet', zh: '桌面宠物', en: 'Desktop Pet', kind: 'topic', order: 1 },
    { id: 'tts-ai', zh: '语音合成', en: 'TTS', kind: 'topic', order: 2 },
    { id: 'other', zh: '其他', en: 'Other', kind: 'feature', order: 99 }
  ]
};

function entry(over) {
  return {
    full_name: 'alice/pet',
    desc: '一个洛天依桌宠',
    stars: 10,
    language: 'TypeScript',
    pushed_at: '2026-01-05T00:00:00Z',
    tags: ['desktop-pet', 'other'],
    ...over
  };
}

test('an entry line carries stars, language, tags and description', () => {
  const line = entryLine(entry({}), { lang: 'zh', tagsConfig });
  assert.match(line, /\[alice\/pet\]\(https:\/\/github\.com\/alice\/pet\)/);
  assert.match(line, /★10/);
  assert.match(line, /TypeScript/);
  assert.match(line, /标签: 桌面宠物, 其他/);
  assert.match(line, /一个洛天依桌宠/);
});

test('a ranked line is numbered and a featured line is not', () => {
  assert.match(entryLine(entry({}), { lang: 'zh', tagsConfig, rank: 7 }), /^7\. /);
  assert.doesNotMatch(entryLine(entry({}), { lang: 'zh', tagsConfig }), /^[0-9]+\. /);
});

test('a superseded entry says where it went', () => {
  const line = entryLine(entry({ supersededBy: 'bob/pet' }), { lang: 'zh', tagsConfig });
  assert.match(line, /原仓库已失效/);
  assert.match(line, /bob\/pet/);
});

test('stats report counts by topic tag and the build date', () => {
  const out = renderStats([entry({}), entry({ full_name: 'b/x', tags: ['tts-ai', 'other'] })], tagsConfig, 'zh');
  assert.match(out, /2 个仓库/);
  assert.match(out, /构建于 \d{4}-\d{2}-\d{2}/);
  assert.match(out, /桌面宠物 \| 1/);
});

test('sections appear in the required order', () => {
  const out = renderSections({ entries: [entry({})], featuredNames: [], tagsConfig, lang: 'zh', lowEntries: [], excludedCount: 0 });
  const order = ['精选列表', '推荐列表', '排行列表', '相关性较低列表', '已排除列表', '标签排行'].map((h) => out.indexOf(h));
  for (let i = 1; i < order.length; i += 1) assert.ok(order[i] > order[i - 1], 'section order: ' + i);
});

test('the excluded section is a single link, never a list', () => {
  const out = renderSections({ entries: [entry({})], featuredNames: [], tagsConfig, lang: 'zh', lowEntries: [], excludedCount: 42 });
  const start = out.indexOf('已排除列表');
  // Stop at the next section: the tag section legitimately contains markdown links.
  const end = out.indexOf('## 标签排行', start);
  const block = out.slice(start, end === -1 ? out.length : end);
  assert.match(block, /docs\/EXCLUDED\.md/);
  assert.match(block, /42/);
  assert.doesNotMatch(block, /^- \[/m, 'no entries listed inline');
});

test('featured entries render without a rank and stay out of recommended', () => {
  const out = renderSections({ entries: [entry({ full_name: 'a/f' })], featuredNames: ['a/f'], tagsConfig, lang: 'zh', lowEntries: [], excludedCount: 0 });
  const featured = out.slice(out.indexOf('精选列表'), out.indexOf('推荐列表'));
  assert.match(featured, /a\/f/);
  assert.doesNotMatch(featured, /^1\. /m);
  const recommended = out.slice(out.indexOf('推荐列表'), out.indexOf('排行列表'));
  assert.doesNotMatch(recommended, /a\/f/);
});

test('low relevance entries are listed with their reason', () => {
  const out = renderSections({ entries: [], featuredNames: [], tagsConfig, lang: 'zh', lowEntries: [{ full_name: 'l/x', desc: '弱相关', stars: 3 }], excludedCount: 0 });
  assert.match(out, /l\/x/);
  assert.match(out, /弱相关/);
});

test('tag documents have an overview and one file per used tag', () => {
  const docs = renderTagDocs([entry({})], tagsConfig, 'zh');
  assert.match(docs.overview, /桌面宠物/);
  assert.equal(docs.perTag.has('desktop-pet'), true);
  assert.match(docs.perTag.get('desktop-pet'), /alice\/pet/);
});

test('the excluded document lists both excluded and rejected with reasons', () => {
  const out = renderExcludedDoc([{ full_name: 'e/x', reason: 'archived' }], [{ full_name: 'r/y', reason: '无关' }], 'zh');
  assert.match(out, /e\/x.*archived/);
  assert.match(out, /r\/y.*无关/);
});