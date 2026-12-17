import fs from 'node:fs';
import path from 'node:path';

// The catalog's real risk is not code loss -- Software Heritage keeps the Git history.
// It is losing the *record*: which repositories were listed, when, at which commit, and
// what they claimed to be. A repo that disappears takes its description, topics and last
// commit SHA with it, and without those you cannot even look it up in an archive.
//
// So the snapshot is deliberately small: a few KB per entry, committed daily.

export const SNAPSHOT_DIR = 'data/archive/snapshots';

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function snapshotPath(root, day) {
  return path.join(root, SNAPSHOT_DIR, (day || today()) + '.json');
}

/** One entry's durable facts, independent of whether the repo still exists. */
export function snapshotEntry(entry, extra) {
  const e = extra || {};
  return {
    id: entry.id,
    full_name: entry.full_name,
    aliases: entry.aliases || [],
    category: entry.category,
    desc: entry.desc || '',
    stars: entry.stars || 0,
    language: entry.language || null,
    pushed_at: entry.pushed_at || null,
    archived: !!entry.archived,
    added_at: entry.added_at || null,
    // Filled from the live API; null when the repo was already gone.
    head_sha: e.head_sha || null,
    license: e.license || null,
    topics: e.topics || [],
    // Software Heritage archival state, so a dead repo can still be found.
    swh_status: e.swh_status || null,
    swh_origin: e.swh_origin || null
  };
}

export function writeSnapshot(root, day, payload, options) {
  const opts = options || {};
  const file = snapshotPath(root, day);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const body = JSON.stringify(payload, null, 2) + '\n';
  if (opts.dryRun) return { file, wrote: false, bytes: body.length };
  // Deterministic: an unchanged catalog must produce a byte-identical file, otherwise
  // every run commits noise.
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === body) return { file, wrote: false, bytes: body.length };
  fs.writeFileSync(file, body);
  return { file, wrote: true, bytes: body.length };
}

export function readSnapshot(root, day) {
  const file = snapshotPath(root, day);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

export function listSnapshots(root) {
  const dir = path.join(root, SNAPSHOT_DIR);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort();
}

/** Entries present now but absent from the most recent earlier snapshot. */
export function diffAdded(root, currentNames) {
  const all = listSnapshots(root);
  if (!all.length) return currentNames.slice();
  const latest = all[all.length - 1];
  const prev = JSON.parse(fs.readFileSync(path.join(root, SNAPSHOT_DIR, latest), 'utf8'));
  const before = new Set((prev.entries || []).map((e) => String(e.full_name).toLowerCase()));
  return currentNames.filter((n) => !before.has(String(n).toLowerCase()));
}