import { getMyCards } from "@/lib/cards/my-cards";
import { cn } from "@/lib/cn";
import { getPopularMovies, getUpcomingMovies } from "@/lib/movies/home";
import { getHasUnreadNotifications } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";
import CollectedCardInMonth from "./_components/CollectedCardInMonth";
import MyCardList from "./_components/MyCardList";
import PendingTickets from "./_components/PendingTickets";
import PopularMovies from "./_components/PopularMovies";
import UpcomingMovies from "./_components/UpcomingMovies";
import { buildHomeCards } from "./_data/home-cards";
import { getPendingTickets } from "./_data/pending-tickets";

const HomePage = async () => {
  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  // 로그인 없이 둘러보는 중이면(product.md) 내 정보는 조회하지 않고 로그인 안내 + 영화 섹션만
  // 내 정보(프로필 · 검수 대상 티켓 · 내 카드)와 영화 데이터(외부 API 캐시)를 한꺼번에 불러옴
  const [mine, popularMovies, upcomingMovies, hasUnreadNotifications] =
    await Promise.all([
      userId
        ? Promise.all([
            supabase
              .from("profiles")
              .select("nickname")
              .eq("id", userId)
              .maybeSingle(),
            getPendingTickets(supabase, userId),
            getMyCards(supabase, userId),
          ])
        : null,
      getPopularMovies(),
      getUpcomingMovies(),
      getHasUnreadNotifications(),
    ]);

  const [profile, pendingTickets, myCards] = mine ?? [null, [], []];
  // 잠깐 실패한 걸 닉네임이 없는 것처럼("안녕하세요!") 보이지 않게 에러 화면으로
  if (profile?.error) {
    throw new Error(`프로필 조회 실패: ${profile.error.message}`);
  }
  const nickname = profile?.data?.nickname ?? null;
  const { totalCount, carouselCards, monthlyCollection } =
    buildHomeCards(myCards);

  return (
    <div>
      <MyCardList
        isLoggedIn={Boolean(userId)}
        nickname={nickname}
        cardCount={totalCount}
        cards={carouselCards}
        hasUnreadNotifications={hasUnreadNotifications}
      />
      <PendingTickets tickets={pendingTickets} />
      {/* 데스크톱(xl): 왼쪽 이번 달 카드(360, 따라 내려옴) · 오른쪽 영화 섹션 2단. 그 아래 폭 · 비로그인은 한 줄 */}
      <div
        className={cn(
          "xl:mt-10",
          userId &&
            "xl:grid xl:grid-cols-[22.5rem_minmax(0,1fr)] xl:items-start xl:gap-10",
        )}
      >
        {userId && (
          <CollectedCardInMonth
            collection={monthlyCollection}
            hasCards={totalCount > 0}
          />
        )}
        <div>
          <PopularMovies movies={popularMovies} />
          <UpcomingMovies movies={upcomingMovies} />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
