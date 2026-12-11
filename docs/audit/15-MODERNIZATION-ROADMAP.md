# Modernization roadmap

No implementation authorized. Time ranges below are rough planning windows for a small experienced team with owner availability. They are not a quote or production commitment. Payment onboarding, legal grants, source-data cleanup and fiscal acceptance may add elapsed time.

| Sequence | Work and acceptance gate | Complexity / indicative range |
|---|---|---|
| 0, P0 | Obtain rights and approve target customer, deployment, data boundaries, first payment providers and representative devices. Set up disposable fixtures and reproduce locked builds, lint results, PHP tests and route graph. | Medium / 1-3 weeks |
| 1, P0 | Close public quote authorization, tenant leaks, price and discount validation, dependency risks, media/webhook protections and installer exposure. Add security/permissions and order-acceptance fixtures. | High / 3-6 weeks |
| 2, P0 | Centralize server pricing, idempotency and stock/reservation posting. Rework holds, checkout, purchases/returns, tender and register close under transaction invariants. Add immutable audits and concurrency/duplicate-request checks. | High / 5-10 weeks |
| 3, P1 | Establish drift and database parity. Fix MySQL-specific queries, test migrator with representative copies, execute reconciliation, rehearsal and reversible phased cutover to PostgreSQL on approval. | High / 4-8 weeks |
| 4, P1 | Deliver Kenya pilot with Daraja settlement, eTIMS adapter, KES receipt/tax, hardware testing and accepted outage plan. Provision observability and backup restore evidence. | High / 6-12 weeks |
| 5, P1 | Deliver isolated device-sync and offline payment policy, stable tenant and branch inventory ownership, double-entry finance and supplier procurement foundations. Introduce phased rollouts based on merchant acceptance. | Very high / multiple releases |
| 6, P2 | Expand HR/payroll, CRM, projects, portals, manufacturing, BI and AI/workflow automation. Add separate languages/services only for bounded measured needs. | Very high / multiple releases |

Keep customer/vendor records, catalogs, sale/purchase/quote history, register workflows, role/plan definitions, notification templates and localization surface. Redesign public quote exchange, payments, stock, register accounting, the entitlement transition path, and explicit tenant/branch authorization. Merge duplicated checkout and cookie-settings handlers after usage is verified. Remove demo/example paths and unneeded providers only after tracing deployment use and owner approval.

## Required owner decisions before implementation

1. Confirm legal rights for multi-tenant SaaS and on-premise distribution.
2. Choose the first merchant vertical and first rollout form, and provide authorized test fixtures that represent real operational rules.
3. Define tenant, branch, warehouse, till and cashier scopes and whether staff may work across branches.
4. Confirm settlement/tender policy, allowed offline sales, oversell handling and whether the initial pilot needs eTIMS or payroll.
5. Select essential payment/notification providers and devices. Obtain official sandbox/onboarding accounts.
6. Set RPO/RTO, data residency and retention needs, supported platforms, staffing and pilot success criteria.
7. Approve Strategy A as the initial delivery scope, with any Strategy B extraction approved separately against measured requirements.
