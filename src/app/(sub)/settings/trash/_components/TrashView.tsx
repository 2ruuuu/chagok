"use client";

import { unstable_rethrow } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import PageHeader from "@/components/page-header/PageHeader";
import Toast from "@/components/toast/Toast";
import { getActionErrorMessage } from "@/lib/action-error";
import type { TrashedCard } from "@/lib/cards/trash";
import { cn } from "@/lib/cn";
import { purgeCards, restoreCards } from "../actions";
import TrashItem from "./TrashItem";

const TOAST_DURATION_MS = 2000;
/** 다른 기기에서 먼저 처리했거나 30일이 지나 이미 휴지통에 없는 카드 */
const ALREADY_GONE = "이미 처리했거나 보관 기간이 지난 카드예요.";
const DIALOG_TITLE_ID = "purge-dialog-title";
const DIALOG_DESC_ID = "purge-dialog-desc";

interface TrashViewProps {
  initialCards: TrashedCard[];
}

/**
 * 휴지통 화면 (헤더 포함, 헤더 오른쪽 [선택] / [취소]가 이 화면 상태라서).
 * - 보통: 카드마다 [복구]
 * - 선택 모드: 줄을 눌러 고르고 [전체 선택], 아래 고정 [복구] [영구 삭제] (아무것도 안 고르면 둘 다 잠김)
 * - 영구 삭제는 확인 창, 끝나면 토스트 + 선택 모드 닫힘. 다 비면 빈 화면
 */
const TrashView = ({ initialCards }: TrashViewProps) => {
  const [cards, setCards] = useState(initialCards);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  // 영구 삭제 실패 안내: 토스트는 확인 창 뒤에 가려져서 창 안에
  const [purgeError, setPurgeError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = (message: string) => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(
      () => setToastMessage(null),
      TOAST_DURATION_MS,
    );
  };

  const exitSelecting = () => {
    setSelecting(false);
    setSelected(new Set());
  };

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected = cards.length > 0 && selected.size === cards.length;
  const toggleAll = () => {
    setSelected(
      allSelected ? new Set() : new Set(cards.map((card) => card.id)),
    );
  };

  const closeConfirm = () => {
    if (isPending) return;
    setPurgeError(null);
    setConfirmOpen(false);
  };

  /** 복구 · 영구 삭제 공통: 성공하면 목록에서 빼고 실제 처리한 장수로 토스트, 실패하면 onError */
  const run = (
    ids: string[],
    action: typeof restoreCards,
    doneMessage: (count: number) => string,
    onError: (message: string) => void,
  ) => {
    setBusyIds(new Set(ids));
    startTransition(async () => {
      try {
        const { error, count } = await action(ids);
        if (error) {
          onError(error);
          return;
        }
        const done = new Set(ids);
        setCards((current) => current.filter((card) => !done.has(card.id)));
        exitSelecting();
        setConfirmOpen(false);
        showToast(count > 0 ? doneMessage(count) : ALREADY_GONE);
      } catch (error) {
        unstable_rethrow(error); // 로그인이 풀렸으면 redirect가 에러로 옴
        onError(getActionErrorMessage(error));
      } finally {
        setBusyIds(new Set());
      }
    });
  };

  const restore = (ids: string[]) =>
    run(
      ids,
      restoreCards,
      (count) => `카드 ${count}장을 복구했어요`,
      showToast,
    );

  const purge = () => {
    setPurgeError(null);
    run(
      [...selected],
      purgeCards,
      (count) => `카드 ${count}장을 영구 삭제했어요`,
      setPurgeError,
    );
  };

  const hasSelection = selected.size > 0;

  return (
    <>
      <PageHeader
        title="휴지통"
        back={{ fallback: "/settings" }}
        right={
          cards.length > 0 && (
            <button
              type="button"
              onClick={() => (selecting ? exitSelecting() : setSelecting(true))}
              className="cursor-pointer rounded-xs text-label1 text-neutral-10 outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
            >
              {selecting ? "취소" : "선택"}
            </button>
          )
        }
      />

      {cards.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 text-center">
          <p className="text-body2 text-static-white md:text-body1">
            휴지통이 비어있어요.
          </p>
          <p className="text-body3 text-neutral-30 md:text-body2">
            삭제한 카드는 30일 동안 여기에 보관돼요.
          </p>
        </div>
      ) : (
        <>
          {/* 높이 고정: [전체 선택]이 나타나도 카드가 안 밀리게 */}
          <div className="mt-7.5 flex h-5 items-center justify-between gap-3">
            <p className="text-caption1 text-neutral-15 md:text-label2">
              삭제한 카드는 30일 후 완전히 삭제돼요.
            </p>
            {selecting && (
              <button
                type="button"
                onClick={toggleAll}
                className="shrink-0 cursor-pointer rounded-xs text-label2 text-static-white outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
              >
                {allSelected ? "선택 해제" : "전체 선택"}
              </button>
            )}
          </div>

          <ul className="mt-5 flex flex-col gap-4">
            {cards.map((card) => (
              <li key={card.id}>
                <TrashItem
                  card={card}
                  selecting={selecting}
                  selected={selected.has(card.id)}
                  onToggle={() => toggle(card.id)}
                  onRestore={() => restore([card.id])}
                  restoring={busyIds.has(card.id)}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      {selecting && (
        <>
          {/* 아래 고정 버튼에 마지막 카드가 가리지 않게 버튼 높이만큼 비움 */}
          <div aria-hidden className="h-24 shrink-0" />
          <div className="fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-background-alternative via-background-alternative/90 to-background-alternative/0 px-5 pt-6 pb-[max(2.75rem,env(safe-area-inset-bottom))]">
            {/* 폭은 (sub) 가운데 한 열 내용 폭과 같게: 모바일 390 · 태블릿 560 · 데스크톱 640 */}
            <div className="mx-auto flex max-w-97.5 gap-2.5 md:max-w-140 xl:max-w-160">
              <button
                type="button"
                disabled={!hasSelection || isPending}
                onClick={() => restore([...selected])}
                className="h-12 flex-1 cursor-pointer rounded-lg bg-cool-neutral-80/80 text-body1 font-semibold text-label-normal outline-none transition-colors hover:bg-cool-neutral-70 focus-visible:outline-2 focus-visible:outline-primary-40 disabled:cursor-default disabled:text-neutral-30 disabled:hover:bg-cool-neutral-80/80"
              >
                복구
              </button>
              <button
                type="button"
                disabled={!hasSelection || isPending}
                onClick={() => setConfirmOpen(true)}
                className={cn(
                  "h-12 flex-1 cursor-pointer rounded-lg text-body1 font-semibold outline-none transition-colors focus-visible:outline-2 focus-visible:outline-primary-40 disabled:cursor-default",
                  hasSelection
                    ? "bg-primary-50 text-common-0 hover:bg-primary-60"
                    : "bg-cool-neutral-80/80 text-neutral-30",
                )}
              >
                영구 삭제
              </button>
            </div>
          </div>
        </>
      )}

      <Dialog
        open={confirmOpen}
        onClose={closeConfirm}
        labelledBy={DIALOG_TITLE_ID}
        describedBy={DIALOG_DESC_ID}
      >
        <div className="text-center text-body2">
          <h2 id={DIALOG_TITLE_ID}>
            {selected.size > 1
              ? `카드 ${selected.size}장을 삭제할까요?`
              : "카드를 삭제할까요?"}
          </h2>
          <p id={DIALOG_DESC_ID}>
            삭제한 카드는 복구할 수 없어요.
            <br />
            관람 리뷰는 영화 상세에 남아요.
          </p>
          {purgeError && (
            <p role="alert" className="mt-2 text-label2 text-status-danger">
              {purgeError}
            </p>
          )}
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            type="button"
            variant="neutral"
            className="flex-1"
            disabled={isPending}
            onClick={closeConfirm}
          >
            취소
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={isPending}
            onClick={purge}
          >
            영구 삭제
          </Button>
        </div>
      </Dialog>

      <Toast
        message={toastMessage}
        className={cn(
          "fixed inset-x-0 z-50 flex justify-center px-5",
          selecting
            ? "bottom-[calc(6.5rem+env(safe-area-inset-bottom))]"
            : "bottom-[calc(2.5rem+env(safe-area-inset-bottom))]",
        )}
      />
    </>
  );
};

export default TrashView;
