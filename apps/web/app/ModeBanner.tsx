import { isLive } from "@/lib/api";

export default function ModeBanner() {
  if (isLive) return null;
  return (
    <div className="banner">
      데모 모드 · 레포에 저장된 샘플 데이터를 읽기 전용으로 보여주고 있어요. 저장·공유는 로컬에서 API 서버를 켜야 동작해요.
    </div>
  );
}
