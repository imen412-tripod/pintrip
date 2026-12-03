"use client";

import { useEffect, useMemo, useState } from "react";
import type { Place, Trip } from "@pintrip/shared";
import { api, isLive } from "@/lib/api";
import ModeBanner from "../ModeBanner";

const fmt = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric", weekday: "short" });

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.trips(), api.places()])
      .then(([t, p]) => {
        setTrips(t);
        setPlaces(p);
      })
      .catch((e) => setError(String(e)));
  }, []);

  const placeById = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);
  const nameOf = (id: string) => placeById.get(id)?.name ?? id;

  // IDEA 에 있는 장소를 특정 날짜 맨 뒤로 옮긴다 (일정 재배치의 가장 단순한 형태)
  async function moveToDay(trip: Trip, placeId: string, date: string) {
    const next: Partial<Trip> = {
      ideaPlaceIds: trip.ideaPlaceIds.filter((id) => id !== placeId),
      days: trip.days.map((d) => (d.date === date ? { ...d, placeIds: [...d.placeIds, placeId] } : d)),
    };
    try {
      const updated = await api.updateTrip(trip.id, next);
      setTrips((prev) => prev.map((t) => (t.id === trip.id ? updated : t)));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <ModeBanner />
      <h1>일정</h1>
      <p className="lead">도시를 정하면 그곳에 저장한 장소를 한 번에 불러와 Day별 동선으로 만들어요.</p>
      {error && <p className="msg err">{error}</p>}
      {trips.length === 0 && <p className="empty">아직 만든 일정이 없어요.</p>}

      {trips.map((trip) => (
        <section key={trip.id} className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ marginTop: 0 }}>
            {trip.title} <span className="place-meta">· {trip.city} · {fmt(trip.startDate)} – {fmt(trip.endDate)}</span>
          </h2>

          {trip.ideaPlaceIds.length > 0 && (
            <div className="day">
              <div className="day-head">IDEA <span className="place-meta">아직 배치 안 한 장소</span></div>
              <div className="row">
                {trip.ideaPlaceIds.map((id) => (
                  <span key={id} className="chip" title={isLive ? "Day 1 로 옮기기" : ""}
                    onClick={() => isLive && trip.days[0] && moveToDay(trip, id, trip.days[0].date)}>
                    {nameOf(id)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {trip.days.map((day, i) => (
            <div key={day.date} className="day">
              <div className="day-head">Day {i + 1} <span className="place-meta">({fmt(day.date)})</span></div>
              {day.placeIds.length === 0 ? (
                <p className="empty">비어 있어요</p>
              ) : (
                day.placeIds.map((id, n) => (
                  <div key={id} className="stop">
                    <span className="num">{n + 1}</span>
                    <div>
                      <div className="place-name">{nameOf(id)}</div>
                      <div className="place-meta">{placeById.get(id)?.address}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
