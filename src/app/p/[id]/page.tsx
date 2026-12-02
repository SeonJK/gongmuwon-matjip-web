import { Suspense } from "react";
import { connection } from "next/server";
import MapApp from "@/components/MapApp";
import { placeMetadata } from "@/lib/place-meta";

export async function generateMetadata({ params }: PageProps<"/p/[id]">) {
  const { id } = await params;
  return placeMetadata(decodeURIComponent(id));
}

// 메타데이터가 식당마다 달라서 요청 시점에 만든다는 표시. 지도 자체는 / 와 같고, 식당은 MapApp이 주소창에서 읽어 연다.
async function Connection() {
  await connection();
  return null;
}

export default function SharedPlacePage() {
  return (
    <>
      <MapApp />
      <Suspense>
        <Connection />
      </Suspense>
    </>
  );
}
