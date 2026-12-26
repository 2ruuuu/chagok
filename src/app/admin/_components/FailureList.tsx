import { formatRelativeTime } from "@/lib/relative-time";
import { FAILURE_LABELS, PANEL_CLASS } from "../_constants";
import type { RecognizeFailure } from "../_data/members";
import MemberLink from "./MemberLink";

interface FailureListProps {
  failures: RecognizeFailure[];
  /** 넘기면 줄마다 닉네임도 (여러 회원이 섞인 목록) */
  nicknames?: Map<string, string>;
}

/** 티켓이 안 읽힌 기록 (30일 동안 남음) */
const FailureList = ({ failures, nicknames }: FailureListProps) => {
  if (failures.length === 0) {
    return (
      <p className="text-body2 text-label-alternative">
        최근 30일 동안 안 읽힌 티켓이 없어요.
      </p>
    );
  }
  return (
    <ul className={`${PANEL_CLASS} flex flex-col gap-3`}>
      {failures.map((failure) => (
        <li
          key={failure.id}
          className="flex items-start justify-between gap-4 text-body2"
        >
          <span className="break-keep">
            {nicknames && (
              <>
                <MemberLink
                  userId={failure.userId}
                  nickname={nicknames.get(failure.userId)}
                />{" "}
                ·{" "}
              </>
            )}
            {FAILURE_LABELS[failure.reason] ?? failure.reason}
          </span>
          <span className="shrink-0 text-label-alternative">
            {formatRelativeTime(failure.createdAt)}
          </span>
        </li>
      ))}
    </ul>
  );
};

export default FailureList;
