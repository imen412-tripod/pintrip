import { NextResponse } from "next/server";

export const ok = <T>(data: T, status = 200) => NextResponse.json(data, { status });
export const created = <T>(data: T) => NextResponse.json(data, { status: 201 });
export const notFound = (what = "리소스") => NextResponse.json({ error: `${what}를 찾을 수 없습니다` }, { status: 404 });
export const badRequest = (message: string) => NextResponse.json({ error: message }, { status: 400 });

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}
