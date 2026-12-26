import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAdmin, requireAdmin } from "./admin";

const state = vi.hoisted(() => ({
  user: null as { id: string } | null,
  admins: {
    data: null as { name: string } | null,
    error: null as { message: string } | null,
  },
}));

// 요청마다 한 번만 조회하는 cache는 테스트에서 뺌 (앞 테스트 결과가 남지 않게)
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: state.user } }) },
  }),
}));
vi.mock("@/lib/supabase/admin-client", () => ({
  createAdminClient: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => state.admins }) }),
    }),
  }),
}));

beforeEach(() => {
  state.user = { id: "user" };
  state.admins = { data: null, error: null };
});

describe("관리자 확인", () => {
  it("명단에 있는 회원만 통과", async () => {
    state.admins.data = { name: "일우" };
    expect(await requireAdmin()).toEqual({ id: "user", name: "일우" });
  });

  it("비로그인 · 일반 회원은 404", async () => {
    await expect(requireAdmin()).rejects.toThrow("NOT_FOUND");
    state.user = null;
    state.admins.data = { name: "일우" };
    expect(await getAdmin()).toBeNull();
    await expect(requireAdmin()).rejects.toThrow("NOT_FOUND");
  });

  it("명단 조회가 실패하면 통과시키지 않고 에러", async () => {
    state.admins.error = { message: "timeout" };
    await expect(requireAdmin()).rejects.toThrow("관리자 확인 실패");
  });
});
