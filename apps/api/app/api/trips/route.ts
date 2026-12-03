import type { Trip, TripDay } from "@pintrip/shared";
import { insert, readAll } from "@/lib/db";
import { badRequest, created, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  return ok(await readAll("trips"));
}

// startDate~endDate 사이 날짜별 빈 Day 를 만든다
function makeDays(start: string, end: string): TripDay[] {
  const days: TripDay[] = [];
  const d = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (d <= last && days.length < 60) {
    days.push({ date: d.toISOString().slice(0, 10), placeIds: [] });
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return days;
}

// POST /api/trips  { title, city, startDate, endDate }
// → 그 도시에 저장된 장소를 모두 IDEA(후보)로 불러온 여행을 만든다
export async function POST(req: Request) {
  const body = await readJson<Partial<Trip>>(req);
  if (!body?.title || !body.city || !body.startDate || !body.endDate) {
    return badRequest("title, city, startDate, endDate 는 필수입니다");
  }
  if (body.startDate > body.endDate) return badRequest("startDate 가 endDate 보다 늦습니다");

  const places = await readAll("places");
  const ideaPlaceIds = places.filter((p) => p.city.toLowerCase() === body.city!.toLowerCase()).map((p) => p.id);

  const trip = await insert(
    "trips",
    {
      title: body.title,
      city: body.city,
      startDate: body.startDate,
      endDate: body.endDate,
      days: makeDays(body.startDate, body.endDate),
      ideaPlaceIds,
    },
    "tr",
  );
  return created(trip);
}
