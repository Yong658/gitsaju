import { WEEKDAY_KO } from "./dates";
import type { Metrics } from "./types";

export type TemplateVars = Record<string, string | number>;

/** {key} 형태 변수를 치환한다. 없는 변수는 그대로 둔다 (테스트에서 누락을 잡기 위함). */
export function renderTemplate(tpl: string, vars: TemplateVars): string {
  return tpl.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in vars ? String(vars[key]) : whole,
  );
}

const pct = (r: number) => Math.round(r * 100);

function formatDateKo(date: string): string {
  const [, mm, dd] = date.split("-");
  return `${Number(mm)}월 ${Number(dd)}일`;
}

/** GitHub 지표 → 템플릿 변수 */
export function metricVars(name: string, m: Metrics): TemplateVars {
  return {
    name,
    total: m.total.toLocaleString("ko-KR"),
    streak: m.longestStreak,
    weekendRatio: pct(m.weekendRatio),
    fridayRatio: pct(m.fridayRatio),
    topWeekday: WEEKDAY_KO[m.topWeekday],
    activeDays: m.activeDays,
    trendPct: m.trendPct > 0 ? `+${m.trendPct}` : `${m.trendPct}`,
    maxDayCount: m.maxDay.count,
    maxDayDate: formatDateKo(m.maxDay.date),
    last30Share: pct(m.last30Share),
  };
}
