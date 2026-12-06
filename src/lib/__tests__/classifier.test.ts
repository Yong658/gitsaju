import { describe, expect, it } from "vitest";
import { FORTUNE_IDS, type FortuneId } from "@/data/fortunes";
import { SAMPLES, SAMPLE_AS_OF } from "@/data/samples";
import { classify, RULES } from "@/lib/classifier";
import { computeMetrics } from "@/lib/metrics";
import type { Metrics } from "@/lib/types";

/** 어느 특수 규칙에도 걸리지 않는 평범한 프로필 → 만리 거북이 */
const base: Metrics = {
  asOf: "2026-12-06",
  total: 300,
  activeDays: 150,
  daysElapsed: 340,
  longestStreak: 10,
  weekendRatio: 0.2,
  weekdayTotals: [30, 50, 50, 60, 50, 30, 30],
  topWeekday: 3,
  fridayRatio: 0.1,
  recent3: 80,
  prev3: 80,
  trendPct: 0,
  trend: "flat",
  last30Share: 0.1,
  maxDay: { date: "2026-05-01", count: 10 },
  maxDayShare: 0.03,
};

const cases: [FortuneId, Partial<Metrics>][] = [
  ["hidden-master", { total: 5, activeDays: 3 }],
  ["grass-monk", { longestStreak: 60 }],
  ["night-dragon", { total: 2000 }],
  ["year-end-cram", { last30Share: 0.45 }],
  ["burst-volcano", { maxDayShare: 0.2 }],
  ["rising-phoenix", { recent3: 200, prev3: 50, trendPct: 300, trend: "up" }],
  ["hibernating-bear", { recent3: 10, prev3: 100, trendPct: -90, trend: "down" }],
  ["friday-storm", { topWeekday: 5, fridayRatio: 0.3 }],
  ["weekend-warrior", { weekendRatio: 0.55 }],
  ["weekend-submarine", { weekendRatio: 0.01 }],
  ["monday-exorcist", { topWeekday: 1 }],
  ["steady-turtle", {}],
];

describe("classify", () => {
  it.each(cases)("%s 에 도달할 수 있다", (id, patch) => {
    expect(classify({ ...base, ...patch })).toBe(id);
  });

  it("12종 괘 모두 도달 가능하다", () => {
    const reached = new Set(cases.map(([, p]) => classify({ ...base, ...p })));
    expect([...reached].sort()).toEqual([...FORTUNE_IDS].sort());
    expect(RULES.map((r) => r.id).sort()).toEqual([...FORTUNE_IDS].sort());
  });

  it("우선순위: 기여가 거의 없으면 다른 조건보다 숨은 고수가 먼저다", () => {
    expect(classify({ ...base, total: 10, activeDays: 2, weekendRatio: 1, maxDayShare: 0.9 })).toBe(
      "hidden-master",
    );
  });

  it("같은 입력이면 같은 결과 (결정론적)", () => {
    const m = { ...base, topWeekday: 5, fridayRatio: 0.3 };
    expect(classify(m)).toBe(classify(structuredClone(m)));
  });
});

describe("가상 인물 샘플", () => {
  const expected: Record<string, FortuneId> = {
    kim: "night-dragon",
    park: "weekend-warrior",
    lee: "friday-storm",
  };
  it.each(SAMPLES.map((s) => [s.id, s] as const))("%s 는 의도한 괘로 분류된다", (id, s) => {
    expect(classify(computeMetrics(s.days, SAMPLE_AS_OF))).toBe(expected[id]);
  });
});
