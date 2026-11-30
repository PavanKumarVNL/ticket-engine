-- A. How did the engine handle all tickets?
SELECT status, COUNT(*) AS tickets,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct
FROM engine_results
GROUP BY status;

-- B. Priority distribution (processed tickets only)
SELECT priority, COUNT(*) AS tickets,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct
FROM engine_results
WHERE status = 'Processed'
GROUP BY priority;

-- C. Escalation summary
SELECT COUNT(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM engine_escalations e WHERE e.result_id = r.result_id)) AS escalated,
       COUNT(*) AS processed,
       ROUND(100.0 * COUNT(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM engine_escalations e WHERE e.result_id = r.result_id)) / COUNT(*), 2) AS escalation_pct
FROM engine_results r
WHERE r.status = 'Processed';

-- D. Escalations by reason
SELECT reason, target, COUNT(*) AS tickets
FROM engine_escalations
GROUP BY reason, target
ORDER BY tickets DESC;

-- E. Tickets with multiple escalation reasons
SELECT r.ticket_id, COUNT(*) AS reasons
FROM engine_results r
JOIN engine_escalations e ON e.result_id = r.result_id
GROUP BY r.ticket_id
HAVING COUNT(*) > 1;

-- F. Escalation rate by team
SELECT r.assigned_team, COUNT(*) AS tickets,
       COUNT(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM engine_escalations e WHERE e.result_id = r.result_id)) AS escalated
FROM engine_results r
WHERE r.status = 'Processed'
GROUP BY r.assigned_team;

-- G. Manual review reasons
SELECT errors, COUNT(*) FROM engine_results
WHERE status = 'Manual Review' GROUP BY errors;

-- H. Engine vs the spec's actual resolution data
SELECT r.ticket_id,
       r.priority AS engine_priority,
       x.priority AS actual_priority,
       (r.priority = x.priority) AS priority_match,
       x.resolution_time_minutes,
       r.sla_minutes,
       (x.resolution_time_minutes <= r.sla_minutes) AS within_sla
FROM engine_results r
JOIN ticket_resolution x ON x.ticket_id = r.ticket_id
WHERE r.status = 'Processed';