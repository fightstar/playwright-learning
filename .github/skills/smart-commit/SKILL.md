---
name: smart-commit
description: Review, validate, and create atomic Git commits. Use for every commit-related request, including committing changes, preparing or planning commits, writing commit messages, or reviewing changes before committing.
---

# Smart Commit

Review and validate Playwright + TypeScript changes, then create atomic commits only when explicitly requested.

## Activation

When this skill loads, first output exactly:

`Active skill: smart-commit`

## Modes

- `/smart-commit`: review, validate, and create local commits.
- `/smart-commit plan`: review and plan only.
- Explicit natural-language commit requests authorize local commits.

## Required Identity

Every commit in this repository uses exactly this author and committer identity:

- Name: `fightstar`
- Email: `2255609+fightstar@users.noreply.github.com`

Read identity only from Git (`git var`, `git cat-file`). Never derive it from the active GitHub CLI or Copilot account.

## Identity Preflight

Run before staging or creating any commit. Plan mode skips it because it stages nothing.

1. `git rev-parse --show-toplevel` succeeds, and the printed root contains `.github/skills/smart-commit/SKILL.md`.
2. `git remote get-url origin` and `git remote get-url --push origin` both print exactly `git@github.com:fightstar/playwright-learning.git`.
3. `git var GIT_AUTHOR_IDENT` starts with exactly `fightstar <2255609+fightstar@users.noreply.github.com> `.
4. `git var GIT_COMMITTER_IDENT` starts with exactly `fightstar <2255609+fightstar@users.noreply.github.com> `.
5. `git config --local --get core.sshCommand` contains `id_ed25519_fightstar` and `IdentitiesOnly=yes`.
6. The `GIT_SSH_COMMAND` and `GIT_SSH` environment variables are unset, because they override `core.sshCommand`.

The preflight passes only when all six checks pass. On any failure, stop immediately and report the failing check with its actual output. Never change Git configuration or environment variables to make a check pass; the user fixes them.

## Workflow

1. Inspect:
   - `git status --short`
   - staged, unstaged, and untracked changes
   - staged and unstaged diffs
   - recent commit history and message conventions
2. Review the actual diff as a Senior SDET. Focus on:
   - functional defects and regressions
   - incorrect, missing, or weakened assertions
   - Playwright and TypeScript best practices
   - naming, readability, and maintainability
   - unnecessary waits, forced actions, retries, or disabled checks
   - credentials, debugging code, generated reports, and other artifacts
3. Report every finding with:
   - severity: `blocking` or `optional`
   - file and line
   - problematic code
   - root cause
   - recommended correction
   - explanation of impact
4. Separate actual defects from optional improvements. If any blocking issue exists, stop before validation and committing. Never fix implementation code.
5. Inspect `package.json`, Playwright configuration, and changed files to choose relevant tests and validation commands. Run them. Stop when required validation fails.
6. Group related changes into logical atomic commits. Use English Conventional Commits, for example:
   - `refactor(e2e): move assertions from page objects to test spec`
   - `chore: simplify Playwright npm scripts`
   - `test(e2e): verify successful user logout`
   - `fix(api): correct response validation`
7. Create local commits only after an explicit commit request and a passing Identity Preflight. Before each commit:
   - stage only the intended related files
   - verify the staged diff
   - preserve all unrelated staged, unstaged, and untracked changes
8. After each commit, run Commit Verification before creating the next one.
9. Recheck Git status and verify the final commits without rewriting history.

## Commit Verification

After every commit, inspect `git cat-file -p <hash>`. The commit passes only when:

- the `author` line identity is exactly `fightstar <2255609+fightstar@users.noreply.github.com>`
- the `committer` line identity is exactly `fightstar <2255609+fightstar@users.noreply.github.com>`
- the full commit message contains no `Co-authored-by` trailer
- the full commit message contains no AI attribution, such as Copilot, Claude, ChatGPT, or "Generated with" lines

On failure, stop and report the commit hash, the failing check, and the actual value. Leave the commit as it is: never amend or rewrite history to fix it.

## Guardrails

- Run `git diff --cached --check` before each commit.
- Ensure that splitting changes into multiple commits does not produce an invalid intermediate state.
- Never modify implementation code.
- Never weaken assertions to make tests pass.
- Never introduce unrelated architectural improvements.
- Never add AI attribution or `Co-authored-by` trailers.
- Never change Git configuration.
- Never push, force-push, amend, rewrite history, or discard changes.
- Keep review and plan requests read-only.
- Do not include generated artifacts unless they are intentionally part of the requested change.

## Final Report

Keep the report concise and include:

- review findings, classified as blocking or optional
- Identity Preflight results
- validation commands and results
- created commit hashes and messages
- Commit Verification results, with the actual author and committer of each commit
- remaining changes and `git status`
- unresolved blockers
