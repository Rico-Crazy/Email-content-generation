// Follow-up intervals in days
// Email 1: Day 1, Email 2: Day 3 (+2), Email 3: Day 7 (+4)
export const FOLLOW_UP_INTERVALS = [1, 3, 7];

/**
 * Get optimal send date in US Pacific Time, avoiding Mondays
 * Best days: Tuesday, Wednesday, Thursday (7:00 AM PST)
 */
export function getOptimalSendDate(baseDate: Date, daysOffset: number): {
  date: string;
  time: string;
  dayOfWeek: string;
} {
  // Create date in Pacific Time
  const targetDate = new Date(baseDate);
  targetDate.setDate(targetDate.getDate() + daysOffset);

  // Adjust for weekends and Monday
  const dayOfWeek = targetDate.getDay();

  if (dayOfWeek === 0) { // Sunday -> Tuesday
    targetDate.setDate(targetDate.getDate() + 2);
  } else if (dayOfWeek === 1) { // Monday -> Tuesday
    targetDate.setDate(targetDate.getDate() + 1);
  } else if (dayOfWeek === 6) { // Saturday -> Tuesday
    targetDate.setDate(targetDate.getDate() + 3);
  }

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return {
    date: targetDate.toISOString().split('T')[0],
    time: '07:00 PST',
    dayOfWeek: days[targetDate.getDay()]
  };
}
