"use client";

import { useEffect, useMemo, useState } from "react";
import type { Place } from "@pintrip/shared";
import { api, isLive } from "@/lib/api";
import ModeBanner from "../ModeBanner";

export default function PlacesPage() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [city, setCity] = useState<string>("전체");
  const [name, setName] = useState("");
  const [newCity, setNewCity] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.places().then(setPlaces).catch((e) => setError(String(e)));
  }, []);

  // 도시별 자동 묶음
  const byCity = useMemo(() => {
    const m = new Map<string, Place[]>();
    for (const p of places) m.set(p.city, [...(m.get(p.city) ?? []), p]);
    return m;
  }, [places]);

  const cities = ["전체", ...byCity.keys()];
  const shown = city === "전체" ? [...byCity.entries()] : [[city, byCity.get(city) ?? []] as const];

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    try {
      const p = await api.addPlace({ name, city: newCity });
      setPlaces((prev) => [...prev, p]);
      setName("");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <ModeBanner />
      <h1>저장한 장소</h1>
      <p className="lead">공유한 콘텐츠에서 찾은 장소와 직접 저장한 장소가 도시별로 모여요.</p>

      <div className="row" style={{ marginBottom: 20 }}>
        {cities.map((c) => (
          <span key={c} className={`chip ${c === city ? "on" : ""}`} onClick={() => setCity(c)}>
            {c} {c !== "전체" && `· ${byCity.get(c)?.length ?? 0}`}
          </span>
        ))}
      </div>

      {shown.map(([c, list]) => (
        <section key={c}>
          <h2>{c}</h2>
          <div className="grid">
            {list.map((p) => (
              <div key={p.id} className="card">
                <div className="place-name">{p.name}</div>
                <div className="place-meta">{p.address ?? "주소 없음"}</div>
                {p.memo && <div className="place-meta">📝 {p.memo}</div>}
              </div>
            ))}
          </div>
        </section>
      ))}

      <h2>직접 저장하기</h2>
      <form className="row" onSubmit={onAdd}>
        <input required placeholder="장소 이름" value={name} onChange={(e) => setName(e.target.value)} />
        <input required placeholder="도시 (예: Tokyo)" value={newCity} onChange={(e) => setNewCity(e.target.value)} />
        <button type="submit" disabled={!isLive}>저장</button>
      </form>
      {error && <p className="msg err">{error}</p>}
    </>
  );
}
