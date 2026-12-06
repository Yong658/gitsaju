"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLES } from "@/data/samples";
import { AI_TOOLS, isValidBirthdate, LANGUAGES } from "@/lib/manual";
import { fromGithub, fromHidden, fromManual, fromSample, type FortuneResult } from "@/lib/result";
import type { ErrorCode, FortuneApiResponse } from "@/lib/types";
import { isValidUsername, normalizeUsername } from "@/lib/username";
import { ResultCard } from "./ResultCard";
import { SaveActions } from "./SaveActions";

const MIN_LOADING_MS = 1200;
const CLIENT_TIMEOUT_MS = 9000;

type View =
  | { kind: "home" }
  | { kind: "loading"; username: string }
  | { kind: "result"; result: FortuneResult }
  | { kind: "error"; code: ErrorCode; message: string; username: string };

type Tab = "github" | "manual";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function setQuery(query: string | undefined) {
  const url = query ? `/?${query}` : "/";
  window.history.replaceState(null, "", url);
}

async function requestFortune(username: string): Promise<FortuneApiResponse> {
  try {
    const res = await fetch(`/api/fortune?u=${encodeURIComponent(username)}`, {
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
    return (await res.json()) as FortuneApiResponse;
  } catch {
    return {
      ok: false,
      code: "GITHUB_UNAVAILABLE",
      message: "GitHub 응답을 받지 못했어요(네트워크 지연). 생년월일 모드나 샘플로 먼저 보세요.",
    };
  }
}

export function GitSajuApp({
  initialUser,
  initialSample,
}: {
  initialUser?: string;
  initialSample?: string;
}) {
  const [view, setView] = useState<View>(() => {
    if (initialSample) {
      const r = fromSample(initialSample);
      if (r) return { kind: "result", result: r };
    }
    if (initialUser) return { kind: "loading", username: initialUser };
    return { kind: "home" };
  });
  const [tab, setTab] = useState<Tab>("github");
  const requestId = useRef(0);

  const show = useCallback((result: FortuneResult) => {
    setView({ kind: "result", result });
    setQuery(result.shareQuery);
    window.scrollTo({ top: 0 });
  }, []);

  /** 응답을 받아 결과/에러 화면으로 전환한다 (로딩 화면은 호출 측에서 띄운다) */
  const load = useCallback(
    async (username: string) => {
      const id = ++requestId.current;
      const [res] = await Promise.all([requestFortune(username), sleep(MIN_LOADING_MS)]);
      if (id !== requestId.current) return; // 그 사이 다른 요청이 시작됨
      if (res.ok) show(fromGithub(res.username, res.metrics));
      else if (res.code === "NO_CONTRIBUTIONS") show(fromHidden(username));
      else setView({ kind: "error", code: res.code, message: res.message, username });
    },
    [show],
  );

  const run = useCallback(
    (username: string) => {
      setView({ kind: "loading", username });
      void load(username);
    },
    [load],
  );

  // ?u= 로 들어오면 (초기 상태가 이미 로딩 화면) 바로 결과를 불러온다
  useEffect(() => {
    // load()는 fetch 이후(비동기)에만 setState 하므로 연쇄 렌더가 생기지 않는다
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initialUser && !initialSample) void load(initialUser);
  }, [initialUser, initialSample, load]);

  const goHome = (nextTab: Tab = tab) => {
    requestId.current++;
    setTab(nextTab);
    setView({ kind: "home" });
    setQuery(undefined);
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-3 pb-10 pt-6">
      {view.kind === "home" && (
        <Home
          tab={tab}
          onTab={setTab}
          onGithub={run}
          onManual={(input) => show(fromManual(input))}
          onSample={(id) => {
            const r = fromSample(id);
            if (r) show(r);
          }}
        />
      )}
      {view.kind === "loading" && <Loading username={view.username} />}
      {view.kind === "error" && (
        <ErrorView
          view={view}
          onRetry={() => run(view.username)}
          onManual={() => goHome("manual")}
          onHome={() => goHome("github")}
        />
      )}
      {view.kind === "result" && <ResultView result={view.result} onAgain={() => goHome("github")} />}
    </main>
  );
}

/* ───────────── 입력 화면 ───────────── */

function Header({ compact = false }: { compact?: boolean }) {
  return (
    <header className={compact ? "mb-4" : "mb-6"}>
      <p className="font-mono text-[11px] tracking-widest text-seal">DEVFEST INCHEON 2026 · AI SHOWCASE</p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <h1 className={`${compact ? "text-2xl" : "text-[32px]"} font-black leading-tight tracking-tight`}>
          2027
          <br />
          개발자 토정비결
        </h1>
        <div className="seal flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-md">
          <span className="text-3xl font-black leading-none">符</span>
          <span className="mt-0.5 text-[9px] font-bold tracking-widest">丁未</span>
        </div>
      </div>
      {!compact && (
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          2026년 GitHub 잔디로 점치는 내년 개발 운세.
          <br />
          아이디만 넣으면 부적이 나옵니다.
        </p>
      )}
    </header>
  );
}

const inputCls =
  "w-full rounded-md border-2 border-ink/80 bg-[#fbf6e9] px-3 py-3 text-base text-ink outline-none focus:border-seal";
const primaryBtn =
  "w-full rounded-md bg-ink px-4 py-3.5 text-base font-black text-paper active:translate-y-px disabled:opacity-40";
const ghostBtn =
  "w-full rounded-md border-2 border-ink/80 px-4 py-3 text-[15px] font-bold text-ink active:translate-y-px";

function Home({
  tab,
  onTab,
  onGithub,
  onManual,
  onSample,
}: {
  tab: Tab;
  onTab: (t: Tab) => void;
  onGithub: (u: string) => void;
  onManual: (i: { birthdate: string; lang: string; tool: string }) => void;
  onSample: (id: string) => void;
}) {
  return (
    <>
      <Header />
      <div role="tablist" className="mb-4 grid grid-cols-2 rounded-md border-2 border-ink/80 p-1">
        {(
          [
            ["github", "GitHub 아이디"],
            ["manual", "GitHub 없음"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => onTab(key)}
            className={`rounded px-2 py-2.5 text-[15px] font-bold ${
              tab === key ? "bg-ink text-paper" : "text-ink-soft"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "github" ? <GithubForm onSubmit={onGithub} /> : <ManualForm onSubmit={onManual} />}

      <section className="mt-8">
        <h2 className="mb-2 text-sm font-black text-ink-soft">샘플로 먼저 보기 (가상 인물)</h2>
        <div className="grid gap-2">
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              onClick={() => onSample(s.id)}
              className="flex items-center gap-3 rounded-md border border-ink/30 bg-[#fbf6e9]/70 px-3 py-2.5 text-left active:translate-y-px"
            >
              <span className="text-2xl" aria-hidden>
                {s.emoji}
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-bold">{s.name}</span>
                <span className="block truncate font-mono text-[11px] text-ink-faint">{s.tagline}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <footer className="mt-auto pt-10 text-center font-mono text-[11px] leading-relaxed text-ink-faint">
        공개 잔디만 읽고, 아무것도 저장하지 않습니다.
        <br />
        로그인·DB·분석 도구 없음 · 재미로 보는 운세
      </footer>
    </>
  );
}

function GithubForm({ onSubmit }: { onSubmit: (u: string) => void }) {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const name = normalizeUsername(value);
  const valid = isValidUsername(name);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (valid) onSubmit(name);
      }}
      className="grid gap-3"
    >
      <label className="grid gap-1.5">
        <span className="text-sm font-bold">GitHub 아이디</span>
        <div className="flex items-center rounded-md border-2 border-ink/80 bg-[#fbf6e9] focus-within:border-seal">
          <span className="pl-3 font-mono text-sm text-ink-faint">github.com/</span>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="octocat"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            maxLength={40}
            className="min-w-0 flex-1 bg-transparent py-3 pr-3 font-mono text-base outline-none"
          />
        </div>
      </label>
      {touched && !valid && (
        <p className="text-sm text-seal">영문·숫자·하이픈(-)만, 39자까지 입력해 주세요.</p>
      )}
      <button type="submit" className={primaryBtn} disabled={!name}>
        괘 뽑기
      </button>
    </form>
  );
}

function ManualForm({ onSubmit }: { onSubmit: (i: { birthdate: string; lang: string; tool: string }) => void }) {
  const [birthdate, setBirthdate] = useState("");
  const [lang, setLang] = useState<string>(LANGUAGES[0]);
  const [tool, setTool] = useState<string>(AI_TOOLS[0]);
  const [touched, setTouched] = useState(false);
  const valid = isValidBirthdate(birthdate);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (valid) onSubmit({ birthdate, lang, tool });
      }}
      className="grid gap-3"
    >
      <p className="rounded-md bg-paper-deep/60 px-3 py-2 text-[13px] leading-relaxed text-ink-soft">
        입력값은 이 기기 안에서만 계산하고 서버로 보내지 않아요.
      </p>
      <label className="grid gap-1.5">
        <span className="text-sm font-bold">생년월일</span>
        <input
          type="date"
          value={birthdate}
          min="1930-01-01"
          max="2026-12-31"
          onChange={(e) => setBirthdate(e.target.value)}
          className={inputCls}
        />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-bold">주력 언어</span>
        <select value={lang} onChange={(e) => setLang(e.target.value)} className={inputCls}>
          {LANGUAGES.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-bold">올해 가장 많이 쓴 AI 툴</span>
        <select value={tool} onChange={(e) => setTool(e.target.value)} className={inputCls}>
          {AI_TOOLS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      {touched && !valid && <p className="text-sm text-seal">생년월일을 선택해 주세요.</p>}
      <button type="submit" className={primaryBtn}>
        괘 뽑기
      </button>
    </form>
  );
}

/* ───────────── 로딩 ───────────── */

function Loading({ username }: { username: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-20 text-center" role="status" aria-live="polite">
      <div className="grid grid-cols-7 gap-1" aria-hidden>
        {Array.from({ length: 35 }, (_, i) => (
          <span
            key={i}
            className="grass-cell h-4 w-4 rounded-[3px] bg-grass"
            style={{ animationDelay: `${((i * 37) % 11) * 90}ms` }}
          />
        ))}
      </div>
      <p className="mt-8 text-lg font-black">2026년 잔디 기운 스캔 중...</p>
      <p className="mt-2 font-mono text-sm text-ink-faint">@{username}</p>
    </div>
  );
}

/* ───────────── 에러 (막다른 길 없이 생년월일 모드로 이어 줌) ───────────── */

function ErrorView({
  view,
  onRetry,
  onManual,
  onHome,
}: {
  view: Extract<View, { kind: "error" }>;
  onRetry: () => void;
  onManual: () => void;
  onHome: () => void;
}) {
  const transient = view.code === "GITHUB_RATE_LIMITED" || view.code === "GITHUB_UNAVAILABLE";
  return (
    <>
      <Header compact />
      <div className="rounded-md border-2 border-seal bg-[#fbf6e9] p-4">
        <p className="font-mono text-xs text-seal">
          {view.code} · @{view.username}
        </p>
        <p className="mt-2 text-[15px] font-bold leading-relaxed">{view.message}</p>
      </div>
      <div className="mt-4 grid gap-2">
        <button className={primaryBtn} onClick={onManual}>
          생년월일 모드로 보기
        </button>
        {transient && (
          <button className={ghostBtn} onClick={onRetry}>
            다시 시도
          </button>
        )}
        <button className={ghostBtn} onClick={onHome}>
          아이디 다시 입력
        </button>
      </div>
    </>
  );
}

/* ───────────── 결과 ───────────── */

function ResultView({ result, onAgain }: { result: FortuneResult; onAgain: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  return (
    <>
      {result.note && (
        <p className="mb-3 rounded-md bg-paper-deep/60 px-3 py-2 text-center text-[13px] text-ink-soft">
          {result.note}
        </p>
      )}
      <ResultCard ref={cardRef} result={result} />
      <SaveActions cardRef={cardRef} result={result} />
      <button className={`${ghostBtn} mt-2`} onClick={onAgain}>
        다른 아이디로 다시 보기
      </button>
    </>
  );
}
