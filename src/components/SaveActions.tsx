"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { FORTUNES } from "@/data/fortunes";
import { isIOS, isMobile, renderCardPng } from "@/lib/capture";
import type { FortuneResult } from "@/lib/result";

type Fallback = { imageUrl: string | null } | null;

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export function SaveActions({
  cardRef,
  result,
}: {
  cardRef: RefObject<HTMLDivElement | null>;
  result: FortuneResult;
}) {
  const [saving, setSaving] = useState(false);
  const [fallback, setFallback] = useState<Fallback>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [manualLink, setManualLink] = useState<string | null>(null);
  // iOS Safari는 탭 직후(사용자 제스처 유효 시간 안)에 share를 불러야 하므로 미리 구워 둔다
  const prepared = useRef<Promise<Blob> | null>(null);

  useEffect(() => {
    prepared.current = null;
    const t = setTimeout(() => {
      const node = cardRef.current;
      if (!node) return;
      const p = renderCardPng(node);
      p.catch(() => {
        if (prepared.current === p) prepared.current = null;
      });
      prepared.current = p;
    }, 900); // 도장 애니메이션이 끝난 뒤
    return () => clearTimeout(t);
  }, [cardRef, result]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const f = FORTUNES[result.fortuneId];
  const filename = `2027-토정비결-${f.name.replace(/\s+/g, "")}.png`;

  async function save() {
    const node = cardRef.current;
    if (!node || saving) return;
    setSaving(true);
    let blob: Blob;
    try {
      blob = await (prepared.current ?? renderCardPng(node)).catch(() => renderCardPng(node));
    } catch (e) {
      console.error("[save] render failed", e);
      setFallback({ imageUrl: null });
      setSaving(false);
      return;
    }

    try {
      const file = new File([blob], filename, { type: "image/png" });
      // 모바일: 공유 시트(사진에 저장)가 가장 자연스럽다
      if (isMobile() && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: f.name });
          return;
        } catch (e) {
          if ((e as DOMException)?.name === "AbortError") return; // 사용자가 닫음
        }
      }
      if (!isIOS()) {
        downloadBlob(blob, filename);
        setToast("부적 이미지를 저장했어요");
        return;
      }
      // iOS에서 공유가 안 되면: 이미지를 띄우고 길게 눌러 저장 안내
      setFallback({ imageUrl: await blobToDataUrl(blob) });
    } finally {
      setSaving(false);
    }
  }

  const shareUrl = () =>
    result.shareQuery ? `${location.origin}/?${result.shareQuery}` : location.origin;

  async function copyLink() {
    const url = shareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setToast(result.shareQuery ? "결과 링크를 복사했어요" : "사이트 링크를 복사했어요");
    } catch {
      setManualLink(url);
    }
  }

  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-md bg-seal px-3 py-3.5 text-[15px] font-black text-paper active:translate-y-px disabled:opacity-60"
        >
          {saving ? "부적 굽는 중..." : "부적 이미지 저장"}
        </button>
        <button
          onClick={copyLink}
          className="rounded-md bg-ink px-3 py-3.5 text-[15px] font-black text-paper active:translate-y-px"
        >
          {result.shareQuery ? "결과 링크 복사" : "사이트 링크 복사"}
        </button>
      </div>
      {result.mode === "manual" && (
        <p className="mt-2 text-center text-[12px] text-ink-faint">
          생년월일 결과는 개인정보라 링크로 남기지 않아요.
        </p>
      )}

      {manualLink && (
        <div className="mt-3 rounded-md border border-ink/30 bg-[#fbf6e9] p-3">
          <p className="mb-1 text-[13px] font-bold">아래 링크를 길게 눌러 복사해 주세요</p>
          <input
            readOnly
            value={manualLink}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded border border-ink/30 bg-transparent px-2 py-2 font-mono text-[13px]"
          />
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-paper shadow-lg"
        >
          {toast}
        </div>
      )}

      {fallback && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink/85 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setFallback(null)}
        >
          {fallback.imageUrl ? (
            <>
              <p className="mb-3 text-center text-[15px] font-bold text-paper">
                이미지를 길게 눌러 &lsquo;사진 앱에 저장&rsquo;을 선택하세요
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element -- data URL 미리보기 */}
              <img
                src={fallback.imageUrl}
                alt={`${f.name} 부적`}
                className="max-h-[75dvh] w-auto max-w-full rounded-md"
                onClick={(e) => e.stopPropagation()}
              />
            </>
          ) : (
            <p className="max-w-[300px] text-center text-[15px] font-bold leading-relaxed text-paper">
              이 기기에서는 이미지 생성이 막혔어요.
              <br />
              화면 캡처로 부적을 저장해 주세요!
            </p>
          )}
          <button className="mt-4 rounded-md bg-paper px-6 py-2.5 font-bold text-ink">닫기</button>
        </div>
      )}
    </>
  );
}
