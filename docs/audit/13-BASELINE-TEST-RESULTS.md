# Baseline test results

Local inventory was performed at b7ac3e2. Frontend checks ran from a temporary copy containing tracked files, with access to the preexisting ignored dependency tree. The temporary copy omitted the local .env. Those first frontend results describe the installed tree, whose versions can differ from the locks.

| Check | Status | Exact command and result |
|---|---|---|
| Node and npm | Completed | node --version → v24.16.0. npm.cmd --version → 11.13.0 in the recorded local discovery. |
| Lock inspection | Completed | Parsed composer.lock and package-lock.json. See lock appendix. |
| TypeScript | Failed | npm.cmd run types → TS5101, tsconfig.json:110, deprecated baseUrl under the installed compiler. Locked TypeScript is 5.8.2. Locked compiler source errors remain unknown. |
| ESLint | Failed | node node_modules/eslint/bin/eslint.js . --no-cache --quiet → 2,748 errors with installed lint tree, including unused variables, explicit any, empty blocks and generated/minified static assets. Counts are from --quiet and include excluded-from-recursive-audit assets in that earlier baseline run. |
| Vite | Failed | node node_modules/vite/bin/vite.js build --configLoader runner → MODULE_NOT_FOUND for @rollup/rollup-win32-x64-msvc, before rendering or chunk sizing. |
| Temporary npm install | Failed, prior turn only | npm.cmd ci --ignore-scripts --no-audit --cache .audit-npm-cache exited with npm's "Exit handler never called" error. Its debug log contains EACCES and ETIMEDOUT. The user paused all dependency installations on resumption. |
| npm lock advisory | Completed with findings | npm.cmd audit --package-lock-only --json --cache .audit-npm-cache exited 1 and returned metadata for 32 affected packages (4 critical, 17 high, 8 moderate, 3 low). These are package-level results, not confirmed reachable issues. A subsequent advisory detail retrieval did not return a usable report. |
| PHP/Composer platform | Blocked | php -v; php -m; composer validate --strict; composer check-platform-reqs --lock. PHP and Composer not found on PATH. An additional recursive PHP discovery probe stalled and was stopped after matching its PID and audit command. |
| Laravel routes and automated tests | Skipped | php artisan route:list -vv; php artisan route:cache; php artisan test; php vendor/bin/pint --test. PHP/Composer runtime was unavailable on PATH. Route caching would write to temporary bootstrap cache only. |
| Database migration | Skipped | php artisan migrate:status; php artisan migrate --pretend; php artisan migrate --force. Require PHP, PDO driver and a disposable, explicitly configured database. Only evaluate actual application of migrations after validating the isolated connection and authority. No production connection was opened. |
| PHP advisories | Skipped | composer audit --locked --format=json. Composer and reliable advisory access required. |
| Browser, load, SSR and security regression | Pending | npm.cmd run build:ssr; php artisan serve --host=127.0.0.1; run isolated fixtures for each browser flow, gateway sandbox, authorization, concurrency and data reconciliation. Blocked by PHP, frontend baseline and isolated configured services. |

Readiness gates require supported locked dependencies, a clean build and route listing, version-appropriate static checks, isolated test database migrations, deterministic synthetic fixtures and end-to-end coverage for tenant boundaries, POS, returns, plans, quotation and reconciliation. Audit verification should not load production secrets or enable provider delivery.

Diagnostic outage during the initial turn. A PowerShell probe continued beyond its useful runtime while recursively looking for php.exe under C:\tools, C:\xampp and C:\laragon. It was identified by PID and filtered command-line predicates. The earlier npm install had already exited. PID 21704 was the only process terminated. The first Stop-Process attempt returned a Windows error. PID-scoped taskkill succeeded, and a later process check returned no matching process. The prior advisory JSON retrieval was not usable. The original 32-package summary is preserved above.
