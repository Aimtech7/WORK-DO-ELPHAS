# Executive summary

**Retain Laravel, PHP, React/TypeScript and Inertia. Modernize transaction and authorization rules in place. Keep the compatible MySQL-family engine for baseline testing and migrate to PostgreSQL only after query parity and data reconciliation.** Build an explicit modular monolith with one owner of sales, money and stock records. Add separate edge/runtime services after the offline pilot proves a need.

This is a substantial retail operations and SaaS administration application with POS, carts, loyalty, sales, purchases, returns, expenses, customers, vendors, branches, quotations, register sessions, asset tracking and reporting. SaaS surfaces include company workspaces, plans, coupons, payment adapters, permissions, templates and public site content. Existing workflows, relationships, role definitions, operational data and merchant-facing UI are the main reuse opportunity.

Public quotation status actions lack resource authorization. Checkout uses submitted prices and discounts, and its stock update can lose writes under concurrency. Some purchase and return stock operations can commit only part of a business transition. Tenant and branch scopes need explicit verification, reporting ties the app to MySQL-style SQL, and a working locked runtime has not been demonstrated. Operational finance tracking provides a base for accounting but the data model lacks a double-entry ledger.

## Readiness score

**48/100 for a production modernization baseline.** Rubric awards points for observed functional breadth, enforceable invariants and reproducible evidence. Scores are architectural judgments, not operational benchmarks.

| Criterion | Score | Evidence |
|---|---:|---|
| Functional coverage | 17/20 | Working-shaped source for core workflows, broad module inventory; feature acceptance missing |
| Transaction/data integrity | 8/20 | Related schemas and some transactions, weak stock/price/return invariants |
| Security and tenant isolation | 7/20 | Sessions/RBAC and ownership filters exist, public quote and pricing gaps; broad isolation unverified |
| Reproducibility/testing | 4/15 | Locks and tests exist, frontend checks fail and PHP runtime unavailable |
| Deployability/operations | 5/15 | Runtime config and installers exist, tested backup/pipeline and deployment evidence missing |
| Extensibility | 7/10 | Reusable framework and domain surfaces, controller coupling and database dialect gaps |
| Total | **48/100** | |

## Strategy decision

| Strategy | Assessment |
|---|---|
| **A. Improve existing application with minimum disruption** | **Recommended.** First earn a locked baseline and rights, then enforce tenant, price, inventory, tender and return invariants with tests. Migrate PostgreSQL after parity. Highest reuse and quickest path to reducing current risk. |
| B. Incrementally migrate to a hybrid architecture | Follow when hardware, offline edge or AI workloads justify separate components. Keep Laravel owning authoritative records and use versioned APIs and durable event delivery. Higher operating complexity. |
| C. Complete modernization and platform rewrite | Highest delivery cost, migration risk and elapsed time. Requires reconstruction and proof of role, pricing, tax, documents, payment, reporting and data behavior. Evidence does not currently justify it. |

[Risk register](14-RISK-REGISTER.md) · [Prioritized roadmap and owner decisions](15-MODERNIZATION-ROADMAP.md) · [Baseline and blockers](13-BASELINE-TEST-RESULTS.md) · [Language scoring](09-LANGUAGE-MIGRATION-ASSESSMENT.md)

The assessment covers tracked-file inventory, schema declarations, main implementation paths and static security risks. Complete path-by-path runtime acceptance, independent validation of merchant/provider behavior and active license rights, live schema parity, full PHP advisory results, throughput and clean build remain open. No implementation began.
