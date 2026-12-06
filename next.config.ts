import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // OG 이미지 라우트가 런타임에 읽는 한글 서브셋 폰트를 서버리스 번들에 포함
  outputFileTracingIncludes: {
    "/api/og": ["./src/assets/og-font.ttf"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
