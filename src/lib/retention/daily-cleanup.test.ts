import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { purgeUnfinishedSignups } from "./daily-cleanup";

const NOW = new Date("2026-12-24T00:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const ago = (days: number) =>
  new Date(NOW.getTime() - days * DAY).toISOString();

type FakeUser = { id: string; last_sign_in_at: string | null };

/** profiles 조회 조건을 기록하고, 정해 둔 후보를 돌려주는 가짜 admin */
const fakeAdmin = (candidates: FakeUser[]) => {
  const filters: unknown[][] = [];
  const deleted: string[] = [];
  const query = {
    select: () => query,
    is: (...args: unknown[]) => {
      filters.push(["is", ...args]);
      return query;
    },
    lt: (...args: unknown[]) => {
      filters.push(["lt", ...args]);
      return query;
    },
    limit: () => query,
    overrideTypes: async () => ({
      data: candidates.map(({ id }) => ({ id })),
      error: null,
    }),
  };
  const admin = {
    from: () => query,
    auth: {
      admin: {
        getUserById: async (id: string) => ({
          data: { user: candidates.find((user) => user.id === id) },
          error: null,
        }),
        deleteUser: async (id: string) => {
          deleted.push(id);
          return { error: null };
        },
      },
    },
  } as unknown as SupabaseClient;
  return { admin, filters, deleted };
};

describe("purgeUnfinishedSignups", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  it("닉네임 없고 7일 지난 계정만 고름", async () => {
    const { admin, filters } = fakeAdmin([]);
    await purgeUnfinishedSignups(admin);
    expect(filters).toContainEqual(["is", "nickname", null]);
    expect(filters).toContainEqual(["lt", "created_at", ago(7)]);
  });

  it("7일 안에 다시 로그인한 계정(가입 이어서 하는 중)은 안 지움", async () => {
    const { admin, deleted } = fakeAdmin([
      { id: "never", last_sign_in_at: null },
      { id: "old", last_sign_in_at: ago(10) },
      { id: "recent", last_sign_in_at: ago(1) },
    ]);
    const count = await purgeUnfinishedSignups(admin);
    expect(deleted).toEqual(["never", "old"]);
    expect(count).toBe(2);
  });
});
