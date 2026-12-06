import { describe, expect, it } from "vitest";
import { addDays, todayKst, weekdayOf } from "@/lib/dates";
import { computeMetrics } from "@/lib/metrics";

describe("dates", () => {
  it("KST 기준 오늘: UTC 15:00 이후면 다음 날", () => {
    expect(todayKst(new Date("2026-12-06T14:59:00Z"))).toBe("2026-12-06");
    expect(todayKst(new Date("2026-12-06T15:00:00Z"))).toBe("2026-12-07");
  });
  it("요일", () => {
    expect(weekdayOf("2026-01-01")).toBe(4); // 목
    expect(weekdayOf("2026-12-12")).toBe(6); // 토 (행사일)
  });
});

describe("computeMetrics", () => {
  it("빈 데이터면 0", () => {
    const m = computeMetrics([], "2026-03-01");
    expect(m.total).toBe(0);
    expect(m.weekendRatio).toBe(0);
    expect(m.daysElapsed).toBe(60);
  });

  it("최장 스트릭, 주말 비율, 최다 요일", () => {
    // 2026-01-05(월)~01-11(일) 7일 연속, 하루 쉬고 01-13 1건
    const days = Array.from({ length: 7 }, (_, i) => ({ date: addDays("2026-01-05", i), count: 1 }));
    days.push({ date: "2026-01-13", count: 5 }); // 화
    const m = computeMetrics(days, "2026-01-31");
    expect(m.total).toBe(12);
    expect(m.longestStreak).toBe(7);
    expect(m.activeDays).toBe(8);
    expect(m.weekendRatio).toBeCloseTo(2 / 12);
    expect(m.topWeekday).toBe(2);
    expect(m.maxDay).toEqual({ date: "2026-01-13", count: 5 });
  });

  it("기준일 이후(미래 칸)와 작년 데이터는 무시한다", () => {
    const m = computeMetrics(
      [
        { date: "2025-12-31", count: 100 },
        { date: "2026-06-01", count: 3 },
        { date: "2026-12-31", count: 100 },
      ],
      "2026-06-30",
    );
    expect(m.total).toBe(3);
  });

  it("최근 3개월 대 이전 3개월 추세", () => {
    const asOf = "2026-12-06";
    const m = computeMetrics(
      [
        { date: addDays(asOf, -10), count: 30 }, // 최근
        { date: addDays(asOf, -120), count: 10 }, // 이전
        { date: addDays(asOf, -200), count: 999 }, // 범위 밖
      ],
      asOf,
    );
    expect(m.recent3).toBe(30);
    expect(m.prev3).toBe(10);
    expect(m.trendPct).toBe(200);
    expect(m.trend).toBe("up");
  });
});
