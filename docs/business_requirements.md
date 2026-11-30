# Business Requirements: Support Ticket Prioritisation & Routing Engine

## Policy rules (from the brief)
| Condition | Priority | Team | SLA |
|---|---|---|---|
| Safety issue | Critical | Safety Operations | 15 min |
| Payment, amount > ₹2,000 | High | Payments Support | 2 hours |
| Driver account access issue | High | Account Support | 2 hours |
| Trip issue | Medium | Trip Support | 8 hours |
| General technical issue | Low | Technical Support | 24 hours |

## Escalation rules
| Condition | Action |
|---|---|
| Critical priority | Immediate escalation |
| High priority, unresolved > 2 hours | Senior Support |
| More than 3 previous contacts | Resolution Specialist |
| Missing mandatory information | Manual Review |
| Duplicate open ticket | Link to existing ticket |

## Processing order
1. Validate (invalid → Manual Review, stop)
2. Duplicate check (duplicate → link, stop)
3. Assign priority → team → SLA
4. Evaluate escalation rules

## Conflict handling
- Priority: Safety is always Critical.
- The primary team comes from the issue category and never changes.
- Escalations are recorded as a separate list; every matching rule adds its own reason.
- Example: Safety ticket with 5 contacts → Safety Operations, Critical, 15 min SLA, escalations: Immediate Escalation + Resolution Specialist.

## Assumptions (where the brief is silent)
1. "Driver unable to access account": any Driver Account ticket is treated as High.
2. All Trip tickets are Medium (completion status isn't in the data).
3. Payment of ₹2,000 or less is Low. The threshold is strictly "above" ₹2,000.
4. Payment amount of 0 or less is invalid → Manual Review.
5. Mandatory fields: ticket ID, user ID, valid category.
6. Duplicate = same ticket ID. Same user raising the same issue under a new ID (T101/T106) is not detected; noted as a future improvement.
7. A High ticket can carry two escalation reasons at once (e.g. T101).
