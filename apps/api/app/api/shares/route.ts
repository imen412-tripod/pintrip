import { detectPlatform } from "@pintrip/shared";
import { insert, readAll } from "@/lib/db";
import { badRequest, created, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const shares = await readAll("shares");
  return ok(shares.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

// POST /api/shares  { url }
// SNS 링크를 공유받아 저장한다. 지금은 status: "pending" 으로만 쌓이고,
// 링크 → 장소 추출(Toki)은 이후 lib/extract.ts 같은 곳에 붙여서 status/placeIds 를 채우면 된다.
export async function POST(req: Request) {
  const body = await readJson<{ url?: string; title?: string }>(req);
  const url = body?.url?.trim();
  if (!url) return badRequest("url 은 필수입니다");
  try {
    new URL(url);
  } catch {
    return badRequest("올바른 URL 이 아닙니다");
  }

  const share = await insert(
    "shares",
    { url, title: body?.title, platform: detectPlatform(url), status: "pending", placeIds: [] },
    "sh",
  );
  return created(share);
}
