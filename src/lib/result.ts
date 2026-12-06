import type { FortuneId } from "@/data/fortunes";
import { getSample, SAMPLE_AS_OF } from "@/data/samples";
import { classify } from "./classifier";
import { todayKst } from "./dates";
import { manualFortuneId, manualVars, zodiacOf, type ManualInput } from "./manual";
import { computeMetrics } from "./metrics";
import { metricVars, type TemplateVars } from "./render";
import type { Metrics } from "./types";

export type FortuneResult = {
  fortuneId: FortuneId;
  mode: "github" | "sample" | "manual" | "hidden";
  /** 카드에 표시할 주인공 */
  who: string;
  metrics?: Metrics;
  /** 생년월일 모드에서 지표 대신 보여줄 칩 */
  chips?: { label: string; value: string }[];
  vars: TemplateVars;
  /** 결과 링크용 쿼리 (없으면 링크 공유 불가) */
  shareQuery?: string;
  note?: string;
};

export function fromGithub(username: string, metrics: Metrics): FortuneResult {
  return {
    fortuneId: classify(metrics),
    mode: "github",
    who: `@${username}`,
    metrics,
    vars: metricVars(username, metrics),
    shareQuery: `u=${encodeURIComponent(username)}`,
  };
}

/** 공개 기여 0건: 에러로 끝내지 않고 숨은 고수 괘로 따뜻하게 이어 준다 */
export function fromHidden(username: string): FortuneResult {
  const metrics = computeMetrics([], todayKst());
  return {
    fortuneId: "hidden-master",
    mode: "hidden",
    who: `@${username}`,
    metrics,
    vars: metricVars(username, metrics),
    shareQuery: `u=${encodeURIComponent(username)}`,
    note: "2026년 공개 잔디가 0칸이라 숨은 고수 괘가 나왔어요.",
  };
}

export function fromSample(id: string): FortuneResult | null {
  const s = getSample(id);
  if (!s) return null;
  const metrics = computeMetrics(s.days, SAMPLE_AS_OF);
  return {
    fortuneId: classify(metrics),
    mode: "sample",
    who: s.name,
    metrics,
    vars: metricVars(s.name, metrics),
    shareQuery: `s=${s.id}`,
    note: "가상 인물 샘플이에요. 실존 계정이 아닙니다.",
  };
}

export function fromManual(input: ManualInput): FortuneResult {
  const vars = manualVars(input);
  return {
    fortuneId: manualFortuneId(input),
    mode: "manual",
    who: "익명의 개발자",
    chips: [
      { label: "띠", value: `${zodiacOf(input.birthdate)}띠` },
      { label: "주력 언어", value: input.lang },
      { label: "AI 동료", value: String(vars.tool) },
    ],
    vars,
  };
}
