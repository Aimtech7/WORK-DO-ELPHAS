# Project overview

Audited local main at b7ac3e2, with origin configured as Aimtech7/WORK-DO-ELPHAS. The worktree was clean before audit and one commit ahead of the local tracking ref. The GitHub web endpoint could not be read. Local history contains two commits, 2a92297 (initial import) and b7ac3e2 (documentation change). Earlier vendor development, provenance and remote history remain unverified.

The application combines browser-based retail POS, product stock, purchasing, returns, customer and vendor management, expenses, quotes, branches, registers and operational reports. It also offers SaaS plans, payment onboarding, permissions, public website content and integration settings. POS checkout persists sales and stock updates in a Laravel transaction. Risks in pricing, concurrent stock changes and public quote authorization prevent production readiness. See [feature inventory](03-FEATURE-INVENTORY.md) and [risk register](14-RISK-REGISTER.md).

Core locked versions are Laravel 12.20.0, Inertia Laravel 2.0.3, Inertia React 2.0.4, React 19.0.0, TypeScript 5.8.2, Vite 6.2.0 and Tailwind 4.0.10. Composer requires PHP ^8.2. See composer.json:11-22 and the lock inventories.

Evidence labels throughout distinguish confirmed source behavior, risks inferred from source, and runtime unknowns. No production system, credential values, active merchant account or actual business dataset was used.
