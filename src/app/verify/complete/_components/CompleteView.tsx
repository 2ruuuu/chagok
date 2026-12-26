"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/button/Button";
import ShareCardSheet from "@/components/share-card-sheet/ShareCardSheet";
import TicketCard from "@/components/ticket-card/TicketCard";
import Toast from "@/components/toast/Toast";
import { CARD_TIER_NAMES, cardTiersHref } from "@/constants/collection";
import { useCardImage } from "@/hooks/useCardImage";
import type { CardTier } from "@/lib/cards/tier";
import VerifyStepGuard from "../../_components/VerifyStepGuard";
import { useVerifyStore } from "../../_stores/useVerifyStore";

/**
 * 테두리 가이드로 가는 문구. 기본 카드에 "기본 등급이에요"라고 하면 축하 화면에서 김이 새서
 * 다음에 받을 수 있는 카드(특별관)를 알려줌
 */
const tierMessage = (tier: CardTier) =>
  tier === "standard"
    ? "특별관에서 보면 테두리가 달라져요"
    : `${CARD_TIER_NAMES[tier]} 카드예요`;

/**
 * 카드 발급 완료: 카드가 한 바퀴 기울며 홀로그램이 반짝이는 연출을 한 번 보여줌 (product.md).
 * 카드를 탭하면 뒷면(극장 · 일시 · 좌석 · 메모 · 인증번호)을 볼 수 있음 (카드 상세와 같음). 뒤로가기 버튼이 없음.
 * 이미지로 저장 · 공유하기: useCardImage (카드 상세와 같음). 이미지 공유가 안 되는 브라우저(데스크톱 등)는 공유하기를 숨기고 저장만
 * 카드 아래 [테두리 보기] -> /collection/tiers?tier=받은 등급 (push라 안내에서 뒤로가기 하면 이 화면으로 돌아옴)
 */
const CompleteView = () => {
  const router = useRouter();
  const review = useVerifyStore((state) => state.review);
  const memo = useVerifyStore((state) => state.memo);
  const cardId = useVerifyStore((state) => state.cardId);
  const [flipped, setFlipped] = useState(false);
  const certificateId = useVerifyStore(
    (state) => state.ticket?.certificateId ?? "",
  );
  const cardImage = useCardImage(cardId, certificateId);

  return (
    <VerifyStepGuard require="issued">
      {(ticket) => (
        <>
          {/* 배경: 포스터를 흐리게 */}
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
          >
            <Image
              src={ticket.poster}
              alt=""
              fill
              sizes="100vw"
              className="scale-125 object-cover blur-[20px]"
            />
            <div className="absolute inset-0 bg-neutral-90/50" />
          </div>

          {/* 높이 752보다 낮은 폰(갤럭시 S 크기 등)은 위 여백 · 카드를 줄여 아래 버튼까지 한 화면에 */}
          <main className="flex flex-1 flex-col items-center pt-17 max-md:[@media(max-height:47rem)]:pt-4">
            <div className="flex flex-col items-center gap-1 text-center">
              <div className="flex items-center gap-2.5">
                <span className="holo-border relative rounded-full bg-material-dimmer px-2 py-1 text-caption2 font-semibold backdrop-blur-[10px] before:p-0.5! text-static-white">
                  New
                </span>
                <h1 className="text-heading2 font-semibold text-static-white md:text-heading1">
                  카드가 발급되었어요.
                </h1>
              </div>
              <p className="text-body2 text-neutral-10">
                발급된 카드는 컬렉션에서 확인하실 수 있어요.
              </p>
            </div>
            <div className="mt-5">
              <TicketCard
                ticket={{ ...ticket, review, comment: memo || undefined }}
                flipped={flipped}
                onFlippedChange={setFlipped}
                intro
                className="max-md:[@media(max-height:47rem)]:w-70"
              />
            </div>
            {/* 카드 상세와 같은 안내 */}
            <p aria-hidden className="mt-2.5 text-label3 text-neutral-10">
              {flipped ? "다시 탭하면 앞면으로" : "탭하면 뒷면으로"}
            </p>
            {/* 등급 필드가 생기기 전에 저장된 진행 상태에는 tier가 없음 -> 기본 */}
            <Link
              href={cardTiersHref(ticket.tier ?? "standard")}
              className="mt-2 flex items-center gap-1.5 rounded-xs text-label3 outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
            >
              <span className="text-neutral-10">
                {tierMessage(ticket.tier ?? "standard")}
              </span>
              <span className="font-semibold text-static-white underline">
                테두리 보기
              </span>
            </Link>
          </main>

          <div className="flex flex-col">
            {cardImage.canShare ? (
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={cardImage.sheet.open}
                onClick={cardImage.openShare}
                className="flex h-12 cursor-pointer items-center justify-center text-label3 font-semibold text-static-white underline outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
              >
                공유하기
              </button>
            ) : (
              // 공유하기가 없어도 버튼 위치가 같게
              <div className="h-12" />
            )}
            <div className="flex gap-2.5">
              <Button
                type="button"
                variant={cardImage.busy ? "disable" : "secondary"}
                disabled={cardImage.busy}
                className="flex-1"
                onClick={cardImage.save}
              >
                이미지로 저장
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={() => router.replace("/collection")}
              >
                확인
              </Button>
            </div>
          </div>

          <ShareCardSheet {...cardImage.sheet} />
          <Toast
            message={cardImage.toastMessage}
            className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
          />
        </>
      )}
    </VerifyStepGuard>
  );
};

export default CompleteView;
