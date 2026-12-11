# Repository structure

| Location | Tracked files | Role |
|---|---:|---|
| Root | 17 | Artisan, Apache entry, locks, frontend/build/lint/test configuration |
| app | 294 | Controllers, form requests, middleware, models, services, domain events, listeners, observers, libraries, helpers, exports and imports |
| bootstrap | 3 | Laravel entry configuration, providers and cache directory marker |
| config | 22 | Database, queue, auth, session, installer and integrations |
| database | 128 | Migrations, seeders, factories |
| documentation | 1 | Documentation pointers |
| public | 53 | HTTP entry, installer, screenshots, fonts and static assets |
| resources | 478 | React views, components, layouts, hooks, CSS, Blade, locales |
| routes | 4 | Web, auth, settings, console |
| storage | 3 | Tracked directory markers |
| tests | 14 | Pest bootstrap, base case, auth/settings and selected feature tests |
| Total | **1,017** | Git index at audit start |

Physical lines including comments and blanks, excluding locks, JSON, binaries and ignored files. PHP including Blade and Artisan 61,292, TSX 96,790, TS 4,244, JS 188, JSX 166, CSS 4,932, SCSS 3,242, Sass 3,259. Total 174,113 lines, including installer and generated styles. No byte-identical files across measured code types. Semantic duplication exists in checkout submission (pos/index.tsx:775 and pos/components/PaymentModal.tsx:133) and duplicate route declarations (routes/settings.php:83-84). Active reachability of alternate UI paths still needs runtime or import-graph validation.

No tracked README, root license, .env.example, GitHub Actions workflow or Dockerfile appeared in the manifest. Composer post-root-install references .env.example (composer.json:68-71). Local ignored dependencies and generated assets are present and untracked. Root .env was excluded from content inspection. Example/demo pages, commented export routes (routes/web.php:689-704), and the unusually named refer-this-Controller.php warrant reference and autoload checks before retirement. A filename alone does not establish dead code.

[Tracked manifest](appendix-tracked-files.txt) · [Source entry points and method index](appendix-source-map.txt).
