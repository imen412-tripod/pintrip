import type { Place } from "@pintrip/shared";
import { insert, readAll } from "@/lib/db";
import { badRequest, created, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

// GET /api/places?city=Tokyo  — 도시별로 걸러서 조회
export async function GET(req: Request) {
  const city = new URL(req.url).searchParams.get("city");
  const places = await readAll("places");
  return ok(city ? places.filter((p) => p.city.toLowerCase() === city.toLowerCase()) : places);
}

// POST /api/places  — 수동 저장
export async function POST(req: Request) {
  const body = await readJson<Partial<Place>>(req);
  if (!body?.name || !body.city) return badRequest("name, city 는 필수입니다");
  const place = await insert(
    "places",
    {
      name: body.name,
      city: body.city,
      address: body.address,
      country: body.country,
      lat: body.lat,
      lng: body.lng,
      category: body.category ?? "etc",
      shareId: body.shareId,
      memo: body.memo,
    },
    "pl",
  );
  return created(place);
}
