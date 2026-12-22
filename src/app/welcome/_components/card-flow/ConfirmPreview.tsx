import Image from "next/image";
import { MovieMeta } from "@/app/verify/_components/MovieSummary";
import VerifyHeader from "@/app/verify/_components/VerifyHeader";
import type { RecognizedTicket } from "@/app/verify/_stores/useVerifyStore";
import CircleCheckIcon from "@/assets/icons/circle-check-green.svg";
import Button from "@/components/button/Button";
import MiniCard from "@/components/mini-card/MiniCard";
import PhoneScreen from "./PhoneScreen";

interface ConfirmPreviewProps {
  ticket: RecognizedTicket;
}

/**
 * 2단계 관람 정보 확인하기: /verify/confirm (ConfirmView) 모바일 모양, 좌석 하나 · 바로 발급되는 티켓.
 * 헤더 · 포스터 카드 · 영화 정보 줄(MovieMeta) · 버튼은 같은 컴포넌트, 칸 모양 · 문구도 같음
 */
const ConfirmPreview = ({ ticket }: ConfirmPreviewProps) => {
  const credits = [
    ["감독", ticket.director],
    ["출연", ticket.cast.join(", ")],
    ["등급", ticket.grade],
  ];
  const info = [
    ["관람 일시", `${ticket.watchedAt} (${ticket.weekday}) ${ticket.showtime}`],
    ["극장 · 상영관", `${ticket.theater} · ${ticket.screen}`],
    ["좌석", ticket.seat],
  ];

  return (
    <PhoneScreen>
      <div className="flex flex-1 flex-col px-5 pb-11">
        <VerifyHeader />
        <div className="flex flex-1 flex-col">
          <div className="mt-5 flex flex-col items-center gap-1 text-center">
            <p className="text-heading2 font-semibold text-static-white">
              관람 정보를 확인해 주세요.
            </p>
            <p className="text-body2 text-neutral-10">
              아래 정보로 카드를 발급할까요?
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-5">
            <div className="flex gap-5 rounded-lg border border-line-normal bg-common-0/10 p-5">
              <MiniCard
                poster={ticket.poster}
                sizes="100px"
                className="h-35 w-25"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-0.5">
                <div className="flex flex-col gap-1">
                  <p className="text-label1 text-static-white">
                    {ticket.title}
                  </p>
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
            </div>

            <dl className="divide-y divide-line-normal rounded-lg border border-line-normal bg-common-0/10 p-5 text-caption1">
              {info.map(([label, value]) => (
                <div
                  key={label}
                  className="flex gap-10 py-2 first:pt-0 last:pb-0"
                >
                  <dt className="w-16 shrink-0 text-neutral-20">{label}</dt>
                  <dd className="text-neutral-5">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-body2 text-status-positive">
            <Image src={CircleCheckIcon} alt="" />
            티켓 정보를 인식했어요.
          </p>
        </div>

        <div className="mt-5 flex flex-col">
          <span className="flex h-12 items-center justify-center text-label3 font-semibold text-neutral-30 underline">
            정보가 다른가요?
          </span>
          <Button type="button">다음</Button>
        </div>
      </div>
    </PhoneScreen>
  );
};

export default ConfirmPreview;
