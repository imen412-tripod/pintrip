// db/*.json 을 apps/web/public/data/ 로 복사한다.
// GitHub Pages(정적 호스팅)에서는 API 서버가 없으므로, 프론트는 이 시드 데이터를 읽는다.
import { cpSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "db");
const dest = join(root, "apps", "web", "public", "data");

mkdirSync(dest, { recursive: true });
const files = readdirSync(src).filter((f) => f.endsWith(".json"));
for (const f of files) cpSync(join(src, f), join(dest, f));
console.log(`[sync-seed] ${files.length} files → apps/web/public/data`);
