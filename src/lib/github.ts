import "server-only";
import { todayKst, YEAR_END, YEAR_START } from "./dates";
import { computeMetrics } from "./metrics";
import { parseContributionsHtml } from "./parse-html";
import type { DayCount, ErrorCode, FortuneApiError, FortuneApiSuccess } from "./types";

const GRAPHQL_TIMEOUT_MS = 4000;
const HTML_TIMEOUT_MS = 5000;
const USER_AGENT = "gitsaju-devfest";

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  INVALID_USERNAME:
    "GitHub 아이디 형식이 아니에요. 영문·숫자·하이픈(-)만, 39자까지 쓸 수 있어요.",
  USER_NOT_FOUND:
    "그런 GitHub 아이디는 찾을 수 없어요. 오타가 없는지 확인해 주세요. (조직 계정은 볼 수 없어요)",
  NO_CONTRIBUTIONS:
    "2026년 공개 잔디가 아직 0칸이에요. 비공개 저장소에 심으셨다면, 숨은 고수 괘를 받아 가세요.",
  GITHUB_RATE_LIMITED:
    "GitHub가 잠시 숨을 고르는 중이에요(요청 한도 초과). 생년월일 모드나 샘플로 먼저 보세요.",
  GITHUB_UNAVAILABLE:
    "GitHub 응답이 늦거나 끊겼어요. 생년월일 모드나 샘플로 먼저 보세요.",
};

export class FetchError extends Error {
  constructor(public code: ErrorCode) {
    super(code);
  }
}

export function errorBody(code: ErrorCode): FortuneApiError {
  return { ok: false, code, message: ERROR_MESSAGES[code] };
}

type Fetched = { login: string; days: DayCount[]; source: "graphql" | "html" };

const QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

type GraphQLResponse = {
  data?: {
    user: {
      login: string;
      contributionsCollection: {
        contributionCalendar: {
          weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
        };
      };
    } | null;
  };
  errors?: { type?: string; message?: string }[];
};

/** 1순위: GraphQL. 유저가 없으면 USER_NOT_FOUND, 그 외 실패는 null(→ HTML 폴백). */
async function fetchViaGraphQL(login: string, token: string): Promise<Fetched | null> {
  const asOf = todayKst();
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
      },
      body: JSON.stringify({
        query: QUERY,
        variables: {
          login,
          from: `${YEAR_START}T00:00:00+09:00`,
          to: `${asOf}T23:59:59+09:00`,
        },
      }),
      signal: AbortSignal.timeout(GRAPHQL_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as GraphQLResponse;
    const user = json.data?.user;
    if (!user) {
      if (json.errors?.some((e) => e.type === "NOT_FOUND")) {
        throw new FetchError("USER_NOT_FOUND");
      }
      return null;
    }
    const days = user.contributionsCollection.contributionCalendar.weeks.flatMap((w) =>
      w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
    );
    return { login: user.login, days, source: "graphql" };
  } catch (e) {
    if (e instanceof FetchError) throw e;
    return null;
  }
}

/** 2순위: 공개 잔디 HTML */
async function fetchViaHtml(login: string): Promise<Fetched> {
  const url = `https://github.com/users/${encodeURIComponent(login)}/contributions?from=${YEAR_START}&to=${YEAR_END}`;
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
      signal: AbortSignal.timeout(HTML_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    throw new FetchError("GITHUB_UNAVAILABLE");
  }
  if (res.status === 404) throw new FetchError("USER_NOT_FOUND");
  if (res.status === 429 || res.status === 403) throw new FetchError("GITHUB_RATE_LIMITED");
  if (!res.ok) throw new FetchError("GITHUB_UNAVAILABLE");
  const html = await res.text();
  const days = parseContributionsHtml(html);
  if (days.length === 0) throw new FetchError("GITHUB_UNAVAILABLE"); // 마크업이 바뀐 경우
  return { login, days, source: "html" };
}

export async function getFortuneData(login: string): Promise<FortuneApiSuccess> {
  const token = process.env.GITHUB_TOKEN;
  const fetched = (token ? await fetchViaGraphQL(login, token) : null) ?? (await fetchViaHtml(login));
  const metrics = computeMetrics(fetched.days, todayKst());
  if (metrics.total === 0) throw new FetchError("NO_CONTRIBUTIONS");
  return { ok: true, username: fetched.login, source: fetched.source, metrics };
}
