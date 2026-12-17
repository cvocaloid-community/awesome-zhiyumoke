// Software Heritage is the Internet Archive's source-code branch: it keeps Git history
// permanently and independently of GitHub. Nothing in this catalog was archived there when
// this was written, which means a deleted repo currently leaves no trace at all.
//
// The public API needs no key. Two things matter for correctness:
//   1. Saving is asynchronous -- the request returns a task, not a result.
//   2. Asking to save something already archived is harmless and returns quickly.
const API = 'https://archive.softwareheritage.org/api/1';

export function originUrl(fullName) {
  return 'https://github.com/' + fullName;
}

/** Has SWH already archived this origin? Returns null when unknown/absent. */
export async function archivedOrigin(fullName, options) {
  const opts = options || {};
  const url = API + '/origin/' + encodeURIComponent(originUrl(fullName)) + '/get/';
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(opts.timeout || 20000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('SWH origin lookup failed: HTTP ' + res.status);
  const data = await res.json();
  return { url: data.url, visit_types: data.visit_types || [] };
}

/** Ask SWH to archive this origin. Idempotent from the caller's point of view. */
export async function requestSave(fullName, options) {
  const opts = options || {};
  const url = API + '/origin/save/git/url/' + encodeURIComponent(originUrl(fullName)) + '/';
  const res = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(opts.timeout || 30000)
  });
  if (res.status === 429) return { status: 'rate-limited' };
  if (!res.ok) return { status: 'error', code: res.status };
  const data = await res.json();
  // A save request carries a task id; the actual crawl happens later.
  return { status: 'requested', task: data.save_task_id || data.id || null };
}

export function browseUrl(fullName) {
  return 'https://archive.softwareheritage.org/browse/origin/?origin_url=' + encodeURIComponent(originUrl(fullName));
}