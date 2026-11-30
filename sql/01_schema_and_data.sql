CREATE TABLE support_tickets (
  ticket_id      VARCHAR(10) PRIMARY KEY,
  user_id        VARCHAR(10),
  user_type      VARCHAR(10),
  issue_category VARCHAR(20),
  amount         NUMERIC,
  ticket_status  VARCHAR(10),
  created_at     TIMESTAMP
);

CREATE TABLE ticket_history (
  history_id           VARCHAR(10) PRIMARY KEY,
  ticket_id            VARCHAR(10) REFERENCES support_tickets(ticket_id),
  previous_contacts    INT,
  unresolved_hours     INT,
  previous_escalations INT
);

CREATE TABLE ticket_resolution (
  ticket_id                VARCHAR(10) REFERENCES support_tickets(ticket_id),
  assigned_team            VARCHAR(30),
  priority                 VARCHAR(10),
  escalation_status        VARCHAR(20),
  resolution_time_minutes  INT
);

INSERT INTO support_tickets VALUES
('T101','U101','Driver','Payment',3500,'Open','2026-11-20 10:00'),
('T102','U102','Rider','Trip',0,'Open','2026-11-20 10:30'),
('T103','U103','Driver','Safety',0,'Open','2026-11-20 11:00'),
('T104','U104','Rider','Technical',0,'Open','2026-11-20 11:30'),
('T105','U105','Driver','Account',0,'Open','2026-11-20 12:00'),
('T106','U101','Driver','Payment',2500,'Open','2026-11-20 13:00');

INSERT INTO ticket_history VALUES
('H101','T101',4,3,1),('H102','T102',1,1,0),('H103','T103',0,0,0),
('H104','T104',2,5,0),('H105','T105',1,3,0),('H106','T106',4,1,0);

INSERT INTO ticket_resolution VALUES
('T101','Payments Support','High','Escalated',110),
('T102','Trip Support','Medium','Not Escalated',300),
('T103','Safety Operations','Critical','Escalated',12),
('T104','Technical Support','Low','Not Escalated',600),
('T105','Account Support','High','Escalated',90);