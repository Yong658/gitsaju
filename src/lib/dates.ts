/** KST(UTC+9) 기준 날짜 유틸. 날짜는 모두 YYYY-MM-DD 문자열로 다룬다. */

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const YEAR = 2026;
export const YEAR_START = `${YEAR}-01-01`;
export const YEAR_END = `${YEAR}-12-31`;

/** 현재 시각의 KST 날짜 */
export function todayKst(now: Date = new Date()): string {
  return new Date(now.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** YYYY-MM-DD → UTC 자정 epoch ms (요일/일수 계산용, 시간대 무관) */
export function toEpochDay(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

export function addDays(date: string, n: number): string {
  return new Date(toEpochDay(date) + n * DAY_MS).toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string): number {
  return Math.round((toEpochDay(a) - toEpochDay(b)) / DAY_MS);
}

/** 0=일 ~ 6=토 */
export function weekdayOf(date: string): number {
  return new Date(toEpochDay(date)).getUTCDay();
}

export const WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"] as const;

/** 올해 범위로 기준일을 자른다 (연도가 지나도 2026년 잔디만 본다) */
export function clampAsOf(asOf: string): string {
  if (asOf > YEAR_END) return YEAR_END;
  if (asOf < YEAR_START) return YEAR_START;
  return asOf;
}
