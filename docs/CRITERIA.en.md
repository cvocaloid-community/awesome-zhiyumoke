# Inclusion Criteria (CRITERIA)

中文 | **English**

This document expands the “Scoring and Thresholds” section of [GOVERNANCE.en.md](./GOVERNANCE.en.md): **which repositories belong on this list, and which do not**. The criteria are written as decision tables so that rulings are reproducible — hand the same repository to a different reviewer and the conclusion should be identical.

## Table of Contents

- [1. One-Sentence Standard](#1-one-sentence-standard)
- [2. Decision Flow](#2-decision-flow)
- [3. Mandatory Requirements (All Must Pass for Inclusion)](#3-mandatory-requirements-all-must-pass-for-inclusion)
- [4. Bonus Points (Do Not Affect Inclusion, Only Ranking)](#4-bonus-points-do-not-affect-inclusion-only-ranking)
- [5. Exclusion Criteria (Any Single Hit Excludes)](#5-exclusion-criteria-any-single-hit-excludes)
- [6. Category Assignment](#6-category-assignment)
- [7. Edge Cases](#7-edge-cases)
- [8. Rulings on Common Disputes](#8-rulings-on-common-disputes)
- [9. Choosing Between Exclude and Reject](#9-choosing-between-exclude-and-reject)

---

## 1. One-Sentence Standard

**A repository must take Zhiyu Moke (Zhiyu Moke / 徵羽摩柯 / Vsinger, the Chinese VOCALOID scene) as its subject or be explicitly related to her, and it must be non-empty with real content.**

Both conditions are required:

- **Topicality**: the repository does not merely mention her in passing — she, or something directly connected to her, is the reason the repository exists;
- **Substance**: it is not an empty shell, not a placeholder, not scaffolding with a one-line README.

The order of evaluation is always the same: exclusion criteria first (any hit is a veto), then the mandatory requirements (all must pass), and only then the bonus points (which set ranking, not inclusion).

## 2. Decision Flow

```text
Take owner/repo
  |
  +-- 1) Any exclusion hit? --yes--> excluded (technical) or rejected (manual), stop
  |
  +-- 2) All mandatory requirements pass? --no--> rejected (reason: insufficient relevance), stop
  |
  +-- 3) Fits one of the 9 categories? --no--> discuss whether to add a category; hold inclusion
  |
  +-- 4) Pass --> /approve <category-id>, write evidence, stop
```

## 3. Mandatory Requirements (All Must Pass for Inclusion)

Every item below is a **hard requirement**; missing even one means the repository is not included. When making a ruling, record the exact place you relied on — that is the `evidence` field.

| # | Requirement | How to Verify | If Not Met |
| --- | --- | --- | --- |
| M1 | The repository description (About) or README **explicitly contains** one of `徵羽摩柯` / `Zhiyu Moke` / `ZhiyuMoke` / `徵羽摩柯` / `Vsinger` | Open the repository home page and read the About; search the README for the keywords above and quote the exact text | Reject |
| M2 | The keyword appears in a **thematic position**: repository name, About, README title or opening paragraph, or the name of a core asset file | Not buried in closing acknowledgements, a license section, or comments in a dependency list | Reject |
| M3 | The repository is **non-empty**: it holds at least real code, configuration, models, documentation, or asset files (`size > 0` and at least one non-template file) | Inspect the file tree; it is not just README/LICENSE/.gitignore | `excluded`, reason `empty repository` |
| M3b | The repository is **not a fork** (or is a fork with independent, substantive changes) | Check whether “forked from” appears under the page title; if it is a fork, look for commits and content that go beyond upstream | `excluded`, reason `fork without independent work` |
| M4 | The repository is **not archived** | Check for the “This repository has been archived” banner at the top of the page | `excluded`, reason `archived` |
| M5 | The repository is **publicly accessible**; its content is visible without signing in | Open it in a signed-out window to confirm | `excluded`, reason `deleted or private` |
| M6 | The subject is **central to the project**, not an incidental mention | Would the project still stand if the Zhiyu Moke material were removed? If not, it is a topical project | Reject |
| M7 | It does not violate [NOTICE.en.md](../NOTICE.en.md) or Section 5 of [CODE_OF_CONDUCT.en.md](./CODE_OF_CONDUCT.en.md): the bulk of the content is not distribution of unauthorized resources | Check whether the repository's main purpose is bundling and distributing someone else's models, audio sources, or artwork | `rejected`, reason `unauthorized redistribution` |

**On “explicitly contains” in M1**: it must be a literal match; inference is not accepted.

- Does not count: the repository has an anime-girl image that you assume is Zhiyu Moke;
- Does not count: the owner is named `zhiyumoke` but the repository content is unrelated (this is a name collision);
- Does not count: the copyright holder in the LICENSE happens to contain that string;
- Counts: an `assets/徵羽摩柯/` directory, `zhiyumoke.model3.json`, or an About that reads “徵羽摩柯 desktop pet”.

## 4. Bonus Points (Do Not Affect Inclusion, Only Ranking)

The more of these a repository hits, the higher it sorts among its peers in the README, **but they never rescue an entry that fails a mandatory requirement**.

| # | Bonus | Weight | Notes |
| --- | --- | --- | --- |
| P1 | A readable README (purpose, installation, usage) | Medium | A single “TODO” line does not count |
| P2 | An explicit LICENSE file | Medium | Repositories without a license may still be included, but the description will note “no declared license” |
| P3 | A commit within the last 12 months | Medium | Judged by `pushed_at`; older than 12 months is not an exclusion, only a ranking penalty |
| P4 | star ≥ 3 | Low | 3 is the minimum signal that someone else actually used it; below 3 stays eligible, and a high star count does not exempt an entry from review |
| P5 | A runnable example or screenshots | Low | Helps readers judge whether it works |

Note what stars actually do: **a high star count never cancels an exclusion**. A general-purpose tool with 3000 stars that was matched only because its title contains “Tianyi” is still `excluded`.

## 5. Exclusion Criteria (Any Single Hit Excludes)

| # | Exclusion | Signal | Status and Reason |
| --- | --- | --- | --- |
| E1 | Repository archived | Archived banner | `excluded`, `archived` |
| E2 | Empty repository (size = 0, or template files only) | Empty file tree, or a `README.md` with only a title line | `excluded`, `empty repository` |
| E3 | Fork with no independent changes | “forked from”, commit count not above upstream | `excluded`, `fork without independent work` |
| E4 | Personal profile repository only (`owner/owner`, `owner/.github`) | Repository name equals the owner name | `excluded`, `profile repository` |
| E5 | Name collision: the owner or repository name contains `zhiyumoke`, but the content is unrelated to the subject | See the cases in Section 7 | `excluded`, `name collision` |
| E6 | Match only in a URL or a link in the description (e.g. a mention of `zhiyumoke.vc`), body unrelated | The keyword appears only inside a link or a probe address | `excluded`, `incidental url match` |
| E7 | Distribution of unauthorized resources is the main purpose | Bundles someone else's models, audio sources, or artwork | `rejected`, `unauthorized redistribution` |
| E8 | Malicious or clearly harmful (credential theft, cryptomining, disguised poisoning) | Requires technical evidence | `excluded`, `malicious`, handled under SECURITY.md 6.2 |
| E9 | Not a repository (organization page, user page, Gist, release page, mirror URL) | Wrong URL shape | Close the issue outright; record no status |
| E10 | On topic but completely unusable (no code, no docs, placeholder only) | Effectively an empty repository | `excluded`, `nousable content` |

## 6. Category Assignment

Every inclusion must specify exactly **one** category, using the id verbatim:

| id | Name | Typical Content | Common Confusion |
| --- | --- | --- | --- |
| `desktop-pet` | Desktop pets and mascots | Desktop pets, on-screen widgets, status-bar mascots | Differs from `live2d`: this is about living on the desktop, and does not require Live2D |
| `live2d` | Live2D models and web plugins | Model repositories, loaders, web widgets | A purely static illustration is not Live2D |
| `tts-ai` | Speech synthesis and conversational AI | TTS engines, voice packs, chatbots, LLM personas | Differs from `audio-assets`: this produces something that talks, not raw material |
| `theme-skin` | Themes, beautification, wallpapers | Editor themes, system themes, wallpaper packs, icons | — |
| `data-tools` | Data, knowledge bases, toolchains | Datasets, encyclopedias, lyric collections, scraping and curation tools | A bare scraper with no data output belongs here |
| `game-mod` | Games, mods, hardware hacks | Game mods, Minecraft skins, microcontroller and hardware projects | Hardware toys belong here too |
| `audio-assets` | Audio, scores, creative assets | UST/VSQX projects, scores, backing tracks, MIDI, sample packs | Differs from `tts-ai`: assets do not synthesize speech in real time |
| `community-site` | Community sites and peripheral services | Directories, BBS, image hosting, merch-store indexes, event sites | The site itself must be directly related to the subject |
| `docs` | Tutorials and documentation | Beginner tutorials, tuning guides, technical write-ups, translated documentation | A single blog post is not included; only systematic documentation is |

A repository may belong to only one category. If it fits two, choose the one matching its primary use, and explain in the issue why the other does not apply.

## 7. Edge Cases

These are real false-positive patterns that have come up, with the verdicts stated up front for easy comparison:

### Case 1: `ZhiyuMoke-0712/cto`

- **Observation**: the owner is named `ZhiyuMoke-0712`; the repository is an OpenAI API reverse proxy (`cto`) with no Zhiyu Moke content in its code or documentation.
- **Verdict**: `excluded`, reason `name collision` (E5).
- **Basis**: M1 fails — there is no subject keyword in the main content, only the owner name matches. An owner name is not a repository's subject.
- **Note**: even if this owner really is a Zhiyu Moke fan, the repository itself is unrelated, so it is still not included. Who the person is does not matter; what the repository contains does.

### Case 2: `api-evangelist/zhiyumoke`

- **Observation**: one of a batch of “API documentation for service X” repositories auto-generated by a third-party API catalog project; the repository name contains `zhiyumoke` and the content is a generic API description template.
- **Verdict**: `excluded`, reason `incidental url match` (E6) or `name collision` (E5).
- **Basis**: M1 may match literally (the name is in the title), but M2 fails — the keyword is not in a thematic position and is not why the project exists; M6 rules that the project stands with the keyword removed.
- **Further**: these auto-generated catalog repositories are numerous and near-identical; including them would noticeably degrade the quality of the list.

### Case 3: `ZhiyuMoke-arm64/printrgb`

- **Observation**: the owner is named `ZhiyuMoke-arm64`; the repository is a small terminal color-printing tool with no Zhiyu Moke content in the README or code.
- **Verdict**: `excluded`, reason `name collision` (E5).
- **Basis**: a textbook name collision — the username is homophone or identical to the character, but the project is a general-purpose tool.
- **Key point**: look at the README's first screen and the About. If both are unrelated, exclude it decisively; there is no need to trawl every file.

### Case 4: `SoraKasvgano/YaheiPHP7ProbeByLuminous`

- **Observation**: a PHP probe/backup tool that mentions `zhiyumoke.vc` (a site domain) only in a link in the repository description; the body is unrelated to the subject.
- **Verdict**: `excluded`, reason `incidental url match` (E6).
- **Basis**: M1's “explicitly contains” has been stretched into “appears inside a URL”, which fails M2. Domain ownership and repository subject are two different things.
- **Addendum**: if the repository's main function really does serve a Zhiyu Moke-related site (rather than being a generic probe script), it may satisfy M6 and should be re-evaluated under the rulings in Section 8.

### Case 5: Generic tool with a bundled themed skin (reverse edge case)

- **Observation**: a general-purpose terminal prompt theme framework that also ships a Zhiyu Moke color scheme, `themes/zhiyumoke.toml`.
- **Verdict**: `rejected`, reason `incidental theme` (insufficient relevance).
- **Basis**: the theme file does exist (M1 and M2 are partly satisfied), but M6 fails — remove that file and the project stands completely, and its main body is a generic framework.
- **How to be helpful here**: if a repository existed whose entire content was a collection of Zhiyu Moke themes, that is what should be included.

## 8. Rulings on Common Disputes

These are the disputes most likely to turn into arguments; the unified rulings below cut down on back-and-forth:

| Dispute | Ruling |
| --- | --- |
| “The README mentions it only once — does that count?” | Look at **position**, not frequency. Once in the title, opening paragraph, or About is enough; ten mentions in closing acknowledgements still do not count |
| “The author says it was made for Zhiyu Moke, but the repository does not show it” | Verifiable content inside the repository is what counts. An author's statement may be recorded in `evidence` as supporting context, but it cannot replace file evidence |
| “The repository is poor, but it really is a topical project” | Quality is not an inclusion criterion. Once included, its state can be described honestly in `desc` (e.g. “early prototype, incomplete”) |
| “The repository is good, but only weakly related to the subject” | Weakly related is not included. The value of this list is its narrowness, not its size |
| “Several repositories by the same author” | Judge each repository on its own; there is no “include one, include the batch”. If a few of them are split parts of one project (e.g. core + theme), they may be included separately with the relationship noted in the description |
| “An included repository later removed its Zhiyu Moke content” | Set the status to `excluded` with reason `no longer relevant`, and record it in the changelog. Do not switch to `rejected` — this is not a rejection, it is an expiry |
| “The repository was renamed to something entirely unrelated” | Update `full_name` and `aliases` only; the status is unchanged |
| “The repository moved to a different owner” | Same as above. An unchanged numeric id means it is the same repository |
| “It forked upstream but added a lot of topical content” | If the topical content is its own addition (M3b passes), it may be included; note the fork relationship in the description |

## 9. Choosing Between Exclude and Reject

Both mean “not included”, but the consequences differ (see Sections 2 and 4 of [GOVERNANCE.en.md](./GOVERNANCE.en.md)). The selection rules:

| Situation | Choice | Reason |
| --- | --- | --- |
| Unusable because of an objective state (archived, empty, fork, private with no access) | `exclude` | The state can change; the decision may be overturned later |
| Objectively unrelated content (name collision, URL false positive, general-purpose tool) | `exclude` | A judgment of fact, not of value |
| Relevance disputed and not resolvable now | `exclude` (reason `under review`) | Leaves room for later discussion |
| Clearly unrelated and fully verified | `reject` | Signals “stop nominating things like this” |
| Policy violation (unauthorized redistribution, malicious) | `reject`, or `exclude` (for malicious, use `exclude` + `malicious`) | Must be handled through the SECURITY process |
| Rights holder requests removal | Remove immediately; record `rights-takedown` | No debate; act at once |

Principle: **when in doubt, use `exclude`**. Reserve `rejected` for a rejection you have thought through, not one you have not yet figured out.

---

Related documents: [Governance](./GOVERNANCE.en.md) · [Contributing](./CONTRIBUTING.en.md) · [Trademark and Derivative Works Notice](../NOTICE.en.md)
