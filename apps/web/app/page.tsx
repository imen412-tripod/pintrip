"use client";

import { useEffect, useState } from "react";
import type { Share } from "@pintrip/shared";
import { api, isLive } from "@/lib/api";
import ModeBanner from "./ModeBanner";

const features = [
  { title: "① 공유하면 장소가 지도에", body: "인스타그램·유튜브 콘텐츠를 공유만 하면 Toki가 콘텐츠 속 장소를 찾아 저장해요." },
  { title: "② 도시별 자동 정리", body: "저장한 장소는 도시별로 묶이고, 여행지를 고르면 그 도시 저장물만 모아 보여줘요." },
  { title: "③ 바로 일정과 동선으로", body: "모은 장소를 한 번에 불러와 일정에 넣고, 재배치하고, 세부 정보를 확인해요." },
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [shares, setShares] = useState<Share[]>([]);
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.shares().then(setShares).catch(() => setShares([]));
  }, []);

  async function onShare(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const s = await api.share(url);
      setShares((prev) => [s, ...prev]);
      setUrl("");
      setMsg({ text: "링크를 받았어요. 장소 추출 대기 중이에요." });
    } catch (err) {
      setMsg({ text: (err as Error).message, err: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <ModeBanner />
      <h1>
        SNS에서 본 그곳, <span className="accent">핀트립</span>으로 바로 여행까지
      </h1>
      <p className="lead">여행 준비의 번거로움을 자동으로 해결해주는 SNS 링크 기반 여행 플래너</p>

      <form className="row" onSubmit={onShare}>
        <input
          type="url"
          required
          placeholder="인스타그램 · 유튜브 링크를 붙여넣으세요"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button type="submit" disabled={!isLive || busy}>공유하기</button>
      </form>
      {msg && <p className={`msg ${msg.err ? "err" : ""}`}>{msg.text}</p>}

      <h2>어떻게 동작하나요</h2>
      <div className="grid">
        {features.map((f) => (
          <div key={f.title} className="card feature">
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </div>
        ))}
      </div>

      <h2>최근 공유한 링크</h2>
      {shares.length === 0 ? (
        <p className="empty">아직 공유한 링크가 없어요.</p>
      ) : (
        <div className="grid">
          {shares.map((s) => (
            <div key={s.id} className="card">
              <span className="badge">{s.platform}</span>{" "}
              <span className="place-meta">{s.status === "pending" ? "장소 추출 대기" : s.status === "done" ? `장소 ${s.placeIds.length}곳` : "실패"}</span>
              <div className="place-meta" style={{ wordBreak: "break-all", marginTop: 6 }}>{s.url}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
