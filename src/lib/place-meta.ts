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
    openGraph: { type: "website", siteName: "공무원 맛집지도", locale: "ko_KR", title, description, url },
    twitter: { card: "summary", title, description },
  };
}
