// web(프론트)과 api(백엔드)가 함께 쓰는 데이터 타입.
// db/*.json 의 각 레코드가 아래 모양을 따른다.

export type SourcePlatform = "youtube" | "instagram" | "tiktok" | "blog" | "manual" | "other";

/** 저장된 장소 (db/places.json) */
export interface Place {
  id: string;
  name: string;
  address?: string;
  /** 도시 단위 자동 묶음 키 (예: "Tokyo") */
  city: string;
  country?: string;
  lat?: number;
  lng?: number;
  category?: "food" | "cafe" | "sight" | "shop" | "stay" | "etc";
  /** 이 장소를 찾아낸 공유 링크 id (수동 저장이면 없음) */
  shareId?: string;
  memo?: string;
  createdAt: string;
  updatedAt: string;
}

/** SNS 공유 링크 (db/shares.json) — 링크 → 장소 추출의 단위 */
export interface Share {
  id: string;
  url: string;
  platform: SourcePlatform;
  title?: string;
  /** pending: 추출 대기, done: 장소 추출 완료, failed: 실패 */
  status: "pending" | "done" | "failed";
  placeIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TripDay {
  /** YYYY-MM-DD */
  date: string;
  /** 방문 순서대로 정렬된 장소 id (= 동선) */
  placeIds: string[];
}

/** 여행 일정 (db/trips.json) */
export interface Trip {
  id: string;
  title: string;
  city: string;
  startDate: string;
  endDate: string;
  days: TripDay[];
  /** 아직 날짜에 배치하지 않은 후보 장소 */
  ideaPlaceIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type CollectionName = "places" | "shares" | "trips";

export interface CollectionMap {
  places: Place;
  shares: Share;
  trips: Trip;
}

export function detectPlatform(url: string): SourcePlatform {
  const u = url.toLowerCase();
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube";
  if (u.includes("instagram.com")) return "instagram";
  if (u.includes("tiktok.com")) return "tiktok";
  if (u.includes("blog.naver.com") || u.includes("tistory.com") || u.includes("brunch.co.kr")) return "blog";
  return "other";
}
