# Architecture

Laravel routes render React/TypeScript over Inertia and expose web-route JSON endpoints for POS. Eloquent and Laravel migrations back the business domains. Routes, request validation, Spatie permission checks and controller scopes shape access. Sales controllers orchestrate checkout, stock, loyalty and session totals. Dedicated services handle selected providers, notifications and storage.

The proposed architecture retains Laravel and Inertia. Define tenant context and harden resource boundaries, then move stock, sales, payment and posting invariants into focused application services. Use an outbox for external side effects and dedicated APIs for device sync. Preserve the current compatible database for the initial baseline and target PostgreSQL after migration and reconciliation gates. The proposal is pending approval. [Architecture audit](audit/04-ARCHITECTURE-AUDIT.md) · [Database audit](audit/05-DATABASE-AUDIT.md)
