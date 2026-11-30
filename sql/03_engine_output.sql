DROP TABLE IF EXISTS engine_escalations;
DROP TABLE IF EXISTS engine_results;

CREATE TABLE engine_results (
  result_id         SERIAL PRIMARY KEY,
  ticket_id         VARCHAR(10),
  user_id           VARCHAR(10),
  user_type         VARCHAR(10),
  issue_category    VARCHAR(20),
  amount            NUMERIC,
  previous_contacts INT,
  unresolved_hours  INT,
  status            VARCHAR(20) NOT NULL,   -- Processed / Manual Review / Duplicate
  priority          VARCHAR(10),
  assigned_team     VARCHAR(30),
  sla_minutes       INT,
  errors            TEXT,
  linked_to         VARCHAR(10)
);

CREATE TABLE engine_escalations (
  escalation_id SERIAL PRIMARY KEY,
  result_id     INT REFERENCES engine_results(result_id),
  reason        VARCHAR(40),
  target        VARCHAR(30)
);