
const MILLISECONDS_PER_HOUR = 3_600_000;

export function hoursBetween(startText, endText) {
  const startDate = new Date(startText);
  const endDate = new Date(endText);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime())
  ) {
    return Number.NaN;
  }

  return (endDate.getTime() - startDate.getTime()) / MILLISECONDS_PER_HOUR;
}

export function hoursSince(createdAt, nowText) {
  return Math.max(0, Math.floor(hoursBetween(createdAt, nowText)));
}

export function formatAge(hours) {
  return `${hours}h`;
}
