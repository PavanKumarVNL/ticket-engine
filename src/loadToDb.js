const fs = require("fs");
const { Pool } = require("pg");
const { processAll } = require("../src/engine");

const path = require("path");
const tickets = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "tickets.json"), "utf8")
);const results = processAll(tickets); // same order as tickets

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/ticket_engine",
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("TRUNCATE engine_escalations, engine_results RESTART IDENTITY");

    for (let i = 0; i < results.length; i++) {
      const t = tickets[i];
      const r = results[i];

      const inserted = await client.query(
        `INSERT INTO engine_results
           (ticket_id, user_id, user_type, issue_category, amount,
            previous_contacts, unresolved_hours, status, priority,
            assigned_team, sla_minutes, errors, linked_to)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         RETURNING result_id`,
        [
          r.ticket_id ?? null,
          t?.user?.user_id ?? null,
          t?.user?.user_type ?? null,
          t?.issue?.category ?? null,
          t?.issue?.amount ?? null,
          t?.history?.previous_contacts ?? null,
          t?.history?.unresolved_hours ?? null,
          r.status,
          r.priority ?? null,
          r.assignedTeam ?? null,
          r.sla ?? null,
          r.errors ? r.errors.join(", ") : null,
          r.linkedTo ?? null,
        ]
      );

      const resultId = inserted.rows[0].result_id;
      for (const e of r.escalations ?? []) {
        await client.query(
          "INSERT INTO engine_escalations (result_id, reason, target) VALUES ($1,$2,$3)",
          [resultId, e.reason, e.target]
        );
      }
    }

    await client.query("COMMIT");
    console.log(`Loaded ${results.length} results.`);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Load failed, rolled back:", err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

main();