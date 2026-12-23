import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 화면 없이 판정 코드만 테스트함 (브라우저 환경 · React 설정 없음). .env.local도 안 읽음
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // 테스트마다 가짜 fetch · 환경 변수를 되돌림
    unstubGlobals: true,
    unstubEnvs: true,
    restoreMocks: true,
  },
});
