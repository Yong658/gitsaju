import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { type NextRequest } from "next/server";
import { FORTUNES, type FortuneId } from "@/data/fortunes";
import { getSample, SAMPLE_AS_OF } from "@/data/samples";
import { classify } from "@/lib/classifier";
import { FetchError, getFortuneData } from "@/lib/github";
import { computeMetrics } from "@/lib/metrics";
import { isValidUsername, normalizeUsername } from "@/lib/username";

/**
 * GET /api/og            → 사이트 기본 OG 이미지
 * GET /api/og?u={user}   → 괘 이름이 들어간 동적 OG 이미지 (실패 시 기본 이미지)
 * GET /api/og?s={sample} → 샘플 인물 OG 이미지
 *
 * 폰트는 scripts/build-og-font.mjs 로 만든 한글 서브셋(src/assets/og-font.ttf)만 쓴다.
 * 아래 og-text 표시 문구를 바꾸면 폰트를 다시 만들어야 글자가 깨지지 않는다.
 */
const TITLE = /* og-text */ "2027 개발자 토정비결";
const TAGLINE_1 = /* og-text */ "잔디로 보는";
const TAGLINE_2 = /* og-text */ "2027년 개발 운세";
const SUB = /* og-text */ "GitHub 아이디만 넣으면 10초 만에 부적 완성";
const FOOTER = /* og-text */ "DevFest Incheon 2026 AI 쇼케이스";
const YEAR_MARK = /* og-text */ "丁未年";
const CTA = /* og-text */ "나의 괘 보러 가기";

const INK = "#1f1b16";
const PAPER = "#f3ead3";
const SEAL = "#c2362b";

let fontPromise: Promise<Buffer> | null = null;
function loadFont() {
  fontPromise ??= readFile(join(process.cwd(), "src/assets/og-font.ttf"));
  return fontPromise;
}

async function resolveFortune(req: NextRequest): Promise<{ id: FortuneId; who: string } | null> {
  const params = req.nextUrl.searchParams;
  const sample = getSample(params.get("s") ?? "");
  if (sample) return { id: classify(computeMetrics(sample.days, SAMPLE_AS_OF)), who: sample.name };
  const u = normalizeUsername(params.get("u"));
  if (!isValidUsername(u)) return null;
  try {
    const data = await getFortuneData(u);
    return { id: classify(data.metrics), who: `@${data.username}` };
  } catch (e) {
    // 공개 기여 0건은 화면과 똑같이 숨은 고수 괘
    if (e instanceof FetchError && e.code === "NO_CONTRIBUTIONS") return { id: "hidden-master", who: `@${u}` };
    return null;
  }
}

export async function GET(req: NextRequest) {
  const [font, result] = await Promise.all([loadFont(), resolveFortune(req)]);
  const f = result ? FORTUNES[result.id] : null;

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: PAPER,
          color: INK,
          fontFamily: "OgSerif",
          padding: 36,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            border: `6px solid ${SEAL}`,
            padding: 10,
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              border: `2px solid ${SEAL}`,
              padding: "40px 56px",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
              <div style={{ fontSize: 34, color: SEAL, display: "flex" }}>{TITLE}</div>
              {f ? (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ fontSize: 40, marginTop: 28, display: "flex" }}>{result!.who}</div>
                  <div style={{ fontSize: 96, marginTop: 8, lineHeight: 1.1, display: "flex" }}>{f.name}</div>
                  <div style={{ fontSize: 40, marginTop: 20, color: "#5a4a3a", display: "flex" }}>
                    {`${f.subtitle} · ${f.hanja}`}
                  </div>
                  <div style={{ fontSize: 30, marginTop: 36, color: SEAL, display: "flex" }}>{CTA}</div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ fontSize: 92, marginTop: 24, lineHeight: 1.15, display: "flex" }}>{TAGLINE_1}</div>
                  <div style={{ fontSize: 92, lineHeight: 1.15, display: "flex" }}>{TAGLINE_2}</div>
                  <div style={{ fontSize: 36, marginTop: 28, color: "#5a4a3a", display: "flex" }}>{SUB}</div>
                </div>
              )}
              <div style={{ fontSize: 26, marginTop: 40, color: "#7a6a58", display: "flex" }}>{FOOTER}</div>
            </div>
            <div
              style={{
                width: 250,
                height: 250,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: SEAL,
                color: PAPER,
                borderRadius: 18,
                transform: "rotate(-6deg)",
              }}
            >
              <div style={{ fontSize: 150, lineHeight: 1, display: "flex" }}>{f ? f.seal : "符"}</div>
              <div style={{ fontSize: 34, marginTop: 10, display: "flex" }}>{YEAR_MARK}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "OgSerif", data: font, weight: 900, style: "normal" }],
    },
  );

  image.headers.set(
    "Cache-Control",
    result || !req.nextUrl.searchParams.has("u")
      ? "public, s-maxage=86400, stale-while-revalidate=604800"
      : "public, s-maxage=300",
  );
  return image;
}
