import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from './lib/util.mjs';
import { loadRegistry, readmePath, saveRegistry } from './lib/registry.mjs';
import { renderReadme, renderTagDocs, renderRankingDoc, renderExcludedDoc } from './lib/render.mjs';

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

function writeIfChanged(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === content) return false;
  fs.writeFileSync(file, content, 'utf8');
  return true;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = path.resolve(args.root || process.cwd());
  const registry = loadRegistry(root);
  const dryRun = !!args['dry-run'];

  const tagsConfig = readJson(path.join(root, 'data/tags.json'), { tags: [] });
  const featured = readJson(path.join(root, 'data/curated/featured.json'), { entries: [] });
  const featuredNames = (featured.entries || []).map((e) => e.full_name);
  const low = readJson(path.join(root, 'data/entries/low.json'), { entries: [] });
  const subrepos = readJson(path.join(root, 'data/subrepos.json'), { subrepos: [] });
  const excludedCount = registry.excluded.entries.length + registry.rejected.entries.length;
  const siteUrl = args.site || null;

  const results = [];
  for (const lang of ['zh', 'en']) {
    const file = readmePath(root, lang);
    if (!fs.existsSync(file)) { results.push({ file: path.basename(file), status: 'missing-template' }); continue; }
    const template = fs.readFileSync(file, 'utf8');
    const rendered = renderReadme(template, registry, lang, {
      tagsConfig, featuredNames, lowEntries: low.entries || [], excludedCount,
      subrepos: subrepos.subrepos || [], siteUrl, isMain: !!args.main
    });
    const changed = rendered !== template;
    if (changed && !dryRun) fs.writeFileSync(file, rendered, 'utf8');
    results.push({ file: path.basename(file), changed });
  }

  // Tag documents are generated in Chinese only: they are ranking tables, and a second
  // language would double the file count for no navigational benefit.
  if (!dryRun) {
    const docs = renderTagDocs(registry.listed.entries, tagsConfig, 'zh');
    writeIfChanged(path.join(root, 'docs/TAGS.md'), docs.overview);
    for (const [id, content] of docs.perTag) writeIfChanged(path.join(root, 'docs/tags/' + id + '.md'), content);
    writeIfChanged(path.join(root, 'docs/RANKING.md'), renderRankingDoc(registry.listed.entries, featuredNames, tagsConfig, 'zh'));
    writeIfChanged(path.join(root, 'docs/EXCLUDED.md'), renderExcludedDoc(registry.excluded.entries, registry.rejected.entries, 'zh'));
  }

  if (!dryRun) saveRegistry(registry, { dryRun: false });
  console.log(JSON.stringify({ dryRun, results, tags: (tagsConfig.tags || []).length }, null, 2));
}

main();