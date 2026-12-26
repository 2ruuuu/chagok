"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ThreeDotIcon from "@/assets/icons/three-dot.svg";
import CloseIcon from "@/assets/icons/X.svg";
import Button from "@/components/button/Button";
import ShareCardSheet from "@/components/share-card-sheet/ShareCardSheet";
import TicketCard from "@/components/ticket-card/TicketCard";
import TicketInfo from "@/components/ticket-info/TicketInfo";
import Toast from "@/components/toast/Toast";
import { useCardImage } from "@/hooks/useCardImage";
import { useMediaQuery, XL_QUERY } from "@/hooks/useMediaQuery";
import { takeEditToast } from "@/lib/cards/edit-toast";
import type { CollectionCard } from "@/lib/cards/my-cards";
import CardMenuSheet, { CARD_MENU_ID } from "./CardMenuSheet";
import DeleteCardDialog from "./DeleteCardDialog";

const TOAST_DURATION_MS = 2000;

interface CardDetailProps {
  card: CollectionCard;
}

/** 카드 상세: 탭해서 앞/뒷면 뒤집기, ⋮ 메뉴(데스크톱은 드롭다운), 컬렉션으로 돌아가기 */
const CardDetail = ({ card }: CardDetailProps) => {
  const router = useRouter();
  const [flipped, setFlipped] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // ⋮ 메뉴: 데스크톱(xl)은 버튼 아래 드롭다운, 그 외는 바텀시트
  const isDesktop = useMediaQuery(XL_QUERY);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // 컬렉션에서 들어왔으면 뒤로가기(연도 탭 · 정렬 유지), 링크로 바로 들어왔으면 컬렉션으로
  const closeToCollection = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.replace("/collection");
    }
  };

  // 이미지로 저장 · 공유하기 (발급 완료 화면과 같음)
  const cardImage = useCardImage(card.id, card.certificateId);

  // 관람 리뷰 · 메모를 저장하고 돌아왔으면 안내
  const [editMessage, setEditMessage] = useState<string | null>(null);
  useEffect(() => {
    const message = takeEditToast(card.id);
    if (message) setEditMessage(message);
  }, [card.id]);
  useEffect(() => {
    if (!editMessage) return;
    const timer = setTimeout(() => setEditMessage(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [editMessage]);

  return (
    <>
      <header className="flex h-12 items-center justify-between">
        <button
          type="button"
          aria-label="닫기"
          onClick={closeToCollection}
          className="-ml-1 flex size-8 cursor-pointer items-center justify-center outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
        >
          <Image src={CloseIcon} alt="" aria-hidden className="size-6" />
        </button>
        <div ref={menuContainerRef} className="relative">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label="카드 메뉴"
            aria-haspopup={isDesktop ? "menu" : "dialog"}
            aria-expanded={menuOpen}
            aria-controls={menuOpen && isDesktop ? CARD_MENU_ID : undefined}
            onClick={() => setMenuOpen((value) => !value)}
            className="-mr-1 flex size-8 cursor-pointer items-center justify-center outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
          >
            <Image src={ThreeDotIcon} alt="" aria-hidden className="size-6" />
          </button>
          <CardMenuSheet
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            onEditReview={() => {
              setMenuOpen(false);
              router.push(`/collection/${card.id}/review`);
            }}
            onEditMemo={() => {
              setMenuOpen(false);
              router.push(`/collection/${card.id}/memo`);
            }}
            onSaveImage={() => {
              setMenuOpen(false);
              cardImage.save();
            }}
            onShare={
              cardImage.canShare
                ? () => {
                    setMenuOpen(false);
                    cardImage.openShare();
                  }
                : undefined
            }
            onDelete={() => {
              setMenuOpen(false);
              // 누른 메뉴 항목은 곧 사라짐 -> 창을 닫으면 메뉴 버튼으로 돌아오게 먼저 옮겨 둠
              menuButtonRef.current?.focus();
              setDeleteOpen(true);
            }}
            isDesktop={isDesktop}
            containerRef={menuContainerRef}
            triggerRef={menuButtonRef}
          />
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center">
        <p aria-hidden className="mt-4 text-body2 text-neutral-60">
          {flipped ? "다시 탭하면 앞면으로" : "탭하면 뒷면으로"}
        </p>
        <div className="mt-10 flex flex-col items-center gap-5">
          <TicketCard
            ticket={card}
            flipped={flipped}
            onFlippedChange={setFlipped}
            compact
          />
          <TicketInfo ticket={card} />
        </div>
      </main>

      <div className="flex gap-2.5 pt-8 pb-[max(2.75rem,env(safe-area-inset-bottom))]">
        <Button
          type="button"
          variant={cardImage.busy ? "disable" : "secondary"}
          disabled={cardImage.busy}
          className="flex-1"
          onClick={cardImage.save}
        >
          이미지로 저장
        </Button>
        <Button type="button" className="flex-1" onClick={closeToCollection}>
          확인
        </Button>
      </div>

      <DeleteCardDialog
        cardId={card.id}
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
      />
      <ShareCardSheet {...cardImage.sheet} />
      <Toast
        message={cardImage.toastMessage ?? editMessage}
        className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
      />
    </>
  );
};

export default CardDetail;
