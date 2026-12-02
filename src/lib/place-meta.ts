import { cacheLife } from "next/cache";
import type { Metadata } from "next";
import { supabase } from "./data";
import { SAMPLE_PLACES } from "./sample";
import type { Place } from "./types";

async function fetchPlaceById(kakaoId: string): Promise<Place | null> {
  "use cache";
  cacheLife("hours");
  if (!supabase) return SAMPLE_PLACES.find((p) => p.kakao_id === kakaoId) ?? null;
  const { data } = await supabase.from("visible_places").select("*").eq("kakao_id", kakaoId).maybeSingle();
  return (data as Place | null) ?? null;
}

// 페이지에서 openGraph를 새로 정하면 app/opengraph-image.png가 자동으로 붙지 않아 직접 넣는다
const OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "공무원 맛집지도 - 업무추진비 집행내역으로 찾은 공무원 단골 식당 지도",
};

/** 공유 링크 미리보기(카톡·슬랙 등)용 식당별 메타데이터 */
export async function placeMetadata(kakaoId: string): Promise<Metadata> {
  const place = await fetchPlaceById(kakaoId);
  if (!place) return {};
  const title = `${place.name} | 공무원 맛집지도`;
  const description = `${place.road_address ?? place.address} · 공무원이 ${place.month_count}개월 동안 ${place.visit_count}번 방문`;
  const url = `/p/${encodeURIComponent(kakaoId)}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "공무원 맛집지도", locale: "ko_KR", title, description, url, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
  };
}
