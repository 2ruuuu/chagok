import type { ReviewSortValue } from "@/constants/review-sort";
import type { MovieRating, MovieReview } from "@/lib/movies/types";

/**
 * 실관람 리뷰 목데이터 60개 (화면 확인용).
 * 개발 서버(npm run dev)에서 get_movie_reviews · get_movie_rating 호출이 실패할 때만 대신 씀 (db push 전).
 * 배포(production)에서는 안 씀 -> 실패하면 "불러오지 못했어요". DB 반영 뒤 확인 끝나면 지워도 됨
 */
export const MOCK_REVIEWS_ENABLED = process.env.NODE_ENV === "development";

/** 목데이터 관람 리뷰 id 앞자리 (공감 저장을 건너뛸 때 구분) */
export const MOCK_REVIEW_ID_PREFIX = "00000000-0000-4000-8000-";

const NICKNAMES = [
  "이루",
  "필름덕후",
  "용아맥러",
  "팝콘",
  "주말극장",
  "심야상영",
];

const BODIES = [
  "111",
  "1111111111111111111111111222222222222222222222222222",
  "나나나나냐ㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑㅑ1111111111111111111111111111111111111111111111",
  "공감 1,814",
  "황정민 연기가 진짜 미쳤어요. 마지막 30분은 숨도 못 쉬고 봤네요.",
  "사운드가 압도적이라 꼭 특별관에서 보세요.\n일반관에서 봤으면 후회했을 듯.\n두 번째 관람 예정이에요.",
  "157분이 전혀 길게 느껴지지 않았어요. 초반엔 조금 느리다 싶었는데 중반부터 몰아치는 전개가 대단해요. 호포 마을 풍경을 담은 장면들이 오래 기억에 남을 것 같아요. 나홍진 감독 전작들 좋아했다면 무조건 보세요.",
  "기대가 너무 컸나 봐요. 그래도 볼 만은 했어요.",
  "스포 없이 말하자면, 엔딩 크레딧 끝까지 앉아 있으세요.",
  "별로였어요.",
];

const pad = (value: number) => String(value).padStart(12, "0");

/** 60개: 닉네임 · 본문 · 별점 · 공감 수를 돌려 가며 섞음, 최신이 앞 */
const MOCK_REVIEWS: MovieReview[] = Array.from({ length: 60 }, (_, index) => ({
  id: `${MOCK_REVIEW_ID_PREFIX}${pad(index + 1)}`,
  nickname: NICKNAMES[index % NICKNAMES.length] ?? "이루",
  avatarUrl: null,
  rating: 5 - (index % 5),
  body: BODIES[index % BODIES.length] ?? "",
  // 2026-12-12부터 하루씩 거슬러 올라감
  createdAt: new Date(Date.UTC(2026, 11, 12 - index)).toISOString(),
  likeCount: (index * 337) % 2000,
  liked: index % 4 === 1,
  fetchedAt: 0,
}));

/** get_movie_reviews와 같은 정렬 (같은 값이면 최신순) */
const compare = (sort: ReviewSortValue) => (a: MovieReview, b: MovieReview) => {
  const byLatest = b.createdAt.localeCompare(a.createdAt);
  if (sort === "likes") return b.likeCount - a.likeCount || byLatest;
  if (sort === "rating_desc") return b.rating - a.rating || byLatest;
  if (sort === "rating_asc") return a.rating - b.rating || byLatest;
  return byLatest;
};

export const getMockReviews = (
  sort: ReviewSortValue,
  limit: number,
  offset: number,
) =>
  [...MOCK_REVIEWS]
    .sort(compare(sort))
    .slice(offset, offset + limit)
    .map((review) => ({ ...review, fetchedAt: Date.now() }));

export const getMockRating = (): MovieRating => ({
  average:
    Math.round(
      (MOCK_REVIEWS.reduce((sum, review) => sum + review.rating, 0) /
        MOCK_REVIEWS.length) *
        10,
    ) / 10,
  count: MOCK_REVIEWS.length,
});
