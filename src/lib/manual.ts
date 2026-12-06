/**
 * GitHub 없는 사람용 모드: 생년월일 + 주력 언어 + AI 툴 → 결정론적 해시로 괘 결정.
 * 브라우저에서만 계산하며 입력값은 서버로 보내지 않는다.
 */
import { FORTUNE_IDS, type FortuneId } from "@/data/fortunes";
import type { TemplateVars } from "./render";

export const LANGUAGES = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "Kotlin",
  "Swift",
  "Go",
  "Rust",
  "C/C++",
  "C#",
  "Dart",
  "PHP",
  "Ruby",
  "SQL",
] as const;

export const AI_TOOLS = [
  "Claude",
  "ChatGPT",
  "Gemini",
  "GitHub Copilot",
  "Cursor",
  "Claude Code",
  "Codex",
  "안 씀 (손코딩 장인)",
] as const;

const ZODIAC = ["원숭이", "닭", "개", "돼지", "쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양"];

export type ManualInput = { birthdate: string; lang: string; tool: string };

/** FNV-1a 32bit */
export function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (const ch of text) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function isValidBirthdate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  if (Number.isNaN(t)) return false;
  const year = Number(s.slice(0, 4));
  return year >= 1930 && year <= 2026 && new Date(t).toISOString().slice(0, 10) === s;
}

export function manualFortuneId(input: ManualInput): FortuneId {
  const key = `${input.birthdate}|${input.lang}|${input.tool}`;
  return FORTUNE_IDS[fnv1a(key) % FORTUNE_IDS.length];
}

export function zodiacOf(birthdate: string): string {
  return ZODIAC[Number(birthdate.slice(0, 4)) % 12];
}

export function manualVars(input: ManualInput): TemplateVars {
  const tool = input.tool.startsWith("안 씀") ? "맨손 코딩" : input.tool;
  return {
    name: "익명의 개발자",
    lang: input.lang,
    tool,
    animal: zodiacOf(input.birthdate),
  };
}
