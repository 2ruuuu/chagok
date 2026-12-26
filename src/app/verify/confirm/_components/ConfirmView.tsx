"use client";

import Image from "next/image";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import CircleCheckIcon from "@/assets/icons/circle-check-green.svg";
import Button from "@/components/button/Button";
import MiniCard from "@/components/mini-card/MiniCard";
import Toast from "@/components/toast/Toast";
import { getActionErrorMessage } from "@/lib/action-error";
import { cn } from "@/lib/cn";
import { handleRadioKeyDown } from "@/lib/radio-keys";
import InfoMismatchSheet from "../../_components/InfoMismatchSheet";
import { MovieMeta } from "../../_components/MovieSummary";
import VerifyHeader from "../../_components/VerifyHeader";
import VerifyStepGuard from "../../_components/VerifyStepGuard";
import { MOCK_TICKET_ID } from "../../_mocks/recognized";
import {
  type RecognizedTicket,
  useVerifyStore,
} from "../../_stores/useVerifyStore";
import { releaseTicket, requestTicketReview } from "../../actions";

const TOAST_DURATION_MS = 2000;
const SEAT_REQUIRED = "내 좌석을 골라 주세요.";

/**
 * 관람 정보 확인: 서버가 읽은 값을 보여주기만 함 (직접 수정 없음, ticket-verify.md).
 * 다르면 "정보가 다른가요?" 시트에서 다시 찍거나 확인을 요청.
 * 좌석이 여러 개면 내 좌석을 고르고(이미 인증된 좌석은 못 고름), 검수 대상이면 발급 대신 확인을 요청함.
 */
const ConfirmView = () => {
  const router = useRouter();
  const discard = useVerifyStore((state) => state.discard);
  const setSeat = useVerifyStore((state) => state.setSeat);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [requesting, startRequest] = useTransition();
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

  // 뒤로가기 · 다시 찍기: 인식 결과를 버리고 시작 화면으로
  // 임시 상태도 바로 풀어 줌 (기다리지 않음, 실패해도 30분 뒤 풀림)
  const backToStart = () => {
    const ticketId = useVerifyStore.getState().ticket?.ticketId;
    if (ticketId && ticketId !== MOCK_TICKET_ID) void releaseTicket(ticketId);
    discard();
    router.replace("/verify");
  };

  // 확인 요청(검수): 별점 · 리뷰 · 메모는 승인된 뒤에 씀. 성공하면 액션이 요청 완료 화면으로 보냄
  // reported: 자동 인증 티켓인데 "정보가 다른가요?"에서 요청함. 진행 상태는 요청 완료 화면에서 비움
  const requestReview = (ticket: RecognizedTicket, reported: boolean) => {
    setSheetOpen(false);
    if (ticket.ticketId === MOCK_TICKET_ID) {
      router.replace("/verify/requested");
      return;
    }
    startRequest(async () => {
      try {
        const result = await requestTicketReview({
          ticketId: ticket.ticketId,
          seat: ticket.seat || null,
          reported,
        });
        if (result?.error) showToast(result.error);
      } catch (error) {
        unstable_rethrow(error); // 성공하면 redirect가 에러로 옴
        showToast(getActionErrorMessage(error));
      }
    });
  };

  return (
    <VerifyStepGuard require="draft">
      {(ticket) => {
        const info = [
          [
            "관람 일시",
            `${ticket.watchedAt} (${ticket.weekday}) ${ticket.showtime}`,
          ],
          ["극장 · 상영관", `${ticket.theater} · ${ticket.screen}`],
        ];
        const hasSeatChoice = ticket.seats.length > 1;
        const seatChosen = ticket.seat !== "";
        const takenSeats = ticket.takenSeats ?? [];
        // 키보드 Tab이 멈출 좌석: 고른 것, 없으면 고를 수 있는 첫 좌석
        const openSeats = ticket.seats.filter(
          (seat) => !takenSeats.includes(seat),
        );
        const focusSeat = openSeats.includes(ticket.seat)
          ? ticket.seat
          : openSeats[0];
        // 좌석을 하나도 못 읽은 티켓(자유석 등)은 고를 게 없으니 그대로 확인 요청, 좌석은 검수에서 정함
        const seatMissing = ticket.needsReview && ticket.seats.length === 0;
        const canContinue = (seatChosen || seatMissing) && !requesting;
        const credits = [
          ["감독", ticket.director],
          ["출연", ticket.cast.join(", ")],
          ["등급", ticket.grade],
        ];

        return (
          <>
            <VerifyHeader onBack={backToStart} />
            <main className="flex flex-1 flex-col">
              <div className="mt-5 flex flex-col items-center gap-1 text-center">
                <h1 className="text-heading2 font-semibold text-static-white md:text-heading1">
                  관람 정보를 확인해 주세요.
                </h1>
                <p className="text-body2 text-neutral-10">
                  {ticket.needsReview
                    ? "아래 정보로 확인을 요청할까요?"
                    : "아래 정보로 카드를 발급할까요?"}
                </p>
              </div>

              <div className="mt-10 flex flex-col gap-5">
                <section className="flex min-h-45.75 gap-5 rounded-lg border border-line-normal bg-common-0/10 p-4.75">
                  <MiniCard
                    poster={ticket.poster}
                    sizes="100px"
                    className="h-35 w-25"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-0.5">
                    <div className="flex flex-col gap-1">
                      <h2 className="text-label1 text-static-white">
                        {ticket.title}
                      </h2>
                      <MovieMeta ticket={ticket} />
                    </div>
                    <dl className="flex flex-col gap-1 text-caption1">
                      {credits.map(([label, value]) => (
                        <div key={label} className="flex gap-2">
                          <dt className="shrink-0 text-neutral-15">{label}</dt>
                          <dd className="text-common-0">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </section>

                <dl className="rounded-lg border border-line-normal bg-common-0/10 p-4.75 text-caption1">
                  {info.map(([label, value]) => (
                    <div
                      key={label}
                      className="flex gap-10 border-b border-line-normal pb-1.75 not-first:pt-2"
                    >
                      <dt className="w-16 shrink-0 text-neutral-20">{label}</dt>
                      <dd className="text-neutral-5">{value}</dd>
                    </div>
                  ))}
                  <div className="flex gap-10 pt-2">
                    <dt
                      className={cn(
                        "w-16 shrink-0 text-neutral-20",
                        hasSeatChoice && "pt-2.5", // 첫 줄 칩(36) 가운데에 맞춤
                      )}
                    >
                      {hasSeatChoice ? "내 좌석" : "좌석"}
                    </dt>
                    <dd className="text-neutral-5">
                      {hasSeatChoice ? (
                        // TODO: 좌석 선택 시안 없음 (지금은 칩)
                        <div
                          role="radiogroup"
                          aria-label="내 좌석"
                          onKeyDown={handleRadioKeyDown}
                          className="flex flex-wrap gap-2"
                        >
                          {ticket.seats.map((seat) => {
                            const taken = takenSeats.includes(seat);
                            return (
                              // biome-ignore lint/a11y/useSemanticElements: 칩 모양 라디오라 button으로 만듦
                              <button
                                key={seat}
                                type="button"
                                role="radio"
                                aria-checked={ticket.seat === seat}
                                tabIndex={seat === focusSeat ? 0 : -1}
                                aria-label={
                                  taken
                                    ? `${seat}, 이미 인증된 좌석`
                                    : undefined
                                }
                                disabled={taken}
                                onClick={() => setSeat(seat)}
                                className={cn(
                                  "flex h-9 cursor-pointer items-center rounded-full border px-4 font-semibold outline-none focus-visible:outline-2 focus-visible:outline-primary-40",
                                  ticket.seat === seat
                                    ? "border-primary-40 bg-primary-40 text-static-white"
                                    : "border-line-normal text-neutral-10",
                                  taken &&
                                    "cursor-not-allowed text-neutral-40 line-through",
                                )}
                              >
                                {seat}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        ticket.seat || "직접 확인할 때 채워 드려요"
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              {ticket.needsReview ? (
                <p className="mt-6 text-center text-body2 text-neutral-10">
                  직접 확인 후 24시간 안에 카드를 발급해 드려요.
                </p>
              ) : (
                <p className="mt-6 flex items-center justify-center gap-1.5 text-body2 text-status-positive">
                  <Image src={CircleCheckIcon} alt="" aria-hidden />
                  티켓 정보를 인식했어요.
                </p>
              )}
              {hasSeatChoice && !seatChosen && (
                <p className="mt-1 text-center text-caption1 text-neutral-20">
                  {SEAT_REQUIRED}
                </p>
              )}
              {takenSeats.length > 0 && (
                <p className="mt-1 text-center text-caption1 text-neutral-20">
                  줄이 그어진 좌석은 이미 인증됐어요.
                </p>
              )}
            </main>

            <div className="mt-5 flex flex-col">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={sheetOpen}
                onClick={() => setSheetOpen(true)}
                className="flex h-12 cursor-pointer items-center justify-center text-label3 font-semibold text-neutral-30 underline outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
              >
                정보가 다른가요?
              </button>
              <Button
                type="button"
                variant={canContinue ? "primary" : "disable"}
                disabled={!canContinue}
                onClick={
                  ticket.needsReview
                    ? () => requestReview(ticket, false)
                    : () => router.push("/verify/rating")
                }
              >
                {ticket.needsReview ? "확인 요청하기" : "다음"}
              </Button>
            </div>

            <InfoMismatchSheet
              open={sheetOpen}
              onClose={() => setSheetOpen(false)}
              onRetake={backToStart}
              onRequestReview={() => {
                // 좌석을 골라야 요청할 수 있음 (서버도 같은 기준)
                if (hasSeatChoice && !seatChosen) {
                  setSheetOpen(false);
                  showToast(SEAT_REQUIRED);
                  return;
                }
                requestReview(ticket, !ticket.needsReview);
              }}
            />

            <Toast
              message={toastMessage}
              className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
            />
          </>
        );
      }}
    </VerifyStepGuard>
  );
};

export default ConfirmView;
