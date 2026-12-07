
import { formatAge, hoursSince } from "./format.js";
import { isOverdueFor } from "./week.js";
import {
  STATUS_SORT_RANK,
  STATUS_LABELS,
  PRIORITY_THRESHOLDS,
  PRIORITY_RANK,
} from "./policy.js";

function isHighPriority(request, ageInHours) {
  return request.impact === "high"
    || ageInHours >= PRIORITY_THRESHOLDS.high;
}

function isMediumPriority(request, ageInHours) {
  return request.impact === "medium"
    || ageInHours >= PRIORITY_THRESHOLDS.medium;
}

function getPriority(request, ageInHours) {
  if (isHighPriority(request, ageInHours)) {
    return "HIGH";
  }

  if (isMediumPriority(request, ageInHours)) {
    return "MEDIUM";
  }

  return "LOW";
}

function countRequests(requests, reportDateTime) {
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
    const ageInHours = hoursSince(request.createdAt, reportDateTime);

    if (Number.isNaN(ageInHours)) {
      throw new Error(`Invalid date in request ${request.id}`);
    }

    if (Object.hasOwn(STATUS_SORT_RANK, request.status)) {
      const statusCountKey = request.status === "in-progress"
        ? "inProgress"
        : request.status;

      counts[statusCountKey] += 1;
    }

    if (isOverdueFor(request.createdAt, reportDateTime, request.status)) {
      counts.overdue += 1;
    }
  }

  return counts;
}

function buildReportItems(requests, reportDateTime) {
  const reportItems = [];

  for (const request of requests) {
    const ageInHours = hoursSince(request.createdAt, reportDateTime);
    const priority = getPriority(request, ageInHours);

    reportItems.push({
      id: request.id,
      priority,
      priorityRank: PRIORITY_RANK[priority],
      ageInHours,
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

    if (left.ageInHours !== right.ageInHours) {
      return right.ageInHours - left.ageInHours;
    }

    return STATUS_SORT_RANK[left.status] - STATUS_SORT_RANK[right.status];
  });
}

function formatReportItems(reportItems) {
  return reportItems.map((item) => [
    item.id,
    item.priority,
    STATUS_LABELS[item.status] ?? "Open",
    formatAge(item.ageInHours),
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

export function buildMaintenanceReport(requests, reportDateTime) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const counts = countRequests(requests, reportDateTime);
  const reportItems = buildReportItems(requests, reportDateTime);

  sortReportItems(reportItems);

  return formatReport(counts, reportItems);
}
