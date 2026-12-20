"use client";

import { useRouter } from "next/navigation";
import Button from "@/components/button/Button";
import StarRating from "@/components/star-rating/StarRating";
import MovieSummary from "../../_components/MovieSummary";
import VerifyHeader from "../../_components/VerifyHeader";
import VerifyStepGuard from "../../_components/VerifyStepGuard";
import { useVerifyStore } from "../../_stores/useVerifyStore";

/** 별점: 1~5 정수. 고르기 전에는 [다음]이 꺼져 있음 */
const RatingView = () => {
  const router = useRouter();
  const rating = useVerifyStore((state) => state.rating);
  const setRating = useVerifyStore((state) => state.setRating);

  return (
    <VerifyStepGuard require="draft">
      {(ticket) => (
        <>
          <VerifyHeader />
          <main className="flex flex-1 flex-col">
            <MovieSummary ticket={ticket} />
            <div className="mt-10 flex flex-col items-center gap-1 text-center">
              <h1 className="text-heading2 font-semibold text-static-white md:text-heading1">
                이 영화는 어땠나요?
              </h1>
              <p id="rating-hint" className="text-body2 text-neutral-10">
                평점을 선택해 주세요.
              </p>
            </div>
            <StarRating
              value={rating}
              onChange={setRating}
              describedBy="rating-hint"
              className="mt-5 justify-center"
            />
          </main>

          <Button
            type="button"
            variant={rating > 0 ? "primary" : "disable"}
            disabled={rating === 0}
            className="mt-5"
            onClick={() => router.push("/verify/review")}
          >
            다음
          </Button>
        </>
      )}
    </VerifyStepGuard>
  );
};

export default RatingView;
