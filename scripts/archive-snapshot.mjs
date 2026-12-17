import path from 'node:path';
import fs from 'node:fs';
import { createClient } from './lib/github.mjs';
import { loadRegistry } from './lib/registry.mjs';
import { parseArgs, nowIso } from './lib/util.mjs';
import { snapshotEntry, writeSnapshot, diffAdded, listSnapshots } from './lib/snapshot.mjs';

function previousSnapshot(root) {
  const all = listSnapshots(root);
  if (!all.length) return null;
  try {
    return JSON.parse(fs.readFileSync(path.join(root, 'data/archive/snapshots', all[all.length - 1]), 'utf8'));
  } catch {
    return null;
  }
}
import { archivedOrigin, requestSave, browseUrl } from './lib/swh.mjs';

function today() {
  return nowIso().slice(0, 10);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = path.resolve(args.root || process.cwd());
  const registry = loadRegistry(root);
  const dryRun = !!args['dry-run'];
  const save = args.save !== 'false' && args.save !== false;
  // First run has no baseline, so everything looks new. A hard cap keeps one run bounded;
  // subsequent runs pick up the remainder because each snapshot records what it captured.
  const limit = Number(args.limit || 40);
  const token = args.token || process.env.GITHUB_TOKEN;
  if (!token && !dryRun) throw new Error('GITHUB_TOKEN required');
  const client = token ? createClient({ token, repo: args.repo || 'luotianyi-community/awesome-luotianyi' }) : null;

  const names = registry.listed.entries.map((e) => e.full_name);
  const added = diffAdded(root, names);
  const addedSet = new Set(added.map((n) => n.toLowerCase()));
  // Only new entries get a live API call by default: the rest are already captured in
  // yesterday's snapshot, and re-reading 115 repos every day wastes the rate limit.
  // A daily full pass over every repo is both slow and pointless: unchanged entries are
  // already recorded in an earlier snapshot. Capture what changed, and let --all force a
  // complete re-read when that is actually wanted.
  // Entries captured in an earlier snapshot keep their recorded facts; only the ones with
  // no record yet get a live look. That makes a full pass converge over several runs
  // instead of re-reading the same first 40 every day.
  const previous = previousSnapshot(root);
  const knownByName = new Map();
  for (const e of (previous && previous.entries) || []) knownByName.set(String(e.full_name).toLowerCase(), e);
  const needsCapture = registry.listed.entries.filter((e) => args.all || !knownByName.has(String(e.full_name).toLowerCase()));
  const targets = needsCapture.slice(0, limit > 0 ? limit : needsCapture.length);

  const entries = [];
  let live = 0, gone = 0, saveRequests = 0;
  for (const entry of targets) {
    const isNew = addedSet.has(String(entry.full_name).toLowerCase());
    let extra = {};
    if (client && (isNew || args.all)) {
      live += 1;
      const repo = await client.repo(entry.full_name);
      if (repo) {
        extra.head_sha = repo.default_branch ? await client.headSha(entry.full_name, repo.default_branch) : null;
        extra.license = (repo.license && repo.license.spdx_id) || null;
        extra.topics = repo.topics || [];
      } else {
        // The repo is already gone. The snapshot becomes the only record of it.
        gone += 1;
      }
    }
    if (save) {
      try {
        const known = await archivedOrigin(entry.full_name);
        if (known) {
          extra.swh_status = 'archived';
          extra.swh_origin = known.url;
        } else {
          const req = await requestSave(entry.full_name);
          extra.swh_status = req.status;
          extra.swh_origin = browseUrl(entry.full_name);
          if (req.status === 'requested') saveRequests += 1;
          if (req.status === 'rate-limited') break;
        }
      } catch (err) {
        extra.swh_status = 'error: ' + err.message.slice(0, 60);
      }
    }
    entries.push(snapshotEntry(entry, extra));
  }

  // Everything not re-read this run is carried over verbatim, so each snapshot is a
  // complete picture of the catalog rather than only the slice this run happened to touch.
  const captured = new Set(entries.map((e) => String(e.full_name).toLowerCase()));
  const carried = [];
  for (const entry of registry.listed.entries) {
    const key = String(entry.full_name).toLowerCase();
    if (captured.has(key)) continue;
    const prior = knownByName.get(key);
    if (prior) carried.push(prior);
  }
  const all = entries.concat(carried);
  const payload = {
    generated_at: nowIso(),
    day: today(),
    total: registry.listed.entries.length,
    captured: all.length,
    freshly_read: entries.length,
    added_since_last: added,
    entries: all
  };
  const out = writeSnapshot(root, today(), payload, { dryRun });
  console.log(JSON.stringify({
    dryRun,
    day: today(),
    snapshots: listSnapshots(root).length,
    captured: all.length,
    freshly_read: entries.length,
    new_entries: added.length,
    live_lookups: live,
    missing_repos: gone,
    swh_save_requests: saveRequests,
    wrote: out.wrote,
    bytes: out.bytes
  }, null, 2));
}

const invokedDirectly = process.argv[1] && /archive-snapshot\.mjs$/.test(process.argv[1]);
if (invokedDirectly) {
  main().catch((err) => {
    console.error('[archive] failed: ' + err.message);
    process.exit(err.name === 'RateLimitError' ? 2 : 1);
  });
}