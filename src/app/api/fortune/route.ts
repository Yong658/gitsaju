import { type NextRequest } from "next/server";
import { errorBody, FetchError, getFortuneData } from "@/lib/github";
import { isValidUsername, normalizeUsername } from "@/lib/username";
import type { ErrorCode, FortuneApiResponse } from "@/lib/types";

/**
 * GET /api/fortune?u={username}
 *
 * Vercel 서버리스는 인스턴스 간 메모리를 공유하지 않으므로 CDN 캐시(s-maxage)에 맡긴다.
 * 성공·없는 유저·0건은 1시간 캐시, GitHub 장애/한도 초과는 캐시하지 않는다.
 */
const CACHE_OK = "public, s-maxage=3600, stale-while-revalidate=86400";
const CACHE_NONE = "no-store";

const STATUS: Record<ErrorCode, number> = {
  INVALID_USERNAME: 400,
  USER_NOT_FOUND: 404,
  NO_CONTRIBUTIONS: 422,
  GITHUB_RATE_LIMITED: 503,
  GITHUB_UNAVAILABLE: 503,
};

function json(body: FortuneApiResponse, status: number, cache: string) {
  return Response.json(body, { status, headers: { "Cache-Control": cache } });
}

export async function GET(request: NextRequest) {
  const username = normalizeUsername(request.nextUrl.searchParams.get("u"));
  if (!isValidUsername(username)) {
    return json(errorBody("INVALID_USERNAME"), 400, CACHE_OK);
  }

  try {
    const data = await getFortuneData(username);
    return json(data, 200, CACHE_OK);
  } catch (e) {
    const code: ErrorCode = e instanceof FetchError ? e.code : "GITHUB_UNAVAILABLE";
    if (!(e instanceof FetchError)) console.error("[fortune] unexpected", e);
    const transient = code === "GITHUB_RATE_LIMITED" || code === "GITHUB_UNAVAILABLE";
    return json(errorBody(code), STATUS[code], transient ? CACHE_NONE : CACHE_OK);
  }
}
