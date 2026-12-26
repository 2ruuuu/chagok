import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";
import { MAX_RATING } from "@/constants/review";
import { requireAdmin } from "@/lib/admin";
import { cn } from "@/lib/cn";
import ActionButton from "../_components/ActionButton";
import FilterLinks from "../_components/FilterLinks";
import MemberLink from "../_components/MemberLink";
import SearchForm from "../_components/SearchForm";
import { PANEL_CLASS } from "../_constants";
import { formatDateTime } from "../_data/format";
import { getReviews, REVIEW_PAGE_SIZE } from "../_data/reviews";
import { setReviewHidden } from "./actions";

const reviewsHref = (options: {
  hidden: boolean;
  q?: string;
  page?: number;
}) => {
  const params = new URLSearchParams();
  if (options.hidden) params.set("hidden", "1");
  if (options.q) params.set("q", options.q);
  if (options.page && options.page > 1) {
    params.set("page", String(options.page));
  }
  const query = params.toString();
  return query ? `/admin/reviews?${query}` : "/admin/reviews";
};

/** 영화 상세에 공개된 관람 리뷰. 부적절한 것을 가림 (지우지 않아서 되돌릴 수 있음) */
const AdminReviewsPage = async ({
  searchParams,
}: PageProps<"/admin/reviews">) => {
  await requireAdmin();
  const params = await searchParams;
  const hidden = params.hidden === "1";
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 50) : "";
  const page = Math.min(
    Math.max(Math.trunc(Number(params.page)) || 1, 1),
    9999,
  );
  const { reviews, total } = await getReviews({ hiddenOnly: hidden, q, page });
  const hasNext = page * REVIEW_PAGE_SIZE < total;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-heading1">리뷰</h1>
        <p className="mt-1 text-body2 break-keep text-label-alternative">
          가리면 영화 상세와 평점에서 빠져요. 쓴 사람의 나의 기록에는 그대로
          남고, 따로 알림은 가지 않아요.
        </p>
      </div>
      <FilterLinks
        label="리뷰 고르기"
        items={[
          {
            href: reviewsHref({ hidden: false, q }),
            label: "전체",
            selected: !hidden,
          },
          {
            href: reviewsHref({ hidden: true, q }),
            label: "가린 리뷰",
            selected: hidden,
          },
        ]}
      />
      <SearchForm
        action="/admin/reviews"
        label="리뷰 내용으로 찾기"
        placeholder="리뷰에 들어간 글자"
        defaultValue={q}
        hiddenFields={hidden ? { hidden: "1" } : {}}
      />
      {reviews.length === 0 ? (
        <p className="py-10 text-center text-body1 text-label-alternative">
          {q || page > 1
            ? "찾은 리뷰가 없어요."
            : hidden
              ? "가린 리뷰가 없어요."
              : "올라온 리뷰가 없어요."}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className={cn(PANEL_CLASS, "flex flex-col gap-3")}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body2 text-label-alternative">
                <span className="text-label2 text-label-normal">
                  {review.movieTitle}
                </span>
                <span>
                  별점 {review.rating}/{MAX_RATING}
                </span>
                <MemberLink userId={review.userId} nickname={review.nickname} />
                <span>{formatDateTime(review.createdAt)}</span>
                {review.hidden && (
                  <span className="rounded-sm bg-yellow-90 px-2 py-1 text-label3 text-yellow-20">
                    가림
                  </span>
                )}
              </div>
              <p className="text-body1 break-keep wrap-anywhere whitespace-pre-line">
                {review.body}
              </p>
              <ActionButton
                action={setReviewHidden.bind(null, review.id, !review.hidden)}
                label={review.hidden ? "다시 보이기" : "가리기"}
                confirm={
                  review.hidden
                    ? undefined
                    : {
                        title: "이 리뷰를 가릴까요?",
                        description:
                          "영화 상세에서 바로 사라져요. 나중에 다시 보이게 할 수 있어요.",
                      }
                }
              />
            </li>
          ))}
        </ul>
      )}
      {(page > 1 || hasNext) && (
        <nav aria-label="쪽 이동" className="flex gap-2">
          {page > 1 && (
            <Link
              href={reviewsHref({ hidden, q, page: page - 1 })}
              className={buttonVariants({ size: "sm", variant: "neutral" })}
            >
              이전
            </Link>
          )}
          {hasNext && (
            <Link
              href={reviewsHref({ hidden, q, page: page + 1 })}
              className={buttonVariants({ size: "sm", variant: "neutral" })}
            >
              다음
            </Link>
          )}
        </nav>
      )}
    </div>
  );
};

export default AdminReviewsPage;
