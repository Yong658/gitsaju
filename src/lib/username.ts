/**
 * GitHub 아이디 규칙: 영숫자와 하이픈, 최대 39자, 하이픈으로 시작/끝 불가, 연속 하이픈 불가.
 * 이 검사를 통과한 값만 외부 요청에 사용한다.
 */
const USERNAME_RE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;

export function normalizeUsername(input: string | null | undefined): string {
  return (input ?? "").trim().replace(/^@/, "");
}

export function isValidUsername(name: string): boolean {
  return USERNAME_RE.test(name);
}
