/**
 * 결과 카드 → PNG.
 *
 * html-to-image는 기본적으로 문서의 웹폰트를 "폰트 패밀리 단위"로 전부 임베드하는데,
 * next/font의 한글 폰트는 unicode-range 조각이 100개가 넘어 모바일에서 수 MB를 받게 된다.
 * 그래서 카드에 실제로 쓰인 글자를 포함하는 @font-face 조각만 골라 data URL로 직접 임베드한다.
 */
import { toBlob } from "html-to-image";

const dataUrlCache = new Map<string, Promise<string>>();

function parseUnicodeRange(range: string): [number, number][] {
  return range
    .split(",")
    .map((part) => part.trim().replace(/^U\+/i, ""))
    .filter(Boolean)
    .map((part): [number, number] => {
      if (part.includes("?")) {
        return [parseInt(part.replace(/\?/g, "0"), 16), parseInt(part.replace(/\?/g, "F"), 16)];
      }
      const [a, b] = part.split("-");
      return [parseInt(a, 16), parseInt(b ?? a, 16)];
    });
}

function toDataUrl(url: string): Promise<string> {
  let p = dataUrlCache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`font ${r.status}`);
        return r.blob();
      })
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          }),
      );
    p.catch(() => dataUrlCache.delete(url));
    dataUrlCache.set(url, p);
  }
  return p;
}

export async function buildFontEmbedCss(node: HTMLElement): Promise<string> {
  const codepoints = new Set<number>();
  for (const ch of node.textContent ?? "") codepoints.add(ch.codePointAt(0)!);
  const covers = (range: string) => {
    if (!range) return true;
    const ranges = parseUnicodeRange(range);
    for (const cp of codepoints) {
      if (ranges.some(([a, b]) => cp >= a && cp <= b)) return true;
    }
    return false;
  };

  const jobs: Promise<string | null>[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // 다른 도메인 스타일시트
    }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      if (!covers(rule.style.getPropertyValue("unicode-range"))) continue;
      const css = rule.cssText;
      const m = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(css);
      if (!m) continue;
      const abs = new URL(m[1], sheet.href ?? location.href).href;
      jobs.push(
        toDataUrl(abs)
          .then((data) => css.replace(m[0], `url("${data}")`))
          .catch(() => null),
      );
    }
  }
  return (await Promise.all(jobs)).filter(Boolean).join("\n");
}

export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function isMobile(): boolean {
  if (typeof navigator === "undefined") return false;
  return isIOS() || /Android|Mobile/i.test(navigator.userAgent);
}

export async function renderCardPng(node: HTMLElement): Promise<Blob> {
  await document.fonts?.ready;
  const fontEmbedCSS = await buildFontEmbedCss(node);
  const options = {
    pixelRatio: Math.min(3, Math.max(2, window.devicePixelRatio || 2)),
    backgroundColor: "#f3ead3",
    fontEmbedCSS,
    cacheBust: false,
  };
  // 복제본이 애니메이션 첫 프레임(투명한 도장)으로 찍히지 않도록 캡처 중엔 애니메이션을 끈다
  node.setAttribute("data-capturing", "");
  try {
    // iOS Safari는 첫 렌더에서 폰트가 빠지는 일이 잦아 한 번 예열한다
    if (isIOS()) await toBlob(node, options).catch(() => null);
    const blob = await toBlob(node, options);
    if (!blob) throw new Error("toBlob returned null");
    return blob;
  } finally {
    node.removeAttribute("data-capturing");
  }
}
