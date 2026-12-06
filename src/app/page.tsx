import type { Metadata } from "next";
import { GitSajuApp } from "@/components/GitSajuApp";
import { getSample } from "@/data/samples";
import { isValidUsername, normalizeUsername } from "@/lib/username";
import { SITE_TITLE } from "@/lib/site";

type Props = PageProps<"/">;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

/** ?u= / ?s= 링크는 괘 이름이 들어간 동적 OG 이미지를 쓴다 */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const u = normalizeUsername(first(sp.u));
  const sample = getSample(first(sp.s) ?? "");

  let who: string | null = null;
  let og: string | null = null;
  if (isValidUsername(u)) {
    who = `@${u}`;
    og = `/api/og?u=${encodeURIComponent(u)}`;
  } else if (sample) {
    who = sample.name;
    og = `/api/og?s=${sample.id}`;
  }
  if (!who || !og) return {};

  const title = `${who}의 2027 개발자 토정비결`;
  const description = `${who}의 2026년 잔디로 뽑은 2027년 괘를 확인하고, 나의 괘도 뽑아 보세요.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: SITE_TITLE,
      images: [{ url: og, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

export default async function Page({ searchParams }: Props) {
  const sp = await searchParams;
  const u = normalizeUsername(first(sp.u));
  const s = first(sp.s);
  return (
    <GitSajuApp
      initialUser={isValidUsername(u) ? u : undefined}
      initialSample={s && getSample(s) ? s : undefined}
    />
  );
}
