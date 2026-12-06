# 2027 개발자 토정비결 (GitSaju)

DevFest Incheon 2026 AI 쇼케이스 출품작. GitHub 아이디를 넣으면 **2026년 잔디(contributions)** 로 12종 괘 중 하나를 뽑아 2027년 개발 운세 부적을 만들어 준다.

- 로그인·DB·분석 도구 없음. 공개 데이터만 읽고 아무것도 저장하지 않는다.
- 유료 LLM API를 쓰지 않는다. 운세는 규칙 기반 분류 + 미리 쓴 문구 템플릿(운영 비용 0원).
- GitHub가 실패해도 샘플(가상 인물)과 생년월일 모드로 체험이 이어진다.

## 실행

Node.js 20.9 이상이 필요하다 (Node 22/24 LTS 권장).

```powershell
npm install
npm run dev        # http://localhost:3000
```

| 명령 | 내용 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm test` | 단위 테스트 (Vitest: 분류기 12괘 도달, 지표 계산, 템플릿, HTML 파서, 아이디 검증) |
| `npm run typecheck` | 타입 체크 |
| `npm run lint` | ESLint |
| `npm run build` / `npm start` | 프로덕션 빌드 / 실행 |
| `node scripts/build-og-font.mjs` | OG 이미지용 한글 서브셋 폰트 재생성 (괘 이름·OG 문구를 바꿨을 때) |

## 환경변수

`.env.example`을 `.env.local`로 복사해서 쓴다. **토큰은 절대 커밋하지 않는다** (`.gitignore`가 `.env*`를 막고 `.env.example`만 허용).

| 변수 | 필수 | 설명 |
| --- | --- | --- |
| `GITHUB_TOKEN` | 선택 | GitHub GraphQL API 호출용. 권한(scope)이 없는 토큰이면 된다. 없거나 GraphQL이 실패하면 공개 잔디 HTML 파싱으로 자동 전환된다. |
| `NEXT_PUBLIC_SITE_URL` | 선택 | OG 이미지 절대 URL의 기준 도메인. Vercel에서는 `VERCEL_PROJECT_PRODUCTION_URL`을 자동으로 쓰므로 커스텀 도메인을 붙일 때만 지정한다. |

토큰 만들기: GitHub → Settings → Developer settings → Personal access tokens.
- Fine-grained token: Repository access를 **Public repositories (read-only)** 로, 권한은 추가하지 않는다.
- 또는 classic token에서 scope를 하나도 체크하지 않고 생성한다.

GraphQL 한도는 토큰당 시간당 5,000포인트다. 응답은 CDN에 1시간 캐시되므로 같은 아이디를 반복 조회해도 GitHub를 다시 부르지 않는다.

## Vercel 배포 (무료 플랜)

1. 이 디렉터리를 GitHub 저장소로 푸시한다 (`git init` → 커밋 → push). `.env.local`이 커밋되지 않았는지 확인한다.
2. [vercel.com/new](https://vercel.com/new)에서 저장소를 Import한다. Framework Preset은 Next.js로 자동 인식되며 빌드 설정은 기본값 그대로 둔다.
3. Project → Settings → Environment Variables에 `GITHUB_TOKEN`을 Production(필요하면 Preview도)으로 추가한다.
4. Deploy. 배포 후 다음을 확인한다.
   - `https://<도메인>/api/fortune?u=<아이디>` 가 `"source":"graphql"` 로 응답하는지 (토큰 적용 여부)
   - `https://<도메인>/api/og` 와 `/api/og?u=<아이디>` 이미지
   - 쇼케이스 링크 미리보기: 카카오톡은 [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing), 그 외는 opengraph.xyz 같은 OG 미리보기 도구로 확인하고 캐시를 초기화한다.
5. 환경변수를 바꾼 뒤에는 Redeploy해야 반영된다.

## 구조

```
src/
  app/
    page.tsx                 # 입력/로딩/결과 단일 페이지. ?u= ?s= 에 맞춘 동적 메타데이터
    layout.tsx               # next/font 셀프 호스팅(Noto Serif KR, Nanum Gothic Coding), 사이트 OG
    api/fortune/route.ts     # 잔디 데이터 API (GraphQL → HTML 폴백, CDN 캐시 헤더, 오류 코드)
    api/og/route.tsx         # next/og 동적 OG 이미지 (괘 이름 포함)
  lib/
    github.ts                # GitHub GraphQL / HTML 조회
    parse-html.ts            # 잔디 HTML 파서
    metrics.ts, dates.ts     # 지표 계산 (KST 기준)
    classifier.ts            # 우선순위 규칙으로 12괘 결정
    manual.ts                # 생년월일 모드 (클라이언트 전용 FNV-1a 해시)
    render.ts                # {streak} 등 템플릿 변수 치환
    capture.ts               # html-to-image PNG 생성 (사용한 글자의 폰트 조각만 임베드)
  data/
    fortunes.ts              # 12괘 운세 문구
    samples.ts               # 가상 인물 샘플 3명 (고정 시드로 생성)
  assets/og-font.ttf         # OG 이미지용 한글 서브셋 폰트 (약 97KB)
```

## API

`GET /api/fortune?u={username}`

| 상황 | HTTP | `code` | 캐시 |
| --- | --- | --- | --- |
| 성공 | 200 | — (`ok: true`, `metrics`, `source: graphql/html`) | `s-maxage=3600, stale-while-revalidate` |
| 아이디 형식 오류 | 400 | `INVALID_USERNAME` | 1시간 |
| 없는 유저 / 조직 계정 | 404 | `USER_NOT_FOUND` | 1시간 |
| 올해 공개 기여 0건 | 422 | `NO_CONTRIBUTIONS` | 1시간 |
| GitHub 한도 초과 | 503 | `GITHUB_RATE_LIMITED` | 캐시 안 함 |
| GitHub 장애·타임아웃·마크업 변경 | 503 | `GITHUB_UNAVAILABLE` | 캐시 안 함 |

모든 오류 응답에는 한국어 안내 문구(`message`)가 들어 있다. 화면에서는 `NO_CONTRIBUTIONS`를 에러로 보여 주지 않고 "숨은 고수 괘"로 이어 준다. 나머지 오류 화면에는 "생년월일 모드로 보기" 버튼이 있다.

### 지표 (KST 기준, 2026-01-01 ~ 오늘)

- 총 기여 수 (커밋이 아니라 contributions)
- 최장 연속 스트릭
- 주말(토·일) 활동 비율
- 가장 활발한 요일
- 최근 3개월(91일) 대비 그 이전 3개월 추세
- 분류 보조 지표: 활동일 수, 최근 30일 비중, 하루 최대 기여 비중, 금요일 비중

### HTML 폴백 파서 메모

`github.com/users/{name}/contributions` 응답(2026-12 확인)에서 일별 기여 수는 `<td class="ContributionCalendar-day" data-date id>`가 아니라, 그 `id`를 `for`로 가리키는 `<tool-tip>` 텍스트("7 contributions on …" / "1 contribution on …" / "No contributions on …")에 있다. `data-level`은 0~4 단계라 쓰지 않는다. 응답에는 12월 31일까지 미래 칸도 들어 있어 오늘(KST) 이후 날짜는 버린다. 마크업이 바뀌어 아무것도 못 읽으면 `GITHUB_UNAVAILABLE`로 처리한다.

## 괘 분류 규칙 (우선순위 순)

| # | 괘 | 조건 |
| --- | --- | --- |
| 1 | 숨은 고수 괘 | 기여 20 미만 또는 활동일 8일 미만 |
| 2 | 잔디밭의 수도승 | 최장 스트릭 45일 이상 또는 활동일 비율 75% 이상 |
| 3 | 불굴의 야근룡 | 기여 1,200 이상 |
| 4 | 연말 벼락치기 | 최근 30일 비중 30% 이상 |
| 5 | 하루 폭주 화산 | 하루 최대 기여 비중 12% 이상 |
| 6 | 떡상 불사조 | 3개월 추세 +100% 이상 (최근 3개월 30건 이상) |
| 7 | 동면하는 곰 | 3개월 추세 −60% 이하 (이전 3개월 30건 이상) |
| 8 | 금요일 폭풍머지 | 최다 요일 금요일 + 금요일 비중 22% 이상 |
| 9 | 주말 출근 도사 | 주말 비율 40% 이상 |
| 10 | 주말 잠수함 | 주말 비율 5% 이하 |
| 11 | 월요병 퇴마사 | 최다 요일 월요일 |
| 12 | 만리 거북이 | 그 외 |
