import { forwardRef } from "react";
import { FORTUNES } from "@/data/fortunes";
import { WEEKDAY_KO } from "@/lib/dates";
import { renderTemplate } from "@/lib/render";
import type { FortuneResult } from "@/lib/result";

function Stat({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="flex flex-col items-center border-r border-ink/15 px-1 last:border-r-0">
      <span className="font-mono text-[11px] text-ink-faint">{label}</span>
      <span className="mt-0.5 text-xl font-black leading-tight">
        {value}
        {unit && <span className="ml-0.5 text-xs font-bold">{unit}</span>}
      </span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-dashed border-ink/25 pt-3">
      <h3 className="mb-1 flex items-center gap-1.5 text-[13px] font-black text-seal">
        <span aria-hidden className="inline-block h-1.5 w-1.5 rotate-45 bg-seal" />
        {title}
      </h3>
      <p className="text-[14px] leading-relaxed text-ink">{children}</p>
    </section>
  );
}

/** 저장 대상이 되는 부적 카드. html-to-image로 캡처하므로 외부 이미지를 쓰지 않는다. */
export const ResultCard = forwardRef<HTMLDivElement, { result: FortuneResult }>(function ResultCard(
  { result },
  ref,
) {
  const f = FORTUNES[result.fortuneId];
  const r = (t: string) => renderTemplate(t, result.vars);
  const m = result.metrics;
  const summary = result.mode === "manual" ? f.manualSummary : f.summary;

  return (
    <div ref={ref} className="bg-paper p-2.5 text-ink" style={{ backgroundColor: "#f3ead3" }}>
      <div className="border-[3px] border-seal p-1">
        <div className="relative border border-seal px-3.5 pb-4 pt-4">
          {/* 머리 */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[11px] tracking-wider text-seal">2027 丁未年 토정비결</p>
              <p className="mt-2 truncate font-mono text-sm text-ink-soft">{result.who}</p>
              <h2 className="mt-0.5 text-[26px] font-black leading-tight tracking-tight">{f.name}</h2>
              <p className="mt-1 text-sm font-bold text-ink-soft">
                {f.subtitle} <span className="text-ink-faint">· {f.hanja}</span>
              </p>
            </div>
            <div
              className="seal animate-stamp mt-1 flex h-[68px] w-[68px] shrink-0 flex-col items-center justify-center rounded-md"
              aria-label={`${f.seal} 도장`}
            >
              <span className="text-[36px] font-black leading-none">{f.seal}</span>
              <span className="mt-0.5 text-[10px] font-bold tracking-widest">丁未</span>
            </div>
          </div>

          <p className="mt-4 rounded-sm bg-paper-deep/70 px-3 py-2.5 text-[14px] font-bold leading-relaxed">
            “{r(summary)}”
          </p>

          {/* 잔디 요약 3지표 / 생년월일 칩 */}
          {m ? (
            <div className="mt-3">
              <div className="grid grid-cols-3 rounded-sm border border-ink/20 bg-paper py-2">
                <Stat label="올해 기여" value={m.total.toLocaleString("ko-KR")} />
                <Stat label="최장 스트릭" value={m.longestStreak} unit="일" />
                <Stat label="주말 비율" value={Math.round(m.weekendRatio * 100)} unit="%" />
              </div>
              {m.total > 0 && (
                <p className="mt-1.5 text-center font-mono text-[11px] text-ink-faint">
                  최다 요일 {WEEKDAY_KO[m.topWeekday]}요일 · 최근 3개월 추세{" "}
                  {m.trendPct > 0 ? `+${m.trendPct}` : m.trendPct}%
                </p>
              )}
            </div>
          ) : result.chips ? (
            <div className="mt-3 grid grid-cols-3 rounded-sm border border-ink/20 bg-paper py-2">
              {result.chips.map((c) => (
                <div key={c.label} className="flex flex-col items-center border-r border-ink/15 px-1 last:border-r-0">
                  <span className="font-mono text-[11px] text-ink-faint">{c.label}</span>
                  <span className="mt-0.5 text-center text-[13px] font-black leading-tight">{c.value}</span>
                </div>
              ))}
            </div>
          ) : null}

          {/* 운세 4섹션 */}
          <div className="mt-4 space-y-3">
            <Section title="2027 총운">{r(f.total)}</Section>
            <Section title="배포·PR운">{r(f.deploy)}</Section>
            <Section title="협업·이직운">{r(f.collab)}</Section>
            <section className="grid grid-cols-2 gap-2 border-t border-dashed border-ink/25 pt-3">
              <div>
                <h3 className="text-[13px] font-black text-grass">행운의 기술 스택</h3>
                <p className="mt-1 font-mono text-[12px] leading-snug">{r(f.luckyStack)}</p>
              </div>
              <div>
                <h3 className="text-[13px] font-black text-seal">금기</h3>
                <p className="mt-1 font-mono text-[12px] leading-snug">{r(f.taboo)}</p>
              </div>
            </section>
          </div>

          <p className="mt-4 text-center font-mono text-[10px] tracking-wider text-ink-faint">
            DevFest Incheon 2026 · 재미로 보는 운세입니다
          </p>
        </div>
      </div>
    </div>
  );
});
