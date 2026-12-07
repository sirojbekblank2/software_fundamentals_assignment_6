import { hoursBetween } from "./format.js";
import { OVERDUE_AFTER_HOURS } from "./policy.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  const elapsedHours = hoursBetween(createdAt, nowText);

  if (Number.isNaN(elapsedHours)) {
    return false;
  }

  return elapsedHours >= OVERDUE_AFTER_HOURS;
}