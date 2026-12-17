import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRanking, byTag, tagCounts, RANK_RENDER_LIMIT, RECOMMEND_COUNT } from '../scripts/lib/rank.mjs';
import { assignTags, validateTags, MIN_TAGS, MAX_TAGS } from '../scripts/lib/tags.mjs';
import { assignCharacter, characterById, allCharacterIds } from '../scripts/lib/character.mjs';

function e(name, stars, extra) {
  return { full_name: name, stars, tags: ['docs', 'other'], ...(extra || {}) };
}

const tagsConfig = {
  tags: [
    { id: 'docs', zh: '文档', en: 'Docs', kind: 'topic', order: 1, keywords: ['doc', '文档'] },
    { id: 'tts-ai', zh: '语音', en: 'TTS', kind: 'topic', order: 2, keywords: ['tts', '语音'] },
    { id: 'other', zh: '其他', en: 'Other', kind: 'feature', order: 99, keywords: [] }
  ]
};

test('recommended is the top 5 non-featured entries with stars', () => {
  const entries = [];
  for (let i = 1; i <= 10; i += 1) entries.push(e('a/r' + i, i * 10));
  const r = buildRanking(entries, []);
  assert.equal(r.recommended.length, RECOMMEND_COUNT);
  assert.deepEqual(r.recommended.map((x) => x.entry.full_name), ['a/r10', 'a/r9', 'a/r8', 'a/r7', 'a/r6']);
  assert.equal(r.recommended[0].rank, 1);
});

test('featured entries never appear in recommended or ranked', () => {
  const entries = [e('a/big', 100), e('a/small', 5)];
  const r = buildRanking(entries, ['a/big']);
  assert.deepEqual(r.featured.map((x) => x.full_name), ['a/big']);
  assert.equal(r.recommended.some((x) => x.entry.full_name === 'a/big'), false);
  assert.equal(r.ranked.some((x) => x.entry.full_name === 'a/big'), false);
});

test('zero-star entries are never recommended', () => {
  const entries = [e('a/one', 1), e('a/zero', 0)];
  const r = buildRanking(entries, []);
  assert.deepEqual(r.recommended.map((x) => x.entry.full_name), ['a/one']);
  assert.equal(r.recommended.some((x) => x.entry.full_name === 'a/zero'), false);
});

test('ranking numbers start at 6', () => {
  const entries = [];
  for (let i = 1; i <= 8; i += 1) entries.push(e('a/r' + i, i * 10));
  const r = buildRanking(entries, []);
  assert.equal(r.ranked[0].rank, 6, 'first ranked entry is #6');
  assert.equal(r.ranked[0].entry.full_name, 'a/r3');
});

test('fewer than 5 starred entries does not pad the recommended list', () => {
  const entries = [e('a/one', 9), e('a/two', 8), e('a/zero', 0)];
  const r = buildRanking(entries, []);
  assert.equal(r.recommended.length, 2);
  assert.equal(r.ranked[0].rank, 3, 'numbering still follows pool position');
});

test('ties break by full_name so the order is stable', () => {
  const entries = [e('z/same', 10), e('a/same', 10)];
  const r = buildRanking(entries, []);
  assert.deepEqual(r.recommended.map((x) => x.entry.full_name), ['a/same', 'z/same']);
});

test('entries beyond the render limit go to rest', () => {
  const entries = [];
  for (let i = 1; i <= RANK_RENDER_LIMIT + 5; i += 1) entries.push(e('a/r' + i, i));
  const r = buildRanking(entries, []);
  assert.equal(r.rest.length, 5);
  assert.equal(r.all.length, entries.length);
});

test('byTag filters and sorts by stars', () => {
  const entries = [e('a/x', 5, { tags: ['docs'] }), e('a/y', 9, { tags: ['docs', 'tts-ai'] }), e('a/z', 50, { tags: ['tts-ai'] })];
  assert.deepEqual(byTag(entries, 'docs').map((x) => x.full_name), ['a/y', 'a/x']);
  assert.equal(tagCounts(entries).get('docs'), 2);
});

test('assignTags always produces 2-5 valid tags', () => {
  const entry = { full_name: 'a/b', desc: 'tts 语音 文档 doc', category: 'tts-ai', topics: [] };
  const tags = assignTags(entry, tagsConfig, null);
  assert.ok(tags.length >= MIN_TAGS && tags.length <= MAX_TAGS);
  assert.equal(tags[0], 'tts-ai', 'category is the primary tag');
  assert.deepEqual(validateTags({ tags }, tagsConfig), []);
});

test('manual tags override the automatic ones', () => {
  const entry = { full_name: 'a/b', desc: '', category: 'docs', topics: [] };
  const tags = assignTags(entry, tagsConfig, { 'a/b': ['tts-ai', 'other'] });
  assert.deepEqual(tags, ['tts-ai', 'other']);
});

test('assignTags is deterministic', () => {
  const entry = { full_name: 'a/b', desc: '语音 doc', category: 'docs', topics: [] };
  assert.deepEqual(assignTags(entry, tagsConfig, null), assignTags(entry, tagsConfig, null));
});

test('validateTags rejects too few, too many and unknown tags', () => {
  assert.ok(validateTags({ tags: ['docs'] }, tagsConfig).length > 0);
  assert.ok(validateTags({ tags: ['docs', 'other', 'tts-ai', 'docs', 'other', 'tts-ai'] }, tagsConfig).length > 0);
  assert.ok(validateTags({ tags: ['docs', 'nope'] }, tagsConfig).length > 0);
});

const chars = {
  characters: [
    { id: 'luotianyi', zh: '洛天依', en: 'Luo Tianyi', aliases: ['天依', 'luotianyi'] },
    { id: 'yanhe', zh: '言和', en: 'Yan He', aliases: ['言和'] }
  ],
  other: { id: 'other', zh: '其他' }
};

test('a repo named after a character belongs to that character', () => {
  assert.equal(assignCharacter({ full_name: 'a/luotianyi-pet', name: 'luotianyi-pet', desc: '' }, chars, ''), 'luotianyi');
});

test('name beats a passing README mention', () => {
  assert.equal(assignCharacter({ full_name: 'a/yanhe-app', name: 'yanhe-app', desc: '' }, chars, '洛天依 洛天依 洛天依'), 'yanhe');
});

test('unrelated repos fall back to other', () => {
  assert.equal(assignCharacter({ full_name: 'a/thing', name: 'thing', desc: 'nothing here' }, chars, ''), 'other');
});

test('character lookups cover roster and other', () => {
  assert.equal(characterById(chars, 'yanhe').zh, '言和');
  assert.equal(characterById(chars, 'other').id, 'other');
  assert.equal(characterById(chars, 'nope'), null);
  assert.deepEqual(allCharacterIds(chars), ['luotianyi', 'yanhe', 'other']);
});