import { normalize } from './match.mjs';

// Which character a repository belongs to. Weighted so a repo named after her wins over
// one that merely mentions her in the README: the name is a deliberate choice, a README
// mention often is not.
const WEIGHTS = { name: 5, desc: 3, topics: 3, readme: 1 };

function hits(haystack, terms) {
  if (!haystack) return 0;
  const text = normalize(haystack);
  let n = 0;
  for (const term of terms) {
    const needle = normalize(term);
    if (needle && text.includes(needle)) n += 1;
  }
  return n;
}

export function scoreCharacter(entry, character, readmeText) {
  const terms = [character.id, character.zh, character.en].concat(character.aliases || []).filter(Boolean);
  return (
    hits(entry.name || String(entry.full_name || '').split('/')[1], terms) * WEIGHTS.name +
    hits(entry.desc || '', terms) * WEIGHTS.desc +
    hits((entry.topics || []).join(' '), terms) * WEIGHTS.topics +
    hits(readmeText || '', terms) * WEIGHTS.readme
  );
}

/**
 * Pick the owning character. Ties resolve to roster order, which is stable and
 * reviewable; 'other' is only returned when nothing matched at all.
 */
export function assignCharacter(entry, charactersConfig, readmeText) {
  const roster = (charactersConfig && charactersConfig.characters) || [];
  let best = null;
  for (const c of roster) {
    const score = scoreCharacter(entry, c, readmeText);
    if (score <= 0) continue;
    if (!best || score > best.score) best = { id: c.id, score };
  }
  if (best) return best.id;
  return (charactersConfig && charactersConfig.other && charactersConfig.other.id) || 'other';
}

export function characterById(charactersConfig, id) {
  const roster = (charactersConfig && charactersConfig.characters) || [];
  const hit = roster.find((c) => c.id === id);
  if (hit) return hit;
  if (charactersConfig && charactersConfig.other && charactersConfig.other.id === id) return charactersConfig.other;
  return null;
}

export function allCharacterIds(charactersConfig) {
  const roster = (charactersConfig && charactersConfig.characters) || [];
  const ids = roster.map((c) => c.id);
  if (charactersConfig && charactersConfig.other) ids.push(charactersConfig.other.id);
  return ids;
}