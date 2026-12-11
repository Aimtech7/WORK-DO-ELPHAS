# Risk register

| ID | Priority | Status | Risk and evidence | Owner and release gate |
|---|---|---|---|---|
| R1 | P0 | Confirmed source pattern | Concurrent checkout uses read/absolute write (SaleController.php:54-59,227-243), holds mutate on-hand (PosCartController.php:183-201). | Commerce engineering. No oversell, duplicate movement or lost reservation under parallel/retry tests. |
| R2 | P0 | Confirmed | Public quote action lacks object-authority check (PublicQuotationController.php:45-66). | Security/commerce. Expiring scoped access and atomic audited status transition. |
| R3 | P0 | Confirmed source pattern | Client unit price/discount set document amounts (SaleController.php:32-35,71,103,130-150). | Finance/commerce. Deterministic server pricing and approved adjustments. |
| R4 | P0 | Potential | Unscoped foreign-key inputs and cross-owner data references (QuotationController.php:168-173; sales migration :15-18). | Platform. Cross-tenant/branch deny matrix and physical invariants. |
| R5 | P0 | Blocked | License/provenance grant absent from tracked root. | Owner and counsel. Document rights for hosted and on-prem distribution. |
| R6 | P0 | Observed advisory / partial | npm scanner flags 32 package entries and PHP scan not run. | Security/release. Assess reachability and resolve release-blocking advisories for both locks. |
| R7 | P1 | Confirmed source pattern | Returns and purchase stock reversals have non-atomic paths (PurchaseReturnController.php:342-360, PurchaseController.php:345-357). | Commerce. Posting/reversal transactions and idempotency. |
| R8 | P1 | Confirmed compatibility gap | MySQL-specific reporting (ReportController.php:168; ReferralController.php:40). | Data. Declared double-engine parity, reconciliation and rollback rehearsal. |
| R9 | P1 | Unverified | Callback and subscription lifecycle behavior across gateways (routes/web.php:67-114; CheckPlanAccess.php:21-91). | Payments. Payments and entitlements reconcile under replay, delay and expiry. |
| R10 | P1 | Confirmed gap in baseline | Toolchain failures and runtime unavailable (report 13). | Release. Repeatable isolated build/test workflow. |
| R11 | P1 | Potential | URL egress, raw HTML and permissive deploy configuration (report 06). | Security/platform. Restrict outbound network, sanitize content and harden docroot/installer. |
| R12 | P1 | Unverified | Regulatory fit, fiscal receipt behavior and weak WAN continuity. | Product/compliance. Official specs and merchant sandbox and device pilot. |
| R13 | P2 | Potential | Poor recovery from partial data write, tenant export or site outage. | Operations. Restore test and approved RPO/RTO, audit/retention rules. |
| R14 | P2 | Confirmed duplication / reachability open | Multiple checkout handlers and duplicate cookie settings route (report 02). | Frontend/platform. Trace usage and consolidate after parity fixtures. |

Priorities represent release impact, not findings maturity. Start with status and impact validation by owners. Do not use implementation of advanced modules as a substitute for the release gates.
