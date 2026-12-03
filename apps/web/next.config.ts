import type { NextConfig } from "next";

// GitHub Pages 는 https://imen412-tripod.github.io/pintrip/ 처럼 하위 경로에 올라가므로
// Actions 에서 빌드할 때만 basePath 를 붙인다. (로컬 개발은 http://localhost:3000/)
const basePath = process.env.GITHUB_PAGES === "true" ? "/pintrip" : "";

const nextConfig: NextConfig = {
  output: "export", // 정적 HTML 로 내보내기 → out/
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["@pintrip/shared"],
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
