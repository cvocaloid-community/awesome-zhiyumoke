import fs from 'node:fs';
import path from 'node:path';
import { loadRegistry, listFor, readmePath, STATUSES } from './lib/registry.mjs';
import { loadRules } from './lib/match.mjs';
import { renderReadme } from './lib/render.mjs';
import { buildRanking, RANK_RENDER_LIMIT } from './lib/rank.mjs';
import { parseArgs } from './lib/util.mjs';

// The renderer takes curated data (featured, tags, low-relevance) that validate must feed
// identically, otherwise "stale" is reported on every run.
function readJsonSafe(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

function renderExtras(root) {
  return {
    tagsConfig: readJsonSafe(path.join(root, 'data/tags.json'), { tags: [] }),
    featuredNames: (readJsonSafe(path.join(root, 'data/curated/featured.json'), { entries: [] }).entries || []).map((e) => e.full_name),
    lowEntries: readJsonSafe(path.join(root, 'data/entries/low.json'), { entries: [] }).entries || [],
    excludedCount: 0,
    isMain: false,
    subrepos: []
  };
}

// excludedCount depends on the registry, so it cannot live in the static extras above.
function extrasFor(root, registry) {
  const base = renderExtras(root);
  base.excludedCount = registry.excluded.entries.length + registry.rejected.entries.length;
  return base;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = path.resolve(args.root || process.cwd());
  const errors = [];
  const warnings = [];
  const registry = loadRegistry(root);
  const rules = loadRules(registry.paths.rules);
  const categories = new Set((registry.taxonomy.categories || []).map((item) => item.id));

  if (!categories.size) errors.push('taxonomy has no categories');
  if (!rulersOk(rules)) errors.push('detection rules failed to load');

  const listedIds = new Map();
  const listedNames = new Map();
  for (const entry of registry.listed.entries) {
    if (entry.id === undefined || entry.id === null) errors.push('listed entry without id: ' + entry.full_name);
    if (!entry.full_name || !/^[^/]+\/[^/]+$/.test(entry.full_name)) errors.push('listed entry bad full_name: ' + JSON.stringify(entry.full_name));
    if (!categories.has(entry.category)) errors.push('unknown category "' + entry.category + '" for ' + entry.full_name);
    if (listedIds.has(String(entry.id))) errors.push('duplicate listed id ' + entry.id + ' (' + entry.full_name + ' / ' + listedIds.get(String(entry.id)) + ')');
    listedIds.set(String(entry.id), entry.full_name);
    const lower = entry.full_name.toLowerCase();
    if (listedNames.has(lower)) errors.push('duplicate listed full_name ' + entry.full_name);
    listedNames.set(lower, entry);
    for (const alias of entry.aliases || []) {
      const key = String(alias).toLowerCase();
      if (listedNames.has(key) && listedNames.get(key) !== entry) errors.push('alias collides with listed entry: ' + alias);
    }
    if (!entry.desc || entry.desc.length < 3) warnings.push('thin description: ' + entry.full_name);
    // A successor pointer must name a real listed entry, or the README links to a dead end
    // twice over: the original is gone and the replacement does not exist either.
    for (const field of ['supersededBy', 'supersedes']) {
      const target = entry[field];
      if (!target) continue;
      if (!/^[^/]+\/[^/]+$/.test(String(target))) errors.push(field + ' must be owner/repo: ' + entry.full_name + ' -> ' + target);
      else if (!registry.listed.entries.some((e) => String(e.full_name).toLowerCase() === String(target).toLowerCase())) {
        warnings.push(field + ' points outside the listed set: ' + entry.full_name + ' -> ' + target);
      }
    }
    if (!entry.added_at) warnings.push('missing added_at: ' + entry.full_name);
    if (!entry.source) warnings.push('missing source: ' + entry.full_name);
    if (!Array.isArray(entry.evidence) || entry.evidence.length === 0) warnings.push('missing evidence: ' + entry.full_name);
    if (entry.archived) warnings.push('listed entry is archived: ' + entry.full_name);
  }

  for (const status of ['excluded', 'rejected']) {
    const seen = new Set();
    for (const entry of listFor(registry, status)) {
      if (entry.id !== undefined && entry.id !== null) {
        const key = String(entry.id);
        if (seen.has(key)) errors.push('duplicate ' + status + ' id ' + key + ' (' + entry.full_name + ')');
        seen.add(key);
        if (listedIds.has(key)) errors.push(status + ' entry also listed: ' + entry.full_name);
      }
      if (!entry.reason) errors.push(status + ' entry without reason: ' + entry.full_name);
      if (!entry.full_name) errors.push(status + ' entry without full_name');
    }
  }

  const queueIds = new Set();
  // A repo in a terminal state must never reappear in the queue. Checking only listed
  // let an excluded repo be enqueued again, so it sat in two states at once and could
  // be approved despite having been deliberately kept out.
  const terminalNames = new Map();
  for (const status of ['listed', 'excluded', 'rejected']) {
    for (const entry of listFor(registry, status)) {
      if (entry.full_name) terminalNames.set(String(entry.full_name).toLowerCase(), status);
    }
  }
  for (const entry of registry.queue.entries) {
    const key = String(entry.id);
    if (queueIds.has(key)) errors.push('duplicate queue id ' + key);
    queueIds.add(key);
    if (listedIds.has(key)) errors.push('queue entry already listed: ' + entry.full_name);
    const settled = terminalNames.get(String(entry.full_name || '').toLowerCase());
    if (settled && !listedIds.has(key)) errors.push('queue entry already ' + settled + ': ' + entry.full_name);
  }

  for (const lang of ['zh', 'en']) {
    const file = readmePath(root, lang);
    if (!fs.existsSync(file)) {
      errors.push('missing ' + path.basename(file));
      continue;
    }
    const text = fs.readFileSync(file, 'utf8');
    if (!text.includes('<!-- BEGIN:ENTRIES -->') || !text.includes('<!-- END:ENTRIES -->')) {
      errors.push(path.basename(file) + ' missing ENTRIES markers');
      continue;
    }
    const expected = renderReadme(text, registry, lang, extrasFor(root, registry));
    if (expected !== text) errors.push(path.basename(file) + ' is stale: run node scripts/render-readme.mjs');
    // Only the first RANK_RENDER_LIMIT entries appear in the README; the rest are in
    // docs/RANKING.md by design. Check the visible slice, and confirm the overflow
    // document exists when there is one.
    const ranking = buildRanking(registry.listed.entries, extrasFor(root, registry).featuredNames);
    for (const item of ranking.all.slice(0, RANK_RENDER_LIMIT)) {
      if (!text.includes('[' + item.entry.full_name + ']')) errors.push(path.basename(file) + ' missing entry ' + item.entry.full_name);
    }
    if (ranking.rest.length) {
      const overflow = path.join(root, 'docs', lang === 'en' ? 'RANKING.en.md' : 'RANKING.md');
      if (!fs.existsSync(overflow)) errors.push('missing overflow document: ' + path.relative(root, overflow));
      else {
        const overflowText = fs.readFileSync(overflow, 'utf8');
        for (const item of ranking.rest) {
          if (!overflowText.includes('[' + item.entry.full_name + ']')) errors.push('RANKING missing entry ' + item.entry.full_name);
        }
      }
    }
  }

  const payload = { ok: errors.length === 0, listed: registry.listed.entries.length, excluded: registry.excluded.entries.length, rejected: registry.rejected.entries.length, queue: registry.queue.entries.length, errors, warnings: warnings.slice(0, 20) };
  console.log(JSON.stringify(payload, null, 2));
  process.exit(errors.length ? 1 : 0);
}

function rulersOk(rules) {
  return !!(rules && rules.thresholds && typeof rules.thresholds.queue === 'number' && Array.isArray(rules.search_queries));
}

void STATUSES;
main();
