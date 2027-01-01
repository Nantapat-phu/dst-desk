/** Words for the days left until an exam, or null once it has started and passed. Counts calendar days where the reader is. */
export function countdown(date: string, today = new Date()): string | null {
  const [year, month, day] = date.split('-').map(Number);
  const days = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000);
  if (days < 0) return null;
  if (days === 0) return 'Starts today';
  return days === 1 ? '1 day left' : `${days} days left`;
}
