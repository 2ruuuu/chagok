import { Fragment } from "react";
import type { Ticket } from "@/components/ticket-card/TicketCard";

interface TicketInfoProps {
  ticket: Pick<Ticket, "title" | "releasedAt" | "country" | "genres">;
}

/** 티켓 카드 아래 제목 + 개봉일 | 국가 | 장르 (홈 캐러셀, 카드 상세) */
const TicketInfo = ({ ticket }: TicketInfoProps) => {
  // 개봉일 · 국가 · 장르를 모르는 영화는 그 칸을 뺌 (구분선만 남지 않게)
  const meta = [
    ticket.releasedAt,
    ticket.country,
    ticket.genres.join(", "),
  ].filter(Boolean);

  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <p className="text-heading2 text-static-white">{ticket.title}</p>
      <p className="flex items-center gap-1.5 text-body2 text-neutral-15">
        {meta.map((text, i) => (
          <Fragment key={text}>
            {i > 0 && <span aria-hidden className="h-3 w-px bg-line-normal" />}
            <span>{text}</span>
          </Fragment>
        ))}
      </p>
    </div>
  );
};

export default TicketInfo;
