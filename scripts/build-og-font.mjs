/**
 * OG 이미지(next/og)용 한글 서브셋 폰트를 만든다.
 * Google Fonts css2 API의 text= 파라미터로 필요한 글자만 담긴 TTF를 받아 src/assets/og-font.ttf 로 저장한다.
 * 런타임에는 외부 요청 없이 이 파일만 읽는다. 괘 이름·OG 문구를 바꾸면 다시 실행할 것:
 *   node scripts/build-og-font.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const sources = ["src/data/fortunes.ts", "src/data/samples.ts", "src/app/api/og/route.tsx"];
let chars = "";
for (const file of sources) {
  const text = readFileSync(file, "utf8");
  // 괘 이름/부제/한자/도장, 샘플 이름, OG 라우트의 고정 문구
  for (const m of text.matchAll(/(?:name|subtitle|hanja|seal|OG_TEXT\w*):\s*"([^"]*)"/g)) chars += m[1];
  for (const m of text.matchAll(/\/\* og-text \*\/\s*"([^"]*)"/g)) chars += m[1];
}
for (let c = 0x20; c < 0x7f; c++) chars += String.fromCharCode(c);
chars += "·—…「」『』";
const unique = [...new Set(chars)].join("");

const family = "Noto+Serif+KR:wght@900";
const css = await (
  await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(unique)}`)
).text();
const url = /src:\s*url\(([^)]+)\)\s*format\('(?:truetype|opentype)'\)/.exec(css)?.[1];
if (!url) throw new Error("TTF url not found in css:\n" + css);
const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
writeFileSync("src/assets/og-font.ttf", buf);
console.log(`chars=${[...unique].length} bytes=${buf.length}`);
