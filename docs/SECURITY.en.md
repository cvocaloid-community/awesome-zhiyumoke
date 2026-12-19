# Security Policy (SECURITY)

中文 | **English**

## Table of Contents

- [1. Threat Model: What This Project Does Not Do](#1-threat-model-what-this-project-does-not-do)
- [2. The Sensitive Surface We Actually Hold](#2-the-sensitive-surface-we-actually-hold)
- [3. How to Report a Security Issue](#3-how-to-report-a-security-issue)
- [4. Token and Credential Management](#4-token-and-credential-management)
- [5. Automation and Supply Chain](#5-automation-and-supply-chain)
- [6. Data Integrity and Abuse Protection](#6-data-integrity-and-abuse-protection)
- [7. Incident Response Process](#7-incident-response-process)
- [8. Supported Versions](#8-supported-versions)

---

## 1. Threat Model: What This Project Does Not Do

Let us set the boundaries first, to avoid false reports:

| Fact | Implication |
| --- | --- |
| **This repository does not run user code.** | Listed third-party repositories are never cloned and executed, never passed to `npm install`, and never built. The index stores metadata and links only |
| **There is no backend service.** | The project exposes no API, hosts no models, and proxies no downloads, so risks such as "a compromise of this site leaking user data" do not exist |
| **There is no user account system.** | Beyond the GitHub identity itself, this project collects and stores no personal information |
| **Automation reads only the official GitHub API.** | Scraping and refreshing both go through `api.github.com`; no third-party data sources are used and no web pages are crawled |
| **README is a build artifact.** | The list readers see is generated locally from `data/` by a script, not rendered dynamically at runtime |

Consequently, the following are **not** vulnerabilities in this project:

- A listed repository contains its own vulnerabilities or malicious code (that is an upstream issue — report it upstream; if you find that it is in fact malicious, see Section 6.2, and we will remove the entry);
- A listed repository now returns 404, has been archived, or has been renamed (that is stale data — use `report-correction.yml`);
- A third-party site linked from the README is down or shows ads;
- Problems with the GitHub platform itself (please report those to GitHub).

Typical cases that **are** vulnerabilities in this project:

- A generation script contains path traversal or command injection that a malicious repository name or description can trigger;
- An automation workflow allows external input (issue titles, repository descriptions, `full_name`) to inject commands or tamper with data files;
- Data-processing logic can be bypassed with a crafted `full_name` or repository description, writing unrelated repositories into `listed`;
- The permission checks on adjudication commands (`/approve` and the like) can be bypassed, letting users without write/admin permission trigger state changes;
- Tokens, webhook secrets, or personal information inside the repository are committed by accident.

## 2. The Sensitive Surface We Actually Hold

Ordered by "consequences of disclosure":

| Asset | Where it lives | Consequence of disclosure |
| --- | --- | --- |
| GitHub Token used by automation | Repository Secrets (`GITHUB_TOKEN` or a PAT) | Can write repository content, can read repositories within its visibility, may trigger workflows |
| Maintainers' personal accounts | Not in the repository | Each maintainer is responsible for their own credential hygiene (enable 2FA) |
| Data files | `data/**` | Public and not sensitive; tampering, however, would degrade index accuracy |
| Issue/PR content | GitHub | Public; participants are responsible for not pasting personal information there |

## 3. How to Report a Security Issue

### 3.1 Private Channel (Preferred)

**Please use GitHub's Private vulnerability reporting**: repository page -> `Security` tab -> `Report a vulnerability`. Only maintainers can see this channel.

If that feature is unavailable, fall back to sending any maintainer a GitHub direct message, or opening an issue that says only "I have a security issue to report privately, please provide a contact channel" — **do not describe the details in a public issue**.

### 3.2 Public Channel (Low Risk Only)

Cases where you may open a public issue:

- The security advice in the documentation is itself wrong (for example, incomplete token-management guidance);
- You find an **already invalidated** credential committed to the repository by mistake (still send a direct message first; we will confirm it is dead before discussing it publicly);
- Suggestions for improving this security policy.

### 3.3 What a Report Should Contain

```text
Affected area: script / workflow / data validation / documentation
Reproduction steps: minimal steps to reproduce, including crafted input samples
Impact: what an attacker could do (read data / write data / trigger workflows / other)
Suggested fix: optional
```

### 3.4 Our Response Commitment

| Stage | Target timeframe |
| --- | --- |
| Acknowledge receipt | Within 5 business days |
| Initial assessment (whether it holds up, blast radius) | Within 10 business days |
| Fix or mitigation | Within 30 days, severe issues first |
| Public statement | After the fix ships, with attribution agreed with you |

We will not take legal action against good-faith reports, and we will not ask you to sign a non-disclosure agreement first. Please do not disclose details publicly before a fix ships.

## 4. Token and Credential Management

### 4.1 Principles

1. **Least privilege.** Automation needs only: reading public repository metadata, creating and commenting on issues in this repository, and committing generated data changes. No `admin`, no organization-level permissions, no cross-repository write access.
2. **Never write it into the repository.** Tokens exist only in GitHub Actions Secrets and are never written into `data/`, `scripts/`, `.env`, sample configuration, or documentation. Documentation uses only the placeholder `${{ secrets.GITHUB_TOKEN }}`.
3. **Rotate on disclosure.** Do not first determine "whether it has been used" — rotate first, investigate afterwards. Pause the affected automation during the rotation window.
4. **Avoid PATs where possible.** Prefer the workflow's built-in `GITHUB_TOKEN`, whose permissions are declared explicitly via `permissions:` and expire when the workflow ends.
5. **One credential per person.** Never share a single PAT among maintainers; shared credentials cannot be audited to an individual.

### 4.2 Example Workflow Permission Declaration

Every workflow should declare least privilege explicitly at the job level rather than relying on repository defaults:

```yaml
permissions:
  contents: write   # commit refreshed data and README
  issues: write     # create candidate issues, read adjudication comments
  pull-requests: read
```

Anything not needed should be `none` or omitted. **Do not** use `permissions: write-all`.

### 4.3 If You Suspect Your Token Has Leaked

1. Immediately revoke the token in GitHub Settings -> Developer settings;
2. Check recent activity within that token's scope (audit log / repository commit history);
3. Open a private report to tell the maintainers, including the time window;
4. Let the maintainers confirm the data files were not tampered with, restoring from git history if necessary and appending a record to `changelog.jsonl`.

### 4.4 Self-Check Before Committing

```bash
# Rough scan for common credential shapes (example, not guaranteed to catch everything)
git diff --cached | grep -nEi "(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)"
```

If it matches, stop, unstage the content, and rotate.

## 5. Automation and Supply Chain

### 5.1 Dependency Surface Inventory

This project deliberately keeps its supply-chain surface minimal:

| Component | Description |
| --- | --- |
| GitHub Actions | **Only** the two official actions `actions/checkout` and `actions/setup-node` are used |
| Third-party actions | **None.** No third-party action of the form `owner/action@ref` is introduced |
| npm runtime dependencies | **None.** Scripts use only Node.js built-in modules (`node:fs`, `node:fs/promises`, `node:path`, `node:https`, etc.) |
| Build step | **None.** Scripts run directly as `.mjs` files, with no compilation or bundling |

### 5.2 Rules

- Introducing any new third-party action or npm dependency requires a dedicated justification in the PR and approval from the Lead; blanket dependency-bump PRs are rejected outright.
- Reference actions by a stable major version or commit SHA of the official repository; do not use floating branch names (`@master`).
- Workflows must not execute arbitrary text from issues or PRs as shell commands. `full_name`, repository descriptions, and issue titles must be passed as escaped arguments before reaching a shell, or handled as plain text (no `exec` concatenation inside scripts).
- Be wary of `pull_request_target`: it runs in a context with secrets, so never check out and execute PR code inside it.
- Do not cache credentials, do not write secrets into artifacts, and do not `echo` any token in logs (including intermediate values before masking).

### 5.3 Review Checklist

When reviewing a PR, a reviewer confirms at minimum:

1. Only the necessary files outside `data/` were changed;
2. Workflow `permissions:` were not widened;
3. Newly added shell lines do not concatenate external input;
4. No undeclared dependency or action was added.

## 6. Data Integrity and Abuse Protection

### 6.1 Index Poisoning

The "security" of the index is mainly **accuracy security**. Protections:

- Only comments with write/admin permission can trigger `/approve`, `/reject`, or `/exclude`;
- Each run is capped at 20 entries, so a single run cannot be flooded with candidates;
- Every state change is appended to `data/state/changelog.jsonl` and can be cross-checked against git history;
- `validate.mjs` checks for duplicate ids, invalid categories, missing evidence, and README drift.

### 6.2 Finding That a Listed Repository Is Malicious

If a listed repository actually engages in malicious behavior (stealing credentials, mining crypto, posing as a Zhiyu Moke-related tool to deliver a malicious payload), please **report it privately** with evidence. We will:

1. Immediately mark the entry `excluded` (reason `malicious`) and remove it from the README;
2. Record the handling in `changelog.jsonl`;
3. Where appropriate, publish a short notice in the repository to warn users who already downloaded it.

We will not publicly accuse a repository of being malicious without verification; but the bar for verification is "reproducible technical evidence", not "it looks suspicious".

### 6.3 Bots and Crawlers

This project hosts no service, so rate limiting is not an issue; however, automated scraping of the GitHub API is rate-limited (60 requests/hour unauthenticated, 5000 requests/hour authenticated). See [GOVERNANCE.md](./GOVERNANCE.en.md) Section 5 for the relevant policy.

## 7. Incident Response Process

1. **Receive**: a report arrives through the private channel, and a maintainer acknowledges it within 5 business days.
2. **Classify**: can write data / can trigger workflows / credential already leaked = high; documentation-only misinformation = low.
3. **Contain**: for high severity, revoke tokens, pause workflows, and revert suspicious commits before investigating.
4. **Fix**: change the code or the rules, and add a regression test.
5. **Review**: record the timeline and root cause in `data/state/changelog.jsonl` or a private report; disclose publicly at the reporter's discretion.
6. **Notify**: if third parties are affected (for example, a workflow previously asserted something externally), tell them proactively rather than concealing it.

## 8. Supported Versions

This project is a continuously released index repository and **maintains only the latest state of the `main` branch**. There are no version numbers, and no security updates are provided for historical snapshots.

| Branch | Support status |
| --- | --- |
| `main` | Supported; security fixes are merged directly |
| Other branches / forks | Not supported |

If you run the scripts from an older clone, sync with `main` first: security and rule fixes are not backported to old branches.
