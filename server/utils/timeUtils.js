/**
 * Formats a Date into an exact India Standard Time (Asia/Kolkata) string
 * so database records display accurate local event time alongside UTC Date fields.
 */
export function formatLocalTimeIST(date = new Date()) {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);

  return `${formatted} IST`;
}
