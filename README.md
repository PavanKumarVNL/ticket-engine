# Support Ticket Prioritisation & Routing Engine

Simulated training project (not Uber's actual policies).
Reads support tickets (JSON), applies priority, routing, SLA and escalation rules
in JavaScript, stores results in PostgreSQL, and analyses them with SQL.

## Run
npm install
node src/readTickets.js      # process tickets
node src/loadToDb.js         # load results into PostgreSQL
npm test                     # run 15 test cases
