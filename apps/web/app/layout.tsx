import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "핀트립 PinTrip",
  description: "SNS에서 본 여행 영감을 지도와 일정으로 — 핀트립",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <header className="header">
          <Link href="/" className="logo">핀트립</Link>
          <nav className="nav">
            <Link href="/">공유</Link>
            <Link href="/places/">저장한 장소</Link>
            <Link href="/trips/">일정</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
