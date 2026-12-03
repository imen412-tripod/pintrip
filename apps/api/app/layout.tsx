export const metadata = { title: "PinTrip API" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: 32, lineHeight: 1.6 }}>{children}</body>
    </html>
  );
}
