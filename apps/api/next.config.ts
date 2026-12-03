import type { NextConfig } from "next";

// 프론트(localhost:3000, GitHub Pages)에서 호출할 수 있도록 CORS 허용.
// 배포 시에는 CORS_ORIGIN 에 프론트 주소를 넣으면 된다.
const origin = process.env.CORS_ORIGIN ?? "*";

const nextConfig: NextConfig = {
  transpilePackages: ["@pintrip/shared"],
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: origin },
          { key: "Access-Control-Allow-Methods", value: "GET,POST,PATCH,DELETE,OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
        ],
      },
    ];
  },
};

export default nextConfig;
