# Future modules

| Domain | Existing foundation | Expansion and build order |
|---|---|---|
| Retail/POS | Cart, held carts, sales, pay labels, sessions, branches, loyalty, barcode/receipt surfaces | First safe checkout, reservations, split tender, shift close and reversals. Then offline POS, terminal pairing, printer/scanner/drawer support and branch sync. |
| Finance and financial reporting | Expenses, sale/purchase/return totals, tax and operational reporting | Immutable double-entry journal, chart of accounts, AR/AP, settlement, period close, consolidated financials and reconciliation. Attach postings to commercial documents. |
| Inventory, warehouses and manufacturing | Product stock, purchase/returns, expiry | Stock ledger, locations, transfers, cycle counts, reservations, lot/serial/expiry and costing. Manufacturing BOM, work orders, consumption/yield after ledger. |
| Procurement and supplier management | Vendor CRUD and purchases | Requisitions, approvals, purchase orders, goods receipts, three-way match, supplier portal, supplier performance. |
| CRM, e-commerce and customer portal | Customers, loyalty, quotation and public page content | Customer lifecycle, consent/preferences, shared catalog, order status and quotes portal. E-commerce creates orders through same stock/tax APIs. |
| Invoice/quotation builder and documents | Existing quote screens, templates, PDFs and media | Versioned templates and layouts, fiscal output and credit notes, document retention, access control and attachments. |
| People and work | Users/RBAC and calendar | HR records, attendance, payroll rule packs, projects, tasks and time. Isolate payroll permissions and data retention. |
| Asset management | Asset register/categories and status | Custody, depreciation, maintenance, lifecycle, asset-to-ledger postings. |
| BI, AI and automation | Reports, dashboard, OpenAI text generation, outbound hooks | Govern BI metrics and AI read scope, provenance and costs. Introduce permissioned workflow rules and human approvals for ledger or payment actions. |
| Messaging and integrations | SMTP/email templates, Twilio/Slack, Google Calendar, Zoom settings and outgoing webhooks | Add governed WhatsApp/SMS/email adapters and versioned API hub with retry, consent, signing and delivery logs. |
| SaaS and operations | Plans, coupons, permissions, company administration | Integrate subscription renewal/settlement, tenant lifecycle, backups and disaster recovery, security events and append-only audit trails. |
| Platform clients and industry extensions | React web and Laravel core | Mobile/desktop only after API and sync invariants. Use separately versioned industry modules behind explicit permission, configuration and tenancy contracts. |

Preserve and test existing workflows before extending them. Keep taxation and country-specific fields behind jurisdiction modules. Build portals and vertical modules on common catalog, identity, document, payment and ledger APIs.
