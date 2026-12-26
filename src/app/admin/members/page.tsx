import { DAILY_RECOGNIZE_LIMIT } from "@/app/verify/_constants";
import { requireAdmin } from "@/lib/admin";
import { formatDate, formatRelativeTime } from "@/lib/relative-time";
import ActionButton from "../_components/ActionButton";
import FailureList from "../_components/FailureList";
import MemberLink from "../_components/MemberLink";
import SearchForm from "../_components/SearchForm";
import { PANEL_CLASS } from "../_constants";
import { getBlockedMembers, searchMembers } from "../_data/members";
import { releaseTicket, resetQuota } from "./actions";

const EMPTY_CLASS = "text-body2 text-label-alternative";
const ROW_CLASS = `${PANEL_CLASS} flex flex-wrap items-center justify-between gap-3`;

/** 막힌 회원: 닉네임으로 찾기 + 지금 막혀 있는 회원 목록 */
const AdminMembersPage = async ({
  searchParams,
}: PageProps<"/admin/members">) => {
  await requireAdmin();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const [found, blocked] = await Promise.all([
    query ? searchMembers(query) : null,
    getBlockedMembers(),
  ]);
  const { limitedIds, holdingTickets, failures, nicknames } = blocked;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-heading1">막힌 회원</h1>
          <p className="mt-1 text-body2 break-keep text-label-alternative">
            티켓이 안 된다는 문의가 오면 닉네임으로 찾아보세요. 왜 안 됐는지
            보이고, 바로 풀어 줄 수 있어요.
          </p>
        </div>
        <SearchForm
          action="/admin/members"
          label="닉네임으로 찾기"
          placeholder="닉네임"
          defaultValue={query}
        />
        {found &&
          (found.length === 0 ? (
            <p className={EMPTY_CLASS}>
              &quot;{query}&quot;(이)가 들어간 닉네임이 없어요.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {found.map((member) => (
                <li key={member.id} className={ROW_CLASS}>
                  <span className="text-body1">
                    <MemberLink userId={member.id} nickname={member.nickname} />
                  </span>
                  <span className="text-body2 text-label-alternative">
                    {formatDate(member.joinedAt)} 가입
                  </span>
                </li>
              ))}
            </ul>
          ))}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-heading3">
          오늘 {DAILY_RECOGNIZE_LIMIT}번을 다 쓴 회원
        </h2>
        {limitedIds.length === 0 ? (
          <p className={EMPTY_CLASS}>없어요.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {limitedIds.map((userId) => (
              <li key={userId} className={ROW_CLASS}>
                <span className="text-body1">
                  <MemberLink
                    userId={userId}
                    nickname={nicknames.get(userId)}
                  />
                </span>
                <ActionButton
                  action={resetQuota.bind(null, userId)}
                  label="횟수 초기화"
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-heading3">인증하다 만 티켓</h2>
          <p className="mt-1 text-body2 break-keep text-label-alternative">
            다른 사람이 같은 티켓을 인증하지 못하게 잡혀 있어요. 30분이 지나면
            저절로 풀려요.
          </p>
        </div>
        {holdingTickets.length === 0 ? (
          <p className={EMPTY_CLASS}>없어요.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {holdingTickets.map((ticket) => (
              <li key={ticket.id} className={ROW_CLASS}>
                <span className="text-body1 break-keep">
                  {ticket.movie?.title ?? ticket.movieTitle ?? "제목 모름"}
                  <span className="text-body2 text-label-alternative">
                    {" "}
                    ·{" "}
                    <MemberLink
                      userId={ticket.userId}
                      nickname={ticket.userId && nicknames.get(ticket.userId)}
                    />{" "}
                    · {formatRelativeTime(ticket.createdAt)}
                  </span>
                </span>
                <ActionButton
                  action={releaseTicket.bind(null, ticket.id)}
                  label="티켓 풀기"
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-heading3">최근에 안 읽힌 티켓</h2>
        <FailureList failures={failures} nicknames={nicknames} />
      </section>
    </div>
  );
};

export default AdminMembersPage;
