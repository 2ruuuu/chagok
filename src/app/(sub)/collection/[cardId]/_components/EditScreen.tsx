"use client";

import { type FormEventHandler, type ReactNode, useState } from "react";
import BottomCta from "@/components/bottom-cta/BottomCta";
import Button from "@/components/button/Button";
import MiniCard from "@/components/mini-card/MiniCard";
import PageHeader from "@/components/page-header/PageHeader";
import Toast from "@/components/toast/Toast";
import type { CollectionCard } from "@/lib/cards/my-cards";
import LeaveEditDialog from "./LeaveEditDialog";

/** [저장하기] 아래 여백: (sub) 레이아웃 pb-10(40) + 폼 pb-1(4) */
const EDIT_BOTTOM_SPACE = 44;

interface EditScreenProps {
  title: string;
  card: CollectionCard;
  /** 관람일 아래 (관람 리뷰 수정의 별점) */
  summary?: ReactNode;
  /** 글 상자 */
  children: ReactNode;
  /** 바꾼 내용이 있는지: 있으면 뒤로 갈 때 먼저 물어봄 */
  changed: boolean;
  /** false면 [저장하기]가 꺼짐 */
  canSubmit: boolean;
  /** 저장하는 중이면 뒤로가기를 막음 (저장됐는지 모른 채 나가지 않게) */
  isSaving: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onLeave: () => void;
  toastMessage: string | null;
}

/**
 * 관람 리뷰 · 나의 감상 수정 공통 틀: 헤더, 작은 카드 + 제목 · 관람일, 글 상자, [저장하기]
 * 반응형 (시안 없이 만든 것): (sub) 가운데 한 열, md부터 카드 · 글자 한 단계 크게,
 * 데스크톱은 [저장하기]를 화면 맨 아래 대신 글 상자 바로 아래에
 */
const EditScreen = ({
  title,
  card,
  summary,
  children,
  changed,
  canSubmit,
  isSaving,
  onSubmit,
  onLeave,
  toastMessage,
}: EditScreenProps) => {
  const [leaveOpen, setLeaveOpen] = useState(false);

  const handleBack = () => {
    if (isSaving) return;
    if (changed) {
      setLeaveOpen(true);
    } else {
      onLeave();
    }
  };

  return (
    <>
      <PageHeader title={title} back={{ onBack: handleBack }} />

      <form
        noValidate
        onSubmit={onSubmit}
        className="flex flex-1 flex-col pt-8 pb-1 xl:pb-0"
      >
        <div className="flex gap-5">
          <MiniCard
            poster={card.poster}
            tier={card.tier}
            format={card.format}
            theater={card.theater}
            sizes="(min-width: 768px) 80px, 60px"
            className="card-mini-shadow h-21 w-15 md:h-28 md:w-20"
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="truncate px-0.5 text-body2 font-medium text-neutral-30 md:text-body1">
              {card.title}
            </h2>
            <p className="mt-0.5 px-0.5 text-caption1 text-neutral-40 md:text-body2">
              {card.watchedAt} 관람
            </p>
            {summary}
          </div>
        </div>

        {children}

        {/* 키보드가 열리면 키보드 위로 올라감 (글 상자를 덮게 되는 작은 화면에서는 그대로) */}
        <BottomCta
          bottomSpace={EDIT_BOTTOM_SPACE}
          className="mt-auto pt-5 xl:mt-0 xl:pt-10"
        >
          <Button
            variant={canSubmit ? "primary" : "disable"}
            disabled={!canSubmit}
          >
            저장하기
          </Button>
        </BottomCta>
      </form>

      <LeaveEditDialog
        open={leaveOpen}
        onStay={() => setLeaveOpen(false)}
        onLeave={() => {
          setLeaveOpen(false);
          onLeave();
        }}
      />
      <Toast
        message={toastMessage}
        className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
      />
    </>
  );
};

export default EditScreen;
