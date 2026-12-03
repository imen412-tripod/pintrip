// 아주 단순한 JSON 파일 DB.
// 컬렉션 하나 = db/<name>.json 파일 하나 (레코드 배열).
// 실제 DB(Supabase, Postgres 등)로 옮길 때는 이 파일만 바꾸면 되도록 함수 이름을 맞춰둔다.
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { CollectionMap, CollectionName } from "@pintrip/shared";

// apps/api 에서 실행되므로 기본값은 레포 루트의 /db
const DB_DIR = process.env.DB_DIR ?? path.resolve(process.cwd(), "../../db");

const fileOf = (name: CollectionName) => path.join(DB_DIR, `${name}.json`);

// 같은 파일에 동시에 쓰면 내용이 꼬일 수 있어서, 컬렉션별로 쓰기를 한 줄로 세운다.
const queues = new Map<CollectionName, Promise<unknown>>();
function enqueue<T>(name: CollectionName, job: () => Promise<T>): Promise<T> {
  const prev = queues.get(name) ?? Promise.resolve();
  const next = prev.then(job, job);
  queues.set(name, next.catch(() => undefined));
  return next;
}

export async function readAll<K extends CollectionName>(name: K): Promise<CollectionMap[K][]> {
  try {
    const raw = await fs.readFile(fileOf(name), "utf8");
    return JSON.parse(raw) as CollectionMap[K][];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

async function writeAll<K extends CollectionName>(name: K, items: CollectionMap[K][]) {
  await fs.mkdir(DB_DIR, { recursive: true });
  const file = fileOf(name);
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(items, null, 2) + "\n", "utf8");
  await fs.rename(tmp, file); // 원자적 교체
}

export async function findById<K extends CollectionName>(name: K, id: string) {
  const items = await readAll(name);
  return items.find((i) => i.id === id) ?? null;
}

type NewRecord<K extends CollectionName> = Omit<CollectionMap[K], "id" | "createdAt" | "updatedAt">;

export function insert<K extends CollectionName>(name: K, data: NewRecord<K>, idPrefix = name.slice(0, 2)) {
  return enqueue(name, async () => {
    const items = await readAll(name);
    const now = new Date().toISOString();
    const record = {
      ...data,
      id: `${idPrefix}_${randomUUID().slice(0, 8)}`,
      createdAt: now,
      updatedAt: now,
    } as CollectionMap[K];
    items.push(record);
    await writeAll(name, items);
    return record;
  });
}

export function update<K extends CollectionName>(name: K, id: string, patch: Partial<CollectionMap[K]>) {
  return enqueue(name, async () => {
    const items = await readAll(name);
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    const { id: _id, createdAt: _c, ...rest } = patch as Record<string, unknown>;
    const updated = { ...items[idx], ...rest, updatedAt: new Date().toISOString() } as CollectionMap[K];
    items[idx] = updated;
    await writeAll(name, items);
    return updated;
  });
}

export function remove<K extends CollectionName>(name: K, id: string) {
  return enqueue(name, async () => {
    const items = await readAll(name);
    const next = items.filter((i) => i.id !== id);
    if (next.length === items.length) return false;
    await writeAll(name, next);
    return true;
  });
}
