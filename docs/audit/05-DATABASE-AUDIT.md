# Database audit

[Migration declaration catalog](appendix-schema.txt) provides path and line-level column types, defaults, nullability, keys, constraints, indexes and alteration history. It includes up/down declarations. Treat the recorded declarations as repository intent and use catalog introspection in disposable databases to confirm final schema. The scan found 65 literal CREATE targets plus five configurable Spatie permission tables, and Laravel's runtime migration ledger is additional. Check notification drops/recreates and configured names before counting final tables.

| Domain | Tables |
|---|---|
| Framework/auth | users, password_reset_tokens, sessions, cache, cache_locks, jobs, job_batches, failed_jobs, login_histories; migrations (framework) |
| RBAC | permissions, roles, model_has_permissions, model_has_roles, role_has_permissions (config/permission.php:33, database/migrations/2025_05_25_000000_create_permission_tables.php:27-115) |
| POS and sales | branches, branch_sales_targets, cash_registers, pos_sessions, pos_carts, pos_cart_items, sales, sale_items, sale_returns, sale_return_items |
| Catalog and supply | customers, vendors, brands, categories, taxes, units, products, product_taxes, purchases, purchase_items, purchase_returns, purchase_return_items |
| Expenses/quotes/assets | expense_categories, expenses, quotations, quotation_items, asset_categories, assets |
| SaaS | plans, plan_requests, plan_orders, coupons, referral_settings, referrals, payout_requests, currencies, settings, payment_settings |
| Content/integrations | sms_notification_templates, notifications, notification_templates, notification_template_langs, user_notification_templates, landing_page_settings, landing_page_custom_pages, newsletter_subscriptions, contacts, media, media_items, email_templates, email_template_langs, user_email_templates, webhooks, calendar_events |
| Loyalty | loyalty_rules, loyalty_point_transactions |

Sale headers/lines and purchase headers/lines normalize repeating items. Product/tax pivot supports many-to-many. Pricing and tax snapshots across lines are appropriate if immutable. Duplicated mutable stock, loyalty balances and reports require reconciliation. Sales use individual FKs with cascading deletes, including customer, branch, register and creator, with date indexes (2025_02_01_000001_create_sales_table.php:14-35). These FKs check existence across the database without checking co-ownership. Cascade policy can remove trading history. Products use global unique SKU and scalar integer stock (2025_01_31_000007_create_products_table.php:14-29). POS sessions have nonunique user/status and register/status indexes (2025_02_01_000003_create_pos_sessions_table.php:14-32). createdBy() and local query scopes do much of the isolation work (app/Helpers/helper.php:1163, app/Models/BaseModel.php:18). Branch is generally a dimension; source does not establish universal branch authorization.

| Engine | Assessment |
|---|---|
| MySQL | Best fit for unchanged code based on DATE_FORMAT, MONTH and MD5. Runtime migration and SQL strict-mode parity still unverified. |
| MariaDB | Plausible with same family functions and separate Laravel driver; verify enum alterations, collation and migration behavior against chosen release. |
| PostgreSQL | Driver configured; full app incompatible as-is. Replace DATE_FORMAT (ReportController.php:168,393,667,899,1040,1162), MONTH (ReferralController.php:40,47), and public quotation MD5 lookup (PublicQuotationController.php:15). Review unsigned values, JSON indexing, case collation, identifier length and database-specific conditional uniqueness. |
| SQLite | Config default and PHPUnit setup (config/database.php:19, phpunit.xml:23-24). MySQL date functions and MD5 obstruct full workflows. Useful for targeted simple tests or a new client device-store design. |

Migration proposal. Freeze domain/schema changes, inventory physical schema and extract immutable encrypted backups with restore rehearsal. Fix SQL and define canonical tenant/branch, event timestamps, collations, numeric precision, status and ID mappings. Stage repeatable ETL into PostgreSQL with original primary keys, explicit orphan/quarantine report and sequence advancement. Preserve attachments, identity hashes, subscription metadata, payment references and app encryption compatibility via controlled key handling. Run at least two dry runs with anonymized datasets; compare row counts and hashes, totals by date/tenant/currency, payment references, stock/returns/held carts, register closing, loyalty, plan states and orphan counts. Require owner sign-off on every exception.

At cutover, drain workers, freeze writes, take final snapshot or replicate deltas with verified watermark, compare to source, perform read-only smoke, then open single primary writer. Before opening, rollback by returning traffic to unchanged source. After opening, freeze both sides and replay a tested reverse journal for target-only writes, or reconcile forward if reversal is unsafe. Set and test RPO/RTO and rollback trigger before cutover. Preserve source encrypted/read-only until retention acceptance. Use scoped application authorization and evaluate RLS with explicit transaction-bound tenant context and pinned tenant-safe pooling after correctness tests.
