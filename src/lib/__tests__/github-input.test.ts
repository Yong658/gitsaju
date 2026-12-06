import { describe, expect, it } from "vitest";
import { parseContributionsHtml } from "@/lib/parse-html";
import { isValidUsername, normalizeUsername } from "@/lib/username";

describe("username 검증", () => {
  it.each(["octocat", "a", "a-b", "A1-b2-c3", "x".repeat(39)])("허용: %s", (u) =>
    expect(isValidUsername(u)).toBe(true),
  );
  it.each(["", "-abc", "abc-", "a--b", "a_b", "a.b", "x".repeat(40), "../etc", "a b", "한글", "a/b"])(
    "거부: %s",
    (u) => expect(isValidUsername(u)).toBe(false),
  );
  it("앞의 @와 공백은 정리한다", () => {
    expect(normalizeUsername("  @octocat ")).toBe("octocat");
  });
});

// 2026-12 github.com/users/{name}/contributions 실제 응답 마크업을 축약한 픽스처
const FIXTURE = `
<table class="ContributionCalendar-grid"><tbody><tr>
<td tabindex="0" data-ix="1" aria-selected="false" aria-describedby="contribution-graph-legend-level-1" style="width: 10px" data-date="2026-01-04" id="contribution-day-component-0-1" data-level="1" role="gridcell" data-view-component="true" class="ContributionCalendar-day"></td>
<tool-tip style="pointer-events: none;" id="tooltip-a" for="contribution-day-component-0-1" popover="manual" data-direction="n" data-type="label" data-view-component="true" class="sr-only position-absolute">7 contributions on January 4th.</tool-tip>
<td tabindex="0" data-ix="2" data-date="2026-03-02" id="contribution-day-component-1-9" data-level="1" role="gridcell" data-view-component="true" class="ContributionCalendar-day"></td>
<tool-tip id="tooltip-b" for="contribution-day-component-1-9" popover="manual" class="sr-only position-absolute">1 contribution on March 2nd.</tool-tip>
<td data-date="2026-05-05" id="contribution-day-component-2-18" data-level="4" class="ContributionCalendar-day"></td>
<tool-tip id="tooltip-c" for="contribution-day-component-2-18" class="sr-only">1,234 contributions on May 5th.</tool-tip>
<td data-date="2026-12-06" id="contribution-day-component-0-49" data-level="0" class="ContributionCalendar-day"></td>
<tool-tip id="tooltip-d" for="contribution-day-component-0-49" class="sr-only">No contributions on December 6th.</tool-tip>
<td class="ContributionCalendar-label"></td>
</tr></tbody></table>`;

describe("parseContributionsHtml", () => {
  it("tool-tip 텍스트에서 실제 기여 수를 읽는다 (data-level 아님)", () => {
    expect(parseContributionsHtml(FIXTURE)).toEqual([
      { date: "2026-01-04", count: 7 },
      { date: "2026-03-02", count: 1 },
      { date: "2026-05-05", count: 1234 },
      { date: "2026-12-06", count: 0 },
    ]);
  });
  it("마크업이 바뀌어 아무것도 못 읽으면 빈 배열", () => {
    expect(parseContributionsHtml("<html><body>new layout</body></html>")).toEqual([]);
  });
});
