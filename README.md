# 핀트립 PinTrip

> SNS에서 발견한 여행 영감이 실제 여행으로 자연스럽게 이어지도록 — 공유 한 번으로 **발견 → 저장 → 일정**까지.

IMEN412 비즈니스 플래닝 · Team Tripod (김현준, 박범순, 장해원)

- 데모 (GitHub Pages): https://imen412-tripod.github.io/pintrip/

## 기능

1. **공유하면 장소가 지도에** — 인스타그램·유튜브 콘텐츠 링크를 공유하면 Toki가 콘텐츠 속 장소를 찾아 저장
2. **도시별 자동 정리** — 저장한 장소를 도시별로 묶고, 수동 저장도 가능. 여행지를 고르면 그 도시 저장물만 모아 보기
3. **바로 일정과 동선으로** — 모은 장소를 한 번에 불러와 Day별 일정에 넣고 재배치

## 구조 (npm workspaces 모노레포, 전부 Next.js)

```
pintrip/
├─ apps/
│  ├─ web/        # 프론트 — Next.js 정적 빌드(output: export) → GitHub Pages
│  └─ api/        # 백엔드 — Next.js Route Handlers (/api/*), db/*.json 읽기·쓰기
├─ packages/
│  └─ shared/     # web·api 공통 타입 (Place, Share, Trip …)
├─ db/            # JSON 파일 DB (컬렉션 1개 = 파일 1개)
│  ├─ places.json
│  ├─ shares.json
│  └─ trips.json
├─ scripts/
│  └─ sync-seed.mjs   # db/*.json → apps/web/public/data 복사 (Pages 데모용)
└─ .github/workflows/
   ├─ deploy.yml  # main 푸시 → web 빌드 → GitHub Pages 배포
   └─ ci.yml      # PR 마다 web·api 빌드 확인
```

### 왜 web 과 api 를 나눴나요?

GitHub Pages 는 **정적 파일만** 호스팅합니다. 서버 코드(API)도, JSON 파일 쓰기도 Pages 에서는 돌아가지 않아요. 그래서:

| | 로컬 개발 | GitHub Pages |
|---|---|---|
| web | `localhost:3000` | `imen412-tripod.github.io/pintrip` |
| api | `localhost:4000` | ❌ (없음) |
| 데이터 | api 가 `db/*.json` 에 읽기·쓰기 | 빌드 때 복사된 `db/*.json` 을 **읽기 전용**으로 표시 |

프론트는 `NEXT_PUBLIC_API_URL` 이 있으면 API 를, 없으면 시드 JSON 을 읽습니다 (`apps/web/lib/api.ts`).
나중에 API 를 실제로 배포하려면 `apps/api` 를 Vercel·Render 등에 올리고 `NEXT_PUBLIC_API_URL` 만 바꾸면 됩니다.

## 시작하기

Node 20.9 이상 (권장 22, `.nvmrc`)

```bash
git clone https://github.com/imen412-tripod/pintrip.git
cd pintrip
npm install                         # 처음 한 번. 생긴 package-lock.json 은 커밋해 주세요
cp apps/web/.env.example apps/web/.env.local
npm run dev                         # api(4000) + web(3000) 동시 실행
```

- 프론트: http://localhost:3000
- API 목록: http://localhost:4000

각각 따로: `npm run dev:web`, `npm run dev:api`

## API

| Method | Path | 설명 |
|---|---|---|
| GET | `/api/health` | 서버 상태 |
| GET | `/api/places?city=Tokyo` | 저장된 장소 (도시 필터) |
| POST | `/api/places` | 장소 수동 저장 `{ name, city, address?, lat?, lng?, memo? }` |
| GET·PATCH·DELETE | `/api/places/:id` | 장소 조회·수정·삭제 |
| GET | `/api/shares` | 공유된 SNS 링크 |
| POST | `/api/shares` | SNS 링크 공유 `{ url }` → `status: "pending"` |
| GET | `/api/trips` | 여행 목록 |
| POST | `/api/trips` | 여행 생성 `{ title, city, startDate, endDate }` — 그 도시 저장물을 IDEA 로 자동 불러옴 |
| GET·PATCH·DELETE | `/api/trips/:id` | 일정 조회·재배치·삭제 (`days`, `ideaPlaceIds` 를 통째로 PATCH) |

## JSON DB

- `apps/api/lib/db.ts` 에 `readAll / findById / insert / update / remove` 만 있습니다. 나중에 Supabase 등으로 옮길 때 이 파일만 바꾸면 됩니다.
- 파일 쓰기는 임시 파일 → rename 으로 원자적으로 하고, 컬렉션별로 순서대로 처리해 동시에 써도 꼬이지 않게 했습니다.
- `db/` 의 내용은 커밋되므로, 로컬에서 테스트로 쌓은 데이터를 올리고 싶지 않으면 커밋 전에 `git checkout db/` 로 되돌리세요.
- 시드 데이터(도쿄 맛집 5곳)의 좌표는 대략값입니다.

## 다음 할 일

- [ ] 링크 → 장소 추출 (Toki): `POST /api/shares` 이후 영상 설명·자막·캡션에서 장소명 추출 → 지도 API 로 좌표 확인 → `places` 저장
- [ ] 지도 표시 (Google Maps / Mapbox / Kakao)
- [ ] 일정 드래그 앤 드롭 재배치, 장소 간 이동 시간
- [ ] API 배포 + 실제 DB 전환
