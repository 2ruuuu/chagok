import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { NotificationTarget } from "@/lib/notifications";
import { formatRelativeTime } from "@/lib/relative-time";
import ResumeTicketButton from "./ResumeTicketButton";

// 호버하면 배경을 살짝 밝게 (터치 기기는 Tailwind hover가 안 걸림)
const ROW_CLASS =
  "flex w-full gap-2 px-5 py-4 text-left transition-colors hover:bg-fill-normal";
const PRESSABLE_CLASS =
  "cursor-pointer outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-40";

interface NotificationItemProps {
  icon: StaticImageData;
  /** 종류 표시 (알림 · 공지사항) */
  label: string;
  text: string;
  createdAt: string;
  /** 누르면 갈 곳. 없으면 누를 수 없는 줄 */
  target?: NotificationTarget | null;
}

/** 알림 · 공지 목록 한 줄 (갈 곳이 있으면 줄 전체를 누를 수 있음) */
const NotificationItem = ({
  icon,
  label,
  text,
  createdAt,
  target,
}: NotificationItemProps) => {
  // 링크 · 버튼 안에도 들어가서 p 대신 span
  const content = (
    <>
      <Image src={icon} alt="" aria-hidden className="mt-px size-4 shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-caption1 text-label-alternative">{label}</span>
        <span className="text-body1 break-words text-label-normal">{text}</span>
        <time
          dateTime={createdAt}
          className="text-caption1 font-semibold text-label-neutral"
        >
          {formatRelativeTime(createdAt)}
        </time>
      </span>
    </>
  );

  return (
    <li>
      {target?.type === "link" && (
        <Link href={target.href} className={cn(ROW_CLASS, PRESSABLE_CLASS)}>
          {content}
        </Link>
      )}
      {target?.type === "resume" && (
        <ResumeTicketButton
          ticket={target.ticket}
          className={cn(ROW_CLASS, PRESSABLE_CLASS)}
        >
          {content}
        </ResumeTicketButton>
      )}
      {!target && <div className={ROW_CLASS}>{content}</div>}
    </li>
  );
};

export default NotificationItem;
