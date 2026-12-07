
import { formatAge, hoursSince } from "./format.js";
import { isOverdueFor } from "./week.js";

const statusRank = {
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
};

function statusLabel(status) {
  if (status === "in-progress") {
    return "In progress";
  }
  if (status === "blocked") {
    return "Blocked";
  }
  if (status === "review") {
    return "Review";
  }
  if (status === "done") {
    return "Done";
  }
  return "Open";
}

function countRequests(requests, nowText) {
  const counts = {
    total: requests.length,
    open: 0,
    inProgress: 0,
    blocked: 0,
    review: 0,
    done: 0,
    overdue: 0,
  };

  for (const request of requests) {
    const age = hoursSince(request.createdAt, nowText);

    if (Number.isNaN(age)) {
      throw new Error(`Invalid date in request ${request.id}`);
    }

    if (Object.hasOwn(statusRank, request.status)) {
      const countKey = request.status === "in-progress"
        ? "inProgress"
        : request.status;

      counts[countKey] += 1;
    }

    if (isOverdueFor(request.createdAt, nowText, request.status)) {
      counts.overdue += 1;
    }
  }

  return counts;
}

function getPriority(request, age) {
  if (request.impact === "high") {
    return "HIGH";
  }
  if (age >= 72) {
    return "HIGH";
  }
  if (request.impact === "medium" || age >= 24) {
    return "MEDIUM";
  }
  return "LOW";
}

function buildReportItems(requests, nowText) {
  const reportItems = [];

  for (const request of requests) {
    const age = hoursSince(request.createdAt, nowText);
    const priority = getPriority(request, age);

    reportItems.push({
      id: request.id,
      priority,
      priorityRank: priority === "HIGH" ? 3 : priority === "MEDIUM" ? 2 : 1,
      age,
      status: request.status,
      title: request.title,
    });
  }

  return reportItems;
}

function sortReportItems(reportItems) {
  return reportItems.sort((left, right) => {
    if (left.priorityRank !== right.priorityRank) {
      return right.priorityRank - left.priorityRank;
    }
    if (left.age !== right.age) {
      return right.age - left.age;
    }
    return statusRank[left.status] - statusRank[right.status];
  });
}

function formatReportItems(reportItems) {
  return reportItems.map((item) => [
    item.id,
    item.priority,
    statusLabel(item.status),
    formatAge(item.age),
    item.title,
  ].join(" | "));
}

function formatReport(counts, reportItems) {
  const reportLines = [
    "MAINTENANCE REPORT",
    `Total: ${counts.total}`,
    `Open: ${counts.open}`,
    `In progress: ${counts.inProgress}`,
    `Blocked: ${counts.blocked}`,
    `Review: ${counts.review}`,
    `Done: ${counts.done}`,
    `Overdue: ${counts.overdue}`,
    "--",
    ...formatReportItems(reportItems),
  ];

  return reportLines.join("\n");
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const counts = countRequests(requests, nowText);
  const reportItems = buildReportItems(requests, nowText);

  sortReportItems(reportItems);

  return formatReport(counts, reportItems);
}
