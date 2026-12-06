/**
 * 샘플 체험용 가상 인물 데이터. 실존 계정이 아니며 번들에 포함되어 GitHub가 죽어도 동작한다.
 * 고정 시드 PRNG로 생성하므로 항상 같은 결과가 나온다.
 */
import { addDays, diffDays, weekdayOf, YEAR_START } from "@/lib/dates";
import type { DayCount } from "@/lib/types";

export const SAMPLE_AS_OF = "2026-12-06";

export type Sample = {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  days: DayCount[];
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type DayRule = { p: number; min: number; max: number };

/** 요일별 (활동 확률, 최소, 최대) 규칙으로 잔디를 만든다. index 0=일 ~ 6=토 */
function generate(seed: number, rules: DayRule[]): DayCount[] {
  const rand = mulberry32(seed);
  const n = diffDays(SAMPLE_AS_OF, YEAR_START) + 1;
  const days: DayCount[] = [];
  for (let i = 0; i < n; i++) {
    const date = addDays(YEAR_START, i);
    const r = rules[weekdayOf(date)];
    const active = rand() < r.p;
    const count = active ? r.min + Math.floor(rand() * (r.max - r.min + 1)) : 0;
    days.push({ date, count });
  }
  return days;
}

const weekday = (rule: DayRule, weekend: DayRule, overrides: Record<number, DayRule> = {}) =>
  [0, 1, 2, 3, 4, 5, 6].map((w) => overrides[w] ?? (w === 0 || w === 6 ? weekend : rule));

export const SAMPLES: Sample[] = [
  {
    id: "kim",
    name: "야근하는 김개발",
    emoji: "🌙",
    tagline: "퇴근은 했는데 노트북은 퇴근 안 함",
    days: generate(2026_1, weekday({ p: 0.72, min: 3, max: 12 }, { p: 0.3, min: 1, max: 6 })),
  },
  {
    id: "park",
    name: "주말에만 나타나는 박주말",
    emoji: "🏕️",
    tagline: "평일엔 회사 코드, 주말엔 내 코드",
    days: generate(2026_2, weekday({ p: 0.1, min: 1, max: 2 }, { p: 0.8, min: 3, max: 8 })),
  },
  {
    id: "lee",
    name: "금요일의 이머지",
    emoji: "⚡",
    tagline: "금요일 17시, 머지 버튼 앞에서 가장 빛남",
    days: generate(
      2026_3,
      weekday({ p: 0.4, min: 1, max: 3 }, { p: 0.05, min: 1, max: 1 }, { 5: { p: 0.85, min: 6, max: 14 } }),
    ),
  },
];

export function getSample(id: string): Sample | undefined {
  return SAMPLES.find((s) => s.id === id);
}
