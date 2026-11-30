const TEAM_BY_CATEGORY = {
  Safety: "Safety Operations",
  Payment: "Payments Support",
  Account: "Account Support",
  Trip: "Trip Support",
  Technical: "Technical Support",
};  

const SLA_MINUTES_BY_PRIORITY = { Critical: 15, High: 120, Medium: 480, Low: 1440 };

function validateTicket(ticket) {
  const errors = [];
  if (!ticket?.ticket_id) errors.push("MISSING_TICKET_ID");
  if (!ticket?.user?.user_id) errors.push("MISSING_USER");

  const category = ticket?.issue?.category;
  if (!category) errors.push("MISSING_CATEGORY");
  else if (!TEAM_BY_CATEGORY[category]) errors.push("UNKNOWN_CATEGORY");

  const amount = ticket?.issue?.amount ?? 0;
  const badType = typeof amount !== "number" || Number.isNaN(amount);
  const badValue = amount < 0 || (category === "Payment" && amount <= 0);
  if (badType || badValue) errors.push("INVALID_AMOUNT");
  return errors;
}

function assignPriority(ticket) {
  const { category, amount = 0 } = ticket.issue;
  const userType = ticket.user.user_type;

  if (category === "Safety") return "Critical";
  if (category === "Payment" && amount > 2000) return "High";
  if (category === "Account" && userType === "Driver") return "High";
  if (category === "Trip") return "Medium";
  return "Low";
}

function assignSupportTeam(ticket) {
  return TEAM_BY_CATEGORY[ticket.issue.category];
}

function calculateSLA(priority) {
  return SLA_MINUTES_BY_PRIORITY[priority] ?? null;
}

function checkEscalation(ticket, priority) {
  const contacts = ticket.history?.previous_contacts ?? 0;
  const hours = ticket.history?.unresolved_hours ?? 0;
  const escalations = [];

  if (priority === "Critical")
    escalations.push({ reason: "CRITICAL_PRIORITY", target: "Immediate Escalation" });
  if (priority === "High" && hours > 2)
    escalations.push({ reason: "HIGH_UNRESOLVED_OVER_2H", target: "Senior Support" });
  if (contacts > 3)
    escalations.push({ reason: "REPEAT_CONTACTS_OVER_3", target: "Resolution Specialist" });
  return escalations;
}

function processTicket(ticket) {
  const errors = validateTicket(ticket);
  if (errors.length > 0) {
    return { ticket_id: ticket?.ticket_id ?? null, status: "Manual Review", errors };
  }
  const priority = assignPriority(ticket);
  return {
    ticket_id: ticket.ticket_id,
    status: "Processed",
    priority,
    assignedTeam: assignSupportTeam(ticket),
    sla: calculateSLA(priority),
    escalations: checkEscalation(ticket, priority),
  };
}

function processAll(tickets) {
  const seen = new Set();
  return tickets.map((ticket) => {
    const id = ticket?.ticket_id;
    if (id && seen.has(id)) return { ticket_id: id, status: "Duplicate", linkedTo: id };
    if (id) seen.add(id);
    return processTicket(ticket);
  });
}

module.exports = { validateTicket, assignPriority, assignSupportTeam, calculateSLA, checkEscalation, processTicket, processAll };