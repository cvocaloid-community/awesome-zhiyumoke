# Code of Conduct (CODE_OF_CONDUCT)

中文 | **English**

This document is adapted from the [Contributor Covenant v2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct/) and has been trimmed, revised, and extended to match the actual situation of this project (an index of the Zhiyu Moke open-source ecosystem). We have not changed its spirit: lower the barrier to participation as far as possible, and raise the cost of harassment as high as possible.

## Contents

- [1. Our Pledge](#1-our-pledge)
- [2. Our Standards](#2-our-standards)
- [3. Enforcement Responsibilities](#3-enforcement-responsibilities)
- [4. Scope](#4-scope)
- [5. Disputes over Derivative and Fan Works](#5-disputes-over-derivative-and-fan-works)
- [6. Enforcement and Escalation Ladder](#6-enforcement-and-escalation-ladder)
- [7. Reporting Channels](#7-reporting-channels)
- [8. Attribution](#8-attribution)

---

## 1. Our Pledge

We pledge to make participation in this project available to everyone without distinction, regardless of age, body size, visible or invisible disability, ethnicity, sex characteristics, gender identity and expression, level of experience, education, socio-economic status, nationality, personal appearance, race, religion, or sexual orientation.

For this index in particular, that pledge comes down to three concrete commitments:

1. **Judge the repository, not the person.** We say “this repository contains no verifiable Zhiyu Moke-related content,” not “whoever submitted this didn't do their homework.”
2. **Treat derivative-work creators with basic respect.** Whether something is listed is an indexing decision, not a public verdict on the quality of their work.
3. **Never require anyone to disclose their identity.** You do not need to state your age, your occupation, or whether you have been part of a fan circle in order to open an Issue.

## 2. Our Standards

Behavior that helps build a healthy environment:

- Ground judgments in facts: cite the README text, the file path, or the commit history instead of saying “it's obvious at a glance.”
- Accept “not listed” as an outcome. The inclusion criteria are deliberately narrow (see [CRITERIA.md](./CRITERIA.en.md)); being excluded is not the same as being rejected.
- In a disagreement, first ask “did I misread something?” and only then ask “did the other person get it wrong?”
- Be patient with newcomers' questions, especially when they do not yet know how to run `node scripts/validate.mjs`.
- Admit and correct your own mistakes: maintainers get things wrong too, and pointing that out is a contribution, not an attack.

Unacceptable behavior:

- sexualized language or imagery, and sexual attention or advances of any kind;
- trolling, insulting or derogatory comments, and personal or political attacks;
- public or private harassment, including repeated direct messages, stalking, and following someone into unrelated Issues to keep attacking them;
- publishing others' private information without explicit permission (real name, home address, employer, social media accounts, screenshots of private conversations);
- any other conduct that would reasonably be considered inappropriate in a professional setting.

Additional prohibitions specific to this project's context:

- **Impersonating the official side.** You may not speak or apply pressure under identities such as “Vsinger official” or “authorized by Shanghai Henian”; this project has no affiliation with the official side.
- **Threatening to report as leverage.** You may not use “I'll report you to the official side / the platform” as a way to win an argument.
- **Brigading entry authors.** You may not flood the Issue tracker of a repository that was not listed, or pressure its author, because of that outcome.
- **Gaming the rankings.** You may not submit entries in bulk, farm stars, or cross-`/approve` in Issues in order to push your own repository or a friend's repository higher.

## 3. Enforcement Responsibilities

Maintainers (Lead / Reviewer; see [GOVERNANCE.md](./GOVERNANCE.en.md)) are responsible for interpreting and enforcing this Code, and for handling reports promptly and fairly.

Specific maintainer obligations:

- delete, edit, or reject comments, commits, code, and Issues that do not comply with this Code;
- explain the outcome to the reporter within reason (without necessarily disclosing the reporter's identity);
- recuse themselves from cases in which they have a conflict of interest, handing the case to another maintainer.

Maintainer abuse of this Code (for example, using “Code of Conduct violation” to shut down legitimate objections to an inclusion decision) is itself a violation and may be raised through the review mechanism in [GOVERNANCE.md](./GOVERNANCE.en.md).

## 4. Scope

This Code applies to all project spaces:

- Issues, PRs, Discussions, commit messages, and code comments in this repository;
- other settings related to this project when an individual is **speaking on behalf of the project** (for example, speaking as a maintainer at an external conference, in a community, or on social media).

It does not apply to: purely private conversations; or the internal affairs of third-party repositories unrelated to this project (we do not exercise jurisdiction over the community atmosphere of other people's repositories).

## 5. Disputes over Derivative and Fan Works

This is where conflicts arise most often in an index project, so it gets its own section.

### 5.1 Three principles

1. **Respect the original creators.** Fan works, derivative models, and re-tuned voice sources all have authors. When listing a repository, record its own stated information faithfully: do not assert an authorization status on the author's behalf, and do not show less basic respect for their labor because the work is a “fan work.”
2. **Do not list infringing resources.** Repositories whose primary content is distributing pirated voicebanks, unauthorized redistributions of official artwork, or cracked models are not listed (for the test, see the exclusions in [CRITERIA.md](./CRITERIA.en.md) and [NOTICE.md](../NOTICE.en.md)). The criterion is “is the main body of the content the distribution of unauthorized resources?”, not “does it involve copyrighted works?” — every derivative work involves copyrighted works, and that is not grounds for exclusion.
3. **Remove on notice from a rights holder.** When a rights holder (including Vsinger / Shanghai Henian Information Technology Co., Ltd., or the author of a specific work) requests removal, we **remove the entry first and verify afterwards**; we do not argue in public and do not require the requester to prove their rights first. After removal the entry moves to `rejected` or `excluded`, and the reason is recorded in `data/state/changelog.jsonl`.

### 5.2 Discussion discipline

In discussions about derivative-work licensing, the official stance, or the boundary of fan works:

- state only verifiable facts: links to official announcements, the author's own statements, and the repository LICENSE;
- do not speak for the official side: do not say “the official side actually allows this” or “the official side definitely won't pursue it”;
- do not speak for the author: do not say “the author said commercial use is fine”;
- while a dispute is unresolved, the entry may be temporarily removed from the README (status set to `excluded`, reason `under rights review`), and decided once the conclusion is clear.

In one sentence: **the index's job is accurate labeling and fast response, not making copyright rulings on anyone's behalf.**

## 6. Enforcement and Escalation Ladder

Steps escalate according to impact and repetition; we do not start with a ban.

| Level | Trigger | Action |
| --- | --- | --- |
| 1. Reminder | A first minor lapse: heated wording, off-topic argument | The maintainer gives a public or private reminder, naming the specific sentence and why it was a problem |
| 2. Warning | Repeated lapses, or a single clear overstep without bad intent | A formal warning, recorded on file; the relevant comments are collapsed or deleted |
| 3. Temporary restriction | Persistent misconduct, harassment, doxxing | Temporary ban from participation (Issues / PRs / Discussions); the duration is set by the handling maintainer, usually 7–30 days |
| 4. Permanent restriction | Severe violations (sexual harassment, threats, doxxing, impersonating the official side to defraud) or recurrence after a temporary restriction | Permanent ban from participation |

Notes on how enforcement works:

- Declining an entry, `/reject`, and `/exclude` are **not** disciplinary actions. They are indexing decisions and do not appear in this table.
- Enforcement decisions are recorded on file (without the reporter's identifying information), and may be appealed after new evidence is submitted.
- To dispute an enforcement decision under this Code, raise it through the maintainer meeting mechanism in [GOVERNANCE.md](./GOVERNANCE.en.md); do not keep flooding an Issue.

## 7. Reporting Channels

- **Preferred:** the GitHub [Report abuse](https://github.com/contact/report-abuse) channel, or a direct private message to any maintainer (the maintainer list is in `GOVERNANCE.md`).
- **Do not** report harassment in a public Issue with the details of the people involved; that harms the reporter a second time.
- Please include as much of the following as you can: where it happened (Issue/PR link), when, the accounts involved, and screenshots of the original content.
- We will give an initial response **within 7 days** of receiving a report. Reports involving security vulnerabilities should go through the private channel described in [SECURITY.md](./SECURITY.en.md).

## 8. Attribution

This Code of Conduct is adapted from Contributor Covenant version 2.1; the original text is at:

- <https://www.contributor-covenant.org/version/2/1/code_of_conduct/>

Contributor Covenant was created by Coraline Ada Ehmke and is released under the CC BY 4.0 license. This project's Chinese adaptation keeps the same licensing spirit and permits other projects to adapt it further, provided they credit the source.
