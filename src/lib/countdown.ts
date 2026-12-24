export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

/** Midnight in the visitor's own time zone. */
export const CHRISTMAS_2026 = new Date(2026, 11, 25, 0, 0, 0);
export const NEW_YEAR_2027 = new Date(2027, 0, 1, 0, 0, 0);

export function getTimeLeft(target: Date, now: Date): TimeLeft {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  const total = Math.floor(ms / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: false,
  };
}
