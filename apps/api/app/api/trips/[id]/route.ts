import type { Trip } from "@pintrip/shared";
import { findById, remove, update } from "@/lib/db";
import { badRequest, notFound, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const trip = await findById("trips", id);
  return trip ? ok(trip) : notFound("여행");
}

// 일정 재배치: { days: [{ date, placeIds: [...] }], ideaPlaceIds: [...] } 를 통째로 보내면 된다
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const body = await readJson<Partial<Trip>>(req);
  if (!body) return badRequest("JSON 본문이 필요합니다");
  const trip = await update("trips", id, body);
  return trip ? ok(trip) : notFound("여행");
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return (await remove("trips", id)) ? ok({ deleted: id }) : notFound("여행");
}
