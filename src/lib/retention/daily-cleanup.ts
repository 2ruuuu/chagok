import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * 매일 개인정보 보유 기간 정리 (개인정보 처리방침 /privacy와 같은 기간, .claude/docs/privacy.md).
 * 랭킹 cron(/api/cron/rankings)이 집계 전에 부름 (Hobby라 cron을 더 늘리지 않음).
 * 단계마다 따로 실행해서 하나가 실패해도 나머지는 진행, 실패는 로그로만 남김
 */

export const TICKET_IMAGE_BUCKET = "ticket-images";
/** 티켓 원본 사진: 인증 완료(verified) 후 90일, 반려 후 30일, 인증을 마치지 않은 사진(임시 해제 · 만료)은 올린 날부터 30일 */
const VERIFIED_IMAGE_DAYS = 90;
const OTHER_IMAGE_DAYS = 30;
/**
 * 한 묶음에 지울 사진 수. image_path를 비울 때 id 목록이 URL에 들어가서 (.in, id 하나 약 39자)
 * Supabase URL 한도(16KB, 넘으면 520)보다 한참 작게: 100개 ≈ 3.9KB
 */
const IMAGE_BATCH = 100;
/** 하루 최대 묶음 수 (100 × 20 = 2,000장). 같은 cron에서 랭킹 집계가 이어서 돌아서 상한을 둠, 남으면 다음 날 이어서 */
const MAX_IMAGE_ROUNDS = 20;

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) =>
  new Date(Date.now() - days * DAY_MS).toISOString();

/** 보관 기간이 지난 사진 한 묶음(최대 IMAGE_BATCH장)을 Storage에서 지우고 image_path를 비움, 지운 개수 반환 */
const purgeTicketImageBatch = async (
  admin: SupabaseClient,
  verifiedBefore: string,
  otherBefore: string,
) => {
  const { data, error } = await admin
    .from("tickets")
    .select("id, image_path")
    .not("image_path", "is", null)
    .or(
      [
        `and(status.eq.verified,verified_at.lt.${verifiedBefore})`,
        `and(status.eq.rejected,reviewed_at.lt.${otherBefore})`,
        `and(status.in.(released,holding),created_at.lt.${otherBefore})`,
      ].join(","),
    )
    .limit(IMAGE_BATCH)
    .overrideTypes<{ id: string; image_path: string }[], { merge: false }>();
  if (error) throw error;
  if (data.length === 0) return 0;

  const { error: removeError } = await admin.storage
    .from(TICKET_IMAGE_BUCKET)
    .remove(data.map((ticket) => ticket.image_path));
  if (removeError) throw removeError;

  const { error: updateError } = await admin
    .from("tickets")
    .update({ image_path: null })
    .in(
      "id",
      data.map((ticket) => ticket.id),
    );
  if (updateError) throw updateError;

  return data.length;
};

/** 보관 기간이 지난 티켓 원본 사진을 묶음으로 나눠 지움 (검수 대기는 그대로) */
const purgeTicketImages = async (admin: SupabaseClient) => {
  // 기준 시각은 한 번만 정함 (반복하는 동안 대상이 바뀌지 않게)
  const verifiedBefore = daysAgo(VERIFIED_IMAGE_DAYS);
  const otherBefore = daysAgo(OTHER_IMAGE_DAYS);

  let total = 0;
  for (let round = 0; round < MAX_IMAGE_ROUNDS; round++) {
    const count = await purgeTicketImageBatch(
      admin,
      verifiedBefore,
      otherBefore,
    );
    total += count;
    // 한 묶음보다 적게 나왔으면 남은 사진이 없음
    if (count < IMAGE_BATCH) break;
  }
  return total;
};

/** RPC 하나 실행 (지운 개수 반환) */
const runPurgeRpc = async (admin: SupabaseClient, name: string) => {
  const { data, error } = await admin.rpc(name);
  if (error) throw error;
  return typeof data === "number" ? data : 0;
};

export const runDailyCleanup = async (admin: SupabaseClient) => {
  const steps: [string, () => Promise<number>][] = [
    // 휴지통 30일 지난 카드 (20261212120000_card_trash.sql)
    ["휴지통 카드", () => runPurgeRpc(admin, "purge_expired_cards")],
    // 사진을 먼저 지워야 티켓 행 정리(image_path is null 조건)가 됨
    ["티켓 사진", () => purgeTicketImages(admin)],
    ["티켓 정보", () => runPurgeRpc(admin, "purge_expired_tickets")],
    ["문의", () => runPurgeRpc(admin, "purge_expired_inquiries")],
    ["탈퇴 이유", () => runPurgeRpc(admin, "purge_expired_withdrawal_reasons")],
    ["로그인 기록", () => runPurgeRpc(admin, "purge_auth_audit_logs")],
  ];

  for (const [label, step] of steps) {
    try {
      const count = await step();
      if (count > 0) console.info(`[cleanup] ${label} ${count}건 파기`);
    } catch (error) {
      console.error(`[cleanup] ${label} 파기 실패`, error);
    }
  }
};
