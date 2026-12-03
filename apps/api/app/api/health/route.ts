import { ok } from "@/lib/http";

export const dynamic = "force-dynamic";

export function GET() {
  return ok({ status: "ok", service: "pintrip-api", time: new Date().toISOString() });
}
