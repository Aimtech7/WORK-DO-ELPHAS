# Local development

Use the existing Windows workspace and PowerShell. Confirm Git status, intended branch and actual remote head before modifications. Keep temporary application environments isolated from production configuration, database and network identities.

The locks declare PHP ^8.2 via Composer and pin React, TypeScript and Vite versions. Before running the application, verify PHP extensions and platform requirements, provision a disposable database, and provide synthetic environment configuration. The tracked project has no .env.example. Treat the local .env as private and untracked. Dependency installation is paused for the current audit.

After environment approval, run locked installs in the isolated environment, inspect `php artisan route:list -vv`, validate migrations against the disposable datasource and run `php artisan test`. Run `npm.cmd run types` and `npm.cmd run build` in a writable isolated copy. Run ESLint directly for read-only diagnostics because the package lint script enables autofix. See the [baseline report](audit/13-BASELINE-TEST-RESULTS.md) before interpreting failures.

Follow [AGENTS.md](../AGENTS.md) for reporting, staging and release verification.
