import { Suspense } from "react";
import PopularTitles from "./_components/PopularTitles";
import RecentSearches from "./_components/RecentSearches";
import SearchBar from "./_components/SearchBar";
import SearchResults, {
  SearchResultsSkeleton,
} from "./_components/SearchResults";

/**
 * 영화 검색 (홈 오른쪽 위 돋보기, 데스크톱은 상단 헤더 돋보기). (sub) 가운데 한 열 (모바일 430 · 태블릿 560 · 데스크톱 640)
 * - 검색어 없음: 최근 검색어(이 기기) · 인기 영화(어제 박스오피스)
 * - ?q=검색어: TMDB 제목 검색 결과 (누르면 영화 상세 /movies/[TMDB id])
 */
const SearchPage = async ({ searchParams }: PageProps<"/search">) => {
  const { q } = await searchParams;
  const query = (typeof q === "string" ? q : "").trim();

  return (
    <>
      <SearchBar query={query} />
      {query ? (
        // 검색어가 바뀔 때마다 결과 자리만 다시 로딩 (검색창은 그대로)
        <Suspense key={query} fallback={<SearchResultsSkeleton />}>
          <SearchResults query={query} />
        </Suspense>
      ) : (
        <div className="mt-6 flex flex-col gap-9">
          <RecentSearches />
          {/* 박스오피스가 늦어도 검색창 · 최근 검색어는 먼저 보이게 */}
          <Suspense>
            <PopularTitles />
          </Suspense>
        </div>
      )}
    </>
  );
};

export default SearchPage;
