# Decision log

| Decision | Status | Rationale |
|---|---|---|
| Existing Windows checkout is authoritative | Owner direction | Preserve local work and use GitHub to synchronize the verified changes. |
| Audit only until approval | Owner direction | Establish reproducible evidence and avoid premature application or language changes. |
| Keep Laravel and React/Inertia | Proposed | Best reuse and lower parity risk. Prioritize correctness in shared business rules. |
| PostgreSQL as the target | Proposed | Adopt only after query parity, existing record reconciliation and cutover/rollback rehearsal. |
| Local edge components for offline POS | Proposed after pilot criteria | Separate the edge client from authoritative sale and ledger ownership; confirm hardware and merchant policy first. |

[Language and architecture evaluation](audit/09-LANGUAGE-MIGRATION-ASSESSMENT.md) · [Required owner decisions](audit/15-MODERNIZATION-ROADMAP.md)
