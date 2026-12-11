# Language migration assessment

**Retain PHP and Laravel as the ERP system of record and keep React/TypeScript and Inertia for existing screens.** Introduce independently versioned HTTP contracts where offline clients or partners need them. The transaction and authorization gaps identified in this audit are business invariants. Reimplementing them in another runtime adds parity risk while leaving those invariants to be designed.

## Scoring

Weighted judgment for this repository, with full points representing best fit. Continuity and existing functionality (30) includes reuse, complexity and parity risk. Domain and integrations (20) includes relational database, ERP/POS, gateways and hardware adapters. Delivery and maintainability (15) includes TypeScript UI compatibility, hiring, ecosystem and development cost. Operations (15) includes security controls, hosting/operational cost, performance, scaling and support lifecycle. Edge and extensibility (20) includes offline, real-time, AI, mobile and desktop.

| Option | Continuity /30 | Domain /20 | Delivery /15 | Operations /15 | Edge /20 | Total |
|---|---:|---:|---:|---:|---:|---:|
| A PHP/Laravel + React | 29 | 18 | 14 | 12 | 15 | **88** |
| B TypeScript/NestJS + React | 12 | 17 | 13 | 12 | 18 | **72** |
| C Python/Django + FastAPI + React | 10 | 16 | 11 | 11 | 18 | **66** |
| D C#/ASP.NET Core + React | 9 | 18 | 11 | 14 | 17 | **69** |
| E Go + React | 8 | 13 | 10 | 14 | 15 | **60** |
| F Rust/Axum or Actix + React | 6 | 12 | 8 | 13 | 16 | **55** |
| G Java/Spring Boot + React | 8 | 18 | 11 | 13 | 15 | **65** |
| H Laravel core + specialized services | 25 | 18 | 12 | 10 | 20 | **85** |

All eight can use PostgreSQL and reuse React presentation with a suitable API. Alternate backends require replacing the Inertia server integration, session/auth contracts and Ziggy route resolution or preserving those surfaces temporarily through Laravel. Mobile and desktop primarily reuse TypeScript contracts and UI patterns, with native integration governed by the shell and hardware SDK. Offline operation requires local transactions and sync in every option. Provider compatibility must be verified per gateway, especially where the PHP implementation uses a provider-specific library.

| Option | Practical consequences |
|---|---|
| A | Lowest migration, hosting and retraining cost. Existing Eloquent, permissions, PDFs and gateways remain reusable. Mature relational, queue and PHP ecosystem. Real-time over channels/events; AI via isolated APIs; mobile/desktop via shared API and local hardware agent. Mature deployment and security options with deliberate patch cadence. |
| B | High domain rewrite, lower React integration friction and good type sharing. Nest guards, Prisma/TypeORM, queue and WebSocket ecosystem. Node hosting can be modest; migration and coverage dominate cost. Strong real-time/edge choices; AI API clients available. Some gateways require replacing SDKs with provider APIs. |
| C | High rewrite plus runtime/contract split if both Django and FastAPI own core flows. Django ORM/auth useful in ERP. ASGI queues and streaming viable. Strongest AI tooling when specialized. Client offline/hardware unchanged; separate deployment and dependency ownership add cost. |
| D | High rewrite. EF Core, policies, background services and SignalR suit transactions and real-time. Strong Windows device and service ecosystem; Linux hosting feasible. AI APIs supported. Hiring and gateway adapters need a parity plan; validate .NET lifecycle and runtimes per release. |
| E | High rewrite with limited ERP admin reuse. SQL-first access, concurrency and small binaries suit device/edge components. Core business workflows and report tooling require assembly. Simple hosting for one binary, higher development cost for feature parity. AI and gateway integrations through HTTP where SDKs lag. |
| F | Highest adoption and parity burden. Predictable resource use can suit an isolated hardware or sync agent. SQLx ecosystem and asynchronous networking are viable. ERP admin, gateways and AI usually need more adapter work. Model hosting and governance still external. |
| G | High rewrite with strong relational, messaging and security tooling. Mature enterprise ERP ecosystem and long-lived deployments. JVM sizing and operational complexity need benchmarking. Real-time and AI clients available; hardware through OS/desktop adapters. |
| H | Keep Laravel transaction ownership, add an independently deployed Python AI service or Rust/Go device agent when a measured need justifies it. Event contracts and security become cross-service responsibilities. Operate extra deployments only where a runtime adds clear value. A NestJS core variant carries Option B's rewrite risk. |

## Source-to-target mapping

| Existing source | Recommended retained or evolved target | If core moves to NestJS |
|---|---|---|
| Eloquent models, query scopes, migrations | Keep models with explicit tenant relationships and versioned migration parity | Prisma/TypeORM or SQL repositories, separate programmatic migration history and preserved IDs |
| Middleware, permissions, policies | Laravel middleware + dedicated resource policies and Spatie grants under explicit tenant context | Guards, decorators and policy service with imported permission semantics |
| Laravel authentication and sessions | Keep browser sessions, signed email verification and recovery; add scoped API auth and MFA | Session/identity adapter, temporary shared gateway or planned reauthentication; preserve reset/verify contracts |
| Events/listeners and queue workers | Laravel domain events, transactional outbox, worker queues, idempotent consumers | Outbox in same transaction, subscriber services and BullMQ or equivalent |
| Inertia, Ziggy and React | Preserve browser routes and route names; add typed JSON contracts | Adopt API/client routing per slice or retain Laravel view gateway during migration |
| Gateways and SaaS plans | Keep validated adapters; centralize purchase intent, verification and reconciliation | Reimplement each approved adapter or bridge to isolated Laravel service until contract parity |
| PDF, spreadsheet and mail | Preserve Dompdf/Excel/template output and notifications with fixtures | New PDF/spreadsheet/template engines and golden-file comparisons |
| Installer and scheduled jobs | Authorized deployment automation, tenant-safe scheduler, existing install/upgrade contract | Publish deployment/upgrade tooling with entitlement rights confirmed; explicit job migration |

A rewrite has highest business-rule reconstruction risk and longest dual-running burden. A strangler migration is viable for a bounded adapter with one writer and rollback routing. Modular modernization provides the earliest risk reduction and keeps one transactional core. Hybrid is a follow-up when offline or AI requirements exceed the core runtime's practical scope. No hosting price or LTS guarantee is assumed from these relative grades.
