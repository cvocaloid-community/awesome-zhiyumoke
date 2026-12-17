import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { snapshotEntry, writeSnapshot, readSnapshot, listSnapshots, diffAdded } from '../scripts/lib/snapshot.mjs';
import { originUrl, browseUrl } from '../scripts/lib/swh.mjs';

function tmpRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'lty-arch-'));
}

test('a snapshot keeps the facts that survive the repo being deleted', () => {
  const e = snapshotEntry({ id: 7, full_name: 'a/b', category: 'desktop-pet', desc: 'x', stars: 3, language: 'Go', pushed_at: '2026-01-01T00:00:00Z', added_at: '2026-01-01' }, { head_sha: 'abc123', license: 'MIT', topics: ['t'], swh_status: 'archived' });
  assert.equal(e.head_sha, 'abc123');
  assert.equal(e.license, 'MIT');
  assert.equal(e.swh_status, 'archived');
  assert.equal(e.full_name, 'a/b');
});

test('a missing repo records null rather than throwing', () => {
  const e = snapshotEntry({ id: 1, full_name: 'gone/x', category: 'docs' }, {});
  assert.equal(e.head_sha, null);
  assert.equal(e.swh_status, null);
});

test('writing the same content twice does not rewrite the file', () => {
  const root = tmpRoot();
  const payload = { day: '2026-01-01', entries: [{ full_name: 'a/b' }] };
  const first = writeSnapshot(root, '2026-01-01', payload);
  const second = writeSnapshot(root, '2026-01-01', payload);
  assert.equal(first.wrote, true);
  assert.equal(second.wrote, false, 'an unchanged catalog must not create commit noise');
});

test('dry run never touches the disk', () => {
  const root = tmpRoot();
  const out = writeSnapshot(root, '2026-01-01', { entries: [] }, { dryRun: true });
  assert.equal(out.wrote, false);
  assert.equal(listSnapshots(root).length, 0);
});

test('snapshots round-trip and list in date order', () => {
  const root = tmpRoot();
  writeSnapshot(root, '2026-01-02', { entries: [{ full_name: 'b/b' }] });
  writeSnapshot(root, '2026-01-01', { entries: [{ full_name: 'a/a' }] });
  assert.deepEqual(listSnapshots(root), ['2026-01-01.json', '2026-01-02.json']);
  assert.equal(readSnapshot(root, '2026-01-01').entries[0].full_name, 'a/a');
  assert.equal(readSnapshot(root, '2026-01-03'), null);
});

test('diffAdded reports only entries missing from the last snapshot', () => {
  const root = tmpRoot();
  writeSnapshot(root, '2026-01-01', { entries: [{ full_name: 'a/a' }] });
  assert.deepEqual(diffAdded(root, ['a/a', 'b/b']), ['b/b']);
});

test('with no snapshot at all every entry counts as new', () => {
  assert.deepEqual(diffAdded(tmpRoot(), ['a/a', 'b/b']), ['a/a', 'b/b']);
});

test('software heritage urls are encoded correctly', () => {
  assert.equal(originUrl('a/b'), 'https://github.com/a/b');
  assert.match(browseUrl('a/b'), /origin_url=https%3A%2F%2Fgithub.com%2Fa%2Fb/);
});