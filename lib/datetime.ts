export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(months / 12);

  if (years > 0) {
    const remainingMonths = months % 12;
    return `${years}y ${remainingMonths}mo ago`;
  }

  if (months > 0) {
    const remainingDays = days % 30;
    return `${months}mo ${remainingDays}d ago`;
  }

  if (days > 0) {
    const remainingHours = hours % 24;
    return `${days}d ${remainingHours}h ago`;
  }

  if (hours > 0) {
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m ago`;
  }

  return `${minutes}m ago`;
}
