# WORK-DO-ELPHAS development instructions

- **Workspace:** Windows and PowerShell at `B:\ONGOING\woedo pos\main-file`.
- **Repository:** https://github.com/Aimtech7/WORK-DO-ELPHAS.git
- **Primary branch:** `main`.

## Local-first workflow

Use the existing local folder as the working source of truth for inspection, development, debugging and testing. Read actual local files. Use GitHub for history, version control, synchronization and remote backup. Check the local status and actual remote branch before development. Preserve existing files, user changes and unrelated staging. Avoid needless clones and never replace or overwrite local work when synchronizing.

Inspect the implementation before making changes. Reuse existing components, preserve compatibility and existing functionality, reduce duplication, and maintain modularity, security and database integrity. Write automated tests for new functionality. Record significant changes and architecture decisions in the project documentation.

## Review, commit and push

For each independently completed and verified change:

1. Review Git status and the complete diff.
2. Run relevant checks and review the changes for credentials, secrets and confidential records.
3. Stage only explicit paths belonging to the completed task.
4. Commit with a descriptive Conventional Commit message.
5. Push to the intended branch in the correct repository and verify the remote SHA matches the local SHA.
6. Report the outcome before moving on to unrelated changes.

Use `feat:`, `fix:`, `docs:`, `refactor:`, `perf:`, `test:`, `security:`, `build:`, `ci:`, `chore:` or `style:` as appropriate. Investigate failed checks before pushing. If relevant verification is blocked, report the blocker and obtain approval before pushing any unverified change. Keep incomplete or broken implementations out of completed feature commits.

Do not commit real environment files, passwords, API keys, tokens, private keys, confidential records, node_modules, vendor, caches or unnecessary generated files. Maintain .gitignore. Never delete history, and never force-push without explicit approval. Obtain approval before destructive database operations, removal of existing functionality, major architecture changes, language migrations or irreversible operations. Never bypass licensing or activation.

## Terminal work and documentation

Use PowerShell-compatible commands. Avoid unnecessary dependency setup. Exclude dependencies, .git, caches, generated assets and temporary directories from recursive source review. Apply a 60-second limit to routine audit diagnostics. Investigate stalls and terminate only a positively identified task process when needed. Record the blocker and continue independent work. Preserve completed inspections.

Inspect existing documentation before editing. Maintain README.md, CHANGELOG.md, docs/PROJECT-STATUS.md, docs/ARCHITECTURE.md, docs/ROADMAP.md, docs/DEVELOPMENT.md, docs/DECISIONS.md and docs/audit/. Preserve valuable existing material.

Each completion report identifies the task, created/modified/deleted files, tests and results, problems, commit message and SHA, push status and remaining work. Report any approval or verification blockers.

## Current boundary

The current comprehensive audit is documentation-only. Preserve findings and verify the deliverables. Application features, a backend migration and major modernization work require the owner's explicit roadmap approval.
