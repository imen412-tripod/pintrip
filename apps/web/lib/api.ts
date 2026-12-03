// 프론트의 데이터 접근 계층.
// - NEXT_PUBLIC_API_URL 이 있으면 apps/api 서버를 호출한다 (읽기 + 쓰기)
// - 없으면 (= GitHub Pages) 빌드 때 복사된 /data/*.json 시드를 읽는다 (읽기 전용)
import type { Place, Share, Trip } from "@pintrip/shared";

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const isLive = API.length > 0;

async function getJson<T>(apiPath: string, seedFile: string): Promise<T> {
  const url = isLive ? `${API}${apiPath}` : `${BASE}/data/${seedFile}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

async function send<T>(method: string, apiPath: string, body?: unknown): Promise<T> {
  if (!isLive) throw new Error("읽기 전용 모드입니다. NEXT_PUBLIC_API_URL 을 설정하고 API 서버를 실행하세요.");
  const res = await fetch(`${API}${apiPath}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? `${res.status}`);
  return data as T;
}

export const api = {
  places: () => getJson<Place[]>("/api/places", "places.json"),
  trips: () => getJson<Trip[]>("/api/trips", "trips.json"),
  shares: () => getJson<Share[]>("/api/shares", "shares.json"),
  share: (url: string) => send<Share>("POST", "/api/shares", { url }),
  addPlace: (p: Pick<Place, "name" | "city"> & Partial<Place>) => send<Place>("POST", "/api/places", p),
  createTrip: (t: Pick<Trip, "title" | "city" | "startDate" | "endDate">) => send<Trip>("POST", "/api/trips", t),
  updateTrip: (id: string, patch: Partial<Trip>) => send<Trip>("PATCH", `/api/trips/${id}`, patch),
};
