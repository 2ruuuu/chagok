import type { NextConfig } from "next";
import { getSupabaseEnv } from "./src/lib/env";

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins: ["192.168.*.*", "172.30.*.*", "10.64.120.123"],
  // 다른 사이트가 차곡을 iframe으로 띄우지 못하게 (화면을 몰래 겹쳐 버튼을 누르게 하는 클릭재킹 막기)
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        // frame-ancestors를 모르는 옛 브라우저용
        { key: "X-Frame-Options", value: "DENY" },
      ],
    },
  ],
  images: {
    remotePatterns: [
      // 프로필 사진 (Supabase Storage avatars 공개 버킷)
      new URL(`${getSupabaseEnv().url}/storage/v1/object/public/avatars/**`),
      // 영화 포스터 (TMDB)
      new URL("https://image.tmdb.org/t/p/**"),
    ],
  },
};

export default nextConfig;
