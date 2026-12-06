import type { FortuneId } from "@/data/fortunes";
import type { Metrics } from "./types";

type Rule = { id: FortuneId; when: (m: Metrics) => boolean; why: string };

/**
 * 우선순위 순으로 평가하고 처음 맞는 괘를 반환한다 (결정론적).
 * 위에 있을수록 특징이 강한 패턴이다.
 */
export const RULES: Rule[] = [
  {
    id: "hidden-master",
    why: "공개 기여가 거의 없음 (비공개 활동 위주 포함)",
    when: (m) => m.total < 20 || m.activeDays < 8,
  },
  {
    id: "grass-monk",
    why: "45일 이상 연속 또는 경과일의 75% 이상 출석",
    when: (m) => m.longestStreak >= 45 || m.activeDays / m.daysElapsed >= 0.75,
  },
  {
    id: "night-dragon",
    why: "올해 기여 1,200회 이상",
    when: (m) => m.total >= 1200,
  },
  {
    id: "year-end-cram",
    why: "최근 30일이 올해 기여의 30% 이상",
    when: (m) => m.last30Share >= 0.3,
  },
  {
    id: "burst-volcano",
    why: "하루 기여가 올해 전체의 12% 이상",
    when: (m) => m.maxDayShare >= 0.12,
  },
  {
    id: "rising-phoenix",
    why: "최근 3개월이 직전 3개월보다 100% 이상 증가",
    when: (m) => m.trendPct >= 100 && m.recent3 >= 30,
  },
  {
    id: "hibernating-bear",
    why: "최근 3개월이 직전 3개월보다 60% 이상 감소",
    when: (m) => m.trendPct <= -60 && m.prev3 >= 30,
  },
  {
    id: "friday-storm",
    why: "금요일이 최다 요일이고 비율 22% 이상",
    when: (m) => m.topWeekday === 5 && m.fridayRatio >= 0.22,
  },
  {
    id: "weekend-warrior",
    why: "주말 비율 40% 이상",
    when: (m) => m.weekendRatio >= 0.4,
  },
  {
    id: "weekend-submarine",
    why: "주말 비율 5% 이하",
    when: (m) => m.weekendRatio <= 0.05,
  },
  {
    id: "monday-exorcist",
    why: "월요일이 최다 요일",
    when: (m) => m.topWeekday === 1,
  },
  {
    id: "steady-turtle",
    why: "위 어디에도 속하지 않는 균형형",
    when: () => true,
  },
];

export function classify(m: Metrics): FortuneId {
  for (const rule of RULES) {
    if (rule.when(m)) return rule.id;
  }
  return "steady-turtle";
}
