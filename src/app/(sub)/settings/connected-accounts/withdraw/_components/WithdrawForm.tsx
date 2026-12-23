"use client";

import Image from "next/image";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import CheckIcon from "@/assets/icons/check.svg";
import Button from "@/components/button/Button";
import { chipVariants } from "@/components/chip/chipVariants";
import FixedCta from "@/components/fixed-cta/FixedCta";
import { cn } from "@/lib/cn";
import {
  WITHDRAW_DETAIL_MAX_LENGTH,
  WITHDRAW_REASONS,
  type WithdrawFormValues,
} from "../schemas";
import WithdrawDialog from "./WithdrawDialog";

const RECORD_TITLE_ID = "withdraw-record-title";
const REASON_TITLE_ID = "withdraw-reason-title";
const REASON_HELP_ID = "withdraw-reason-help";

const SECTION_TITLE_CLASS =
  "text-body1 font-semibold text-neutral-15 md:text-heading3";

interface WithdrawFormProps {
  cardCount: number;
  /** 마지막 집계 순위, 아직 없으면 null */
  rank: number | null;
}

/**
 * 탈퇴 안내 + 이유(하나만, 다시 누르면 해제, '기타'는 글 칸) + 동의 체크.
 * 동의해야 [탈퇴하기]가 켜지고, 누르면 확인 창 (실제 탈퇴는 WithdrawDialog)
 */
const WithdrawForm = ({ cardCount, rank }: WithdrawFormProps) => {
  const { register, control, setValue, getValues, handleSubmit } =
    useForm<WithdrawFormValues>({
      defaultValues: { reason: null, detail: "", agreed: false },
    });
  const reason = useWatch({ control, name: "reason" });
  const detail = useWatch({ control, name: "detail" });
  const agreed = useWatch({ control, name: "agreed" });

  const [dialogOpen, setDialogOpen] = useState(false);

  const records = [
    { label: "모은 카드", value: `${cardCount}장` },
    { label: "카드 랭킹", value: rank === null ? "순위 없음" : `${rank}위` },
  ];

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit(() => setDialogOpen(true))}
        className="flex flex-1 flex-col pt-2.5 xl:pt-6"
      >
        <h2 className="text-body1 font-semibold text-label-normal md:text-heading3">
          탈퇴하기 전에 확인해 주세요
        </h2>
        <p className="mt-2 text-body2 break-keep text-neutral-20 md:text-body1">
          탈퇴하면 아래 기록이 모두 바로 삭제돼요.
          <br />
          같은 계정으로 다시 가입해도 되살릴 수 없어요.
          <br />
          이미 인증한 티켓은 다시 가입해도 인증되지 않을 수 있어요.
        </p>

        <section aria-labelledby={RECORD_TITLE_ID} className="mt-8">
          <h2 id={RECORD_TITLE_ID} className={SECTION_TITLE_CLASS}>
            사라지는 기록
          </h2>
          <dl className="mt-2.5">
            {records.map((record) => (
              <div
                key={record.label}
                className="flex h-12 items-center justify-between gap-3 border-x border-t border-line-normal bg-common-0/10 first:rounded-t-lg last:rounded-b-lg last:border-b px-3.75 text-body2 font-medium md:h-14 md:px-5 md:text-body1"
              >
                <dt className="text-label-normal">{record.label}</dt>
                <dd className="text-neutral-30">{record.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby={REASON_TITLE_ID} className="mt-8">
          <h2 id={REASON_TITLE_ID} className={SECTION_TITLE_CLASS}>
            탈퇴하는 이유 (선택)
          </h2>
          {/* 라디오는 고른 걸 다시 눌러 해제할 수 없어서 눌림 버튼(aria-pressed)으로 */}
          <div className="mt-2.5 flex flex-wrap gap-2">
            {WITHDRAW_REASONS.map((item) => {
              const selected = item.value === reason;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setValue("reason", selected ? null : item.value)
                  }
                  className={cn(
                    chipVariants({ selected }),
                    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {reason === "etc" && (
            <div className="relative mt-2.5 h-32 rounded-lg border border-line-normal bg-common-0/10 focus-within:border-neutral-30">
              {/* 아래 투명 테두리: 글이 길어져도 글자 수 자리까지 내려오지 않게 (padding은 글과 같이 스크롤됨) */}
              <textarea
                aria-label="탈퇴하는 이유 직접 쓰기"
                aria-describedby={REASON_HELP_ID}
                maxLength={WITHDRAW_DETAIL_MAX_LENGTH}
                placeholder="어떤 점이 아쉬웠나요? 이름이나 연락처는 적지 말아 주세요."
                {...register("detail")}
                className="size-full resize-none rounded-lg bg-transparent px-3.75 border-b-36 border-transparent pt-3.75 text-body2 text-label-normal outline-none placeholder:text-neutral-50 md:text-body1"
              />
              <p
                aria-hidden
                className="pointer-events-none absolute right-3.75 bottom-3.75 text-caption2 text-neutral-20"
              >
                {detail.length}/{WITHDRAW_DETAIL_MAX_LENGTH}
              </p>
            </div>
          )}
          <p
            id={REASON_HELP_ID}
            className="mt-2.5 px-1 text-caption1 text-neutral-40 md:text-label2"
          >
            더 나은 차곡을 만드는 데에만 쓸게요.
          </p>
        </section>

        {/* 줄 전체가 체크박스 라벨 (진짜 checkbox는 화면에서만 숨김) */}
        <label className="relative mt-8 flex cursor-pointer items-center gap-2.5 self-start rounded-xs px-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-primary-40">
          <input type="checkbox" {...register("agreed")} className="sr-only" />
          <span
            aria-hidden
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-sm border-[1.5px]",
              agreed ? "border-primary-40 bg-primary-40" : "border-neutral-50",
            )}
          >
            {/* TODO: 흰 체크 아이콘 받으면 교체 (휴지통과 같이 회색 check.svg를 흰색으로 바꿔 씀) */}
            {agreed && (
              <Image
                src={CheckIcon}
                alt=""
                className="size-5 brightness-0 invert"
              />
            )}
          </span>
          <span className="text-body2 break-keep text-neutral-10 md:text-body1">
            안내를 확인했고, 모든 기록이 삭제되는 것에 동의해요
          </span>
        </label>

        {/* 아래 고정 버튼에 마지막 칸이 가리지 않게 버튼 높이만큼 비움 */}
        <div aria-hidden className="h-28 shrink-0" />
        <FixedCta>
          <Button variant={agreed ? "primary" : "disable"} disabled={!agreed}>
            탈퇴하기
          </Button>
        </FixedCta>
      </form>

      <WithdrawDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        cardCount={cardCount}
        getValues={getValues}
      />
    </>
  );
};

export default WithdrawForm;
