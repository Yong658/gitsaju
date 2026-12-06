import { describe, expect, it } from "vitest";
import { FORTUNE_IDS, FORTUNES } from "@/data/fortunes";
import { SAMPLES, SAMPLE_AS_OF } from "@/data/samples";
import { AI_TOOLS, isValidBirthdate, LANGUAGES, manualFortuneId, manualVars } from "@/lib/manual";
import { computeMetrics } from "@/lib/metrics";
import { metricVars, renderTemplate } from "@/lib/render";

const SECTIONS = ["total", "deploy", "collab", "luckyStack", "taboo"] as const;
const leftover = /\{\w+\}/;

describe("운세 데이터", () => {
  it.each(FORTUNE_IDS.map((id) => [id]))("%s 는 모든 항목이 채워져 있다", (id) => {
    const f = FORTUNES[id];
    expect(f.id).toBe(id);
    expect([...f.subtitle]).toHaveLength(4);
    expect([...f.hanja]).toHaveLength(4);
    expect([...f.seal]).toHaveLength(1);
    for (const key of ["name", "summary", "manualSummary", ...SECTIONS] as const) {
      expect(f[key].trim().length, key).toBeGreaterThan(0);
    }
  });

  it("GitHub 모드: 모든 템플릿 변수가 치환된다", () => {
    const vars = metricVars("octo", computeMetrics(SAMPLES[0].days, SAMPLE_AS_OF));
    for (const f of Object.values(FORTUNES)) {
      for (const key of ["summary", ...SECTIONS] as const) {
        expect(renderTemplate(f[key], vars), `${f.id}.${key}`).not.toMatch(leftover);
      }
    }
  });

  it("생년월일 모드: 모든 템플릿 변수가 치환된다", () => {
    const vars = manualVars({ birthdate: "1995-03-14", lang: "Kotlin", tool: "Claude" });
    for (const f of Object.values(FORTUNES)) {
      for (const key of ["manualSummary", ...SECTIONS] as const) {
        expect(renderTemplate(f[key], vars), `${f.id}.${key}`).not.toMatch(leftover);
      }
    }
  });

  it("실제 수치가 문장에 들어간다", () => {
    const m = computeMetrics(SAMPLES[0].days, SAMPLE_AS_OF);
    const text = renderTemplate(FORTUNES["grass-monk"].summary, metricVars("octo", m));
    expect(text).toContain(`최장 ${m.longestStreak}일`);
  });
});

describe("생년월일 모드 해시", () => {
  it("같은 입력 → 같은 괘", () => {
    const input = { birthdate: "1990-01-01", lang: "Go", tool: "Cursor" };
    expect(manualFortuneId(input)).toBe(manualFortuneId({ ...input }));
  });

  it("입력 조합으로 12종 모두 나올 수 있다", () => {
    const seen = new Set<string>();
    for (const lang of LANGUAGES)
      for (const tool of AI_TOOLS)
        for (const y of [1985, 1992, 1999])
          seen.add(manualFortuneId({ birthdate: `${y}-05-05`, lang, tool }));
    expect(seen.size).toBe(FORTUNE_IDS.length);
  });

  it("생년월일 검증", () => {
    expect(isValidBirthdate("1995-02-28")).toBe(true);
    expect(isValidBirthdate("1995-02-30")).toBe(false);
    expect(isValidBirthdate("1820-01-01")).toBe(false);
    expect(isValidBirthdate("abc")).toBe(false);
  });
});
