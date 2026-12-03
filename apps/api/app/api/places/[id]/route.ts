import type { Place } from "@pintrip/shared";
import { findById, remove, update } from "@/lib/db";
import { badRequest, notFound, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const place = await findById("places", id);
  return place ? ok(place) : notFound("장소");
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const body = await readJson<Partial<Place>>(req);
  if (!body) return badRequest("JSON 본문이 필요합니다");
  const place = await update("places", id, body);
  return place ? ok(place) : notFound("장소");
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return (await remove("places", id)) ? ok({ deleted: id }) : notFound("장소");
}
