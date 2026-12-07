
import { hoursBetween } from "./format.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  const elapsedHours = hoursBetween(createdAt, nowText);

  if (Number.isNaN(elapsedHours)) {
    return false;
  }

  return elapsedHours >= 24;
}
