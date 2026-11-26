---
name: smart-commit
description: Review, validate, and create atomic Git commits. Use when the user asks to commit changes, prepare commits, or review changes before committing.
---

# Smart Commit

Review and validate Playwright + TypeScript changes, then create atomic commits only when explicitly requested.

## Modes

- `/smart-commit`: review, validate, and create local commits.
- `/smart-commit plan`: review and plan only.
- Explicit natural-language commit requests authorize local commits.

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
7. Create local commits only after an explicit commit request. Before each commit:
   - stage only the intended related files
   - verify the staged diff
   - preserve all unrelated staged, unstaged, and untracked changes
   - use the configured Git author and committer identity
8. Recheck Git status and verify the final commits without rewriting history.

## Guardrails

- Run `git diff --cached --check` before each commit.
- Verify that each created commit contains no AI attribution trailers.
- Ensure that splitting changes into multiple commits does not produce an invalid intermediate state.
- Never modify implementation code.
- Never weaken assertions to make tests pass.
- Never introduce unrelated architectural improvements.
- Never add AI attribution trailers.
- Never push, force-push, amend, rewrite history, or discard changes.
- Keep review and plan requests read-only.
- Do not include generated artifacts unless they are intentionally part of the requested change.

## Final Report

Keep the report concise and include:

- review findings, classified as blocking or optional
- validation commands and results
- created commit hashes and messages
- remaining changes and `git status`
- unresolved blockers
