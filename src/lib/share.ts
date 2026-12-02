import type { Place } from "./types";

export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

export const placePath = (kakaoId: string) => `/p/${encodeURIComponent(kakaoId)}`;

/** 주소창이 /p/{id} 이면 그 id, 아니면 null */
export function placeIdFromPath(pathname: string): string | null {
  const m = pathname.match(/^\/p\/([^/]+)\/?$/);
  return m ? decodeURIComponent(m[1]) : null;
}

/** 폰이면 OS 공유창, 안 되면 링크 복사. */
export async function sharePlace(place: Place): Promise<ShareResult> {
  const url = `${window.location.origin}${placePath(place.kakao_id)}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: `${place.name} | 공무원 맛집지도`, text: `공무원 단골 식당 ${place.name}`, url });
      return "shared";
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    window.prompt("아래 링크를 복사해 주세요", url);
    return "failed";
  }
}
