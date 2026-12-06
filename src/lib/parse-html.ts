import type { DayCount } from "./types";

/**
 * github.com/users/{name}/contributions HTML 파서.
 *
 * 2026-12 실제 응답 기준 마크업:
 *   <td ... data-date="2026-01-04" id="contribution-day-component-0-1" data-level="1" ... class="ContributionCalendar-day">
 *   <tool-tip ... for="contribution-day-component-0-1" ...>7 contributions on January 4th.</tool-tip>
 *   (0건은 "No contributions on ...", 1건은 "1 contribution on ...")
 *
 * 일별 기여 수는 td가 아니라 td의 id를 가리키는 tool-tip 텍스트에 있다.
 * data-level은 0~4 단계라 실제 수치가 아니므로 쓰지 않는다.
 */
export function parseContributionsHtml(html: string): DayCount[] {
  const idToDate = new Map<string, string>();
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = m[0];
    if (!tag.includes("ContributionCalendar-day")) continue;
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    if (date && id) idToDate.set(id, date);
  }

  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
    const id = /\bfor="([^"]+)"/.exec(m[1])?.[1];
    const date = id ? idToDate.get(id) : undefined;
    if (!date) continue;
    const text = m[2].trim();
    const num = /^([\d,]+)\s+contributions?\b/i.exec(text);
    if (num) counts.set(date, Number(num[1].replace(/,/g, "")));
    else if (/^No contributions\b/i.test(text)) counts.set(date, 0);
  }

  // tool-tip이 없는 날짜는 0건으로 본다 (td는 있으나 툴팁 누락)
  const days: DayCount[] = [];
  for (const date of idToDate.values()) {
    days.push({ date, count: counts.get(date) ?? 0 });
  }
  // 툴팁을 하나도 못 읽었다면 마크업이 바뀐 것 → 빈 배열로 실패 처리
  if (counts.size === 0) return [];
  return days.sort((a, b) => (a.date < b.date ? -1 : 1));
}
