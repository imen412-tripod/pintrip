const endpoints = [
  ["GET", "/api/health", "서버 상태"],
  ["GET", "/api/places?city=Tokyo", "저장된 장소 (도시 필터)"],
  ["POST", "/api/places", "장소 수동 저장"],
  ["GET · PATCH · DELETE", "/api/places/:id", "장소 조회 · 수정 · 삭제"],
  ["GET", "/api/shares", "공유된 SNS 링크 목록"],
  ["POST", "/api/shares", "SNS 링크 공유 (장소 추출 대기)"],
  ["GET", "/api/trips", "여행 목록"],
  ["POST", "/api/trips", "여행 생성 (도시 저장물 자동 불러오기)"],
  ["GET · PATCH · DELETE", "/api/trips/:id", "일정 조회 · 재배치 · 삭제"],
];

export default function Home() {
  return (
    <main>
      <h1>PinTrip API</h1>
      <p>데이터는 레포 루트의 <code>db/*.json</code> 에 저장됩니다.</p>
      <table cellPadding={6}>
        <tbody>
          {endpoints.map(([m, p, d]) => (
            <tr key={p + m}>
              <td><code>{m}</code></td>
              <td><code>{p}</code></td>
              <td>{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
