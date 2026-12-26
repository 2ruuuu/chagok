import { createAdminClient } from "@/lib/supabase/admin-client";

/** 메뉴 옆에 보이는 할 일 개수. 못 불러오면 null (메뉴는 그대로 보이게) */
export const getTodoCounts = async () => {
  const admin = createAdminClient();
  const [tickets, inquiries] = await Promise.all([
    admin
      .from("tickets")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    admin
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .is("handled_at", null),
  ]);
  const error = tickets.error ?? inquiries.error;
  if (error) console.error("[admin] 할 일 개수 조회 실패", error);
  return { tickets: tickets.count, inquiries: inquiries.count };
};

export type TodoCounts = Awaited<ReturnType<typeof getTodoCounts>>;
