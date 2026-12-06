import { addDays, clampAsOf, diffDays, weekdayOf, YEAR_START } from "./dates";
import type { DayCount, Metrics } from "./types";

/**
 * 일별 기여 기록으로 지표를 계산한다.
 * - 2026-01-01 ~ asOf(KST) 범위만 사용한다 (GitHub HTML은 12/31까지 미래 칸도 내려준다).
 * - 빠진 날짜는 0건으로 본다.
 */
export function computeMetrics(days: DayCount[], asOfInput: string): Metrics {
  const asOf = clampAsOf(asOfInput);
  const byDate = new Map<string, number>();
  for (const d of days) {
    if (d.date < YEAR_START || d.date > asOf) continue;
    byDate.set(d.date, (byDate.get(d.date) ?? 0) + Math.max(0, d.count | 0));
  }

  const daysElapsed = diffDays(asOf, YEAR_START) + 1;
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  const recentStart = addDays(asOf, -90); // 최근 91일
  const prevStart = addDays(asOf, -181); // 그 이전 91일
  const last30Start = addDays(asOf, -29);

  let total = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let run = 0;
  let recent3 = 0;
  let prev3 = 0;
  let last30 = 0;
  let maxDay: DayCount = { date: YEAR_START, count: 0 };

  for (let i = 0; i < daysElapsed; i++) {
    const date = addDays(YEAR_START, i);
    const count = byDate.get(date) ?? 0;
    total += count;
    weekdayTotals[weekdayOf(date)] += count;
    if (count > 0) {
      activeDays++;
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 0;
    }
    if (date >= recentStart) recent3 += count;
    else if (date >= prevStart) prev3 += count;
    if (date >= last30Start) last30 += count;
    if (count > maxDay.count) maxDay = { date, count };
  }

  let topWeekday = 0;
  for (let w = 1; w < 7; w++) {
    if (weekdayTotals[w] > weekdayTotals[topWeekday]) topWeekday = w;
  }

  const trendPct = Math.round(((recent3 - prev3) / Math.max(prev3, 1)) * 100);
  const trend = trendPct >= 20 ? "up" : trendPct <= -20 ? "down" : "flat";
  const safe = (n: number) => (total > 0 ? n / total : 0);

  return {
    asOf,
    total,
    activeDays,
    daysElapsed,
    longestStreak,
    weekendRatio: safe(weekdayTotals[0] + weekdayTotals[6]),
    weekdayTotals,
    topWeekday,
    fridayRatio: safe(weekdayTotals[5]),
    recent3,
    prev3,
    trendPct,
    trend,
    last30Share: safe(last30),
    maxDay,
    maxDayShare: safe(maxDay.count),
  };
}
