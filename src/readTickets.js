const fs = require("fs");
const { processAll } = require("../src/engine.js");

const tickets = JSON.parse(fs.readFileSync("../data/tickets.json", "utf8"));
const results = processAll(tickets);
fs.writeFileSync("data/output.json", JSON.stringify(results, null, 2));