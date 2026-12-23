import Image from "next/image";
import StarRedIcon from "@/assets/icons/star-red.svg";
import Avatar from "@/components/avatar/Avatar";
import type { MovieReview } from "@/lib/movies/types";
import ExpandableText from "./ExpandableText";
import LikeButton from "./LikeButton";

interface ReviewCardProps {
  review: MovieReview;
}

/**
 * 실관람 리뷰 카드: 사진 · 닉네임 / 별점, 본문(3줄 + 더보기 · 접기), 공감(왼쪽)
 * TODO: 누르면 리뷰 상세 (리뷰 상세 페이지 만들 때)
 */
const ReviewCard = ({ review }: ReviewCardProps) => {
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-line-normal bg-common-0/4 px-5 py-4 md:py-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar src={review.avatarUrl} size={32} className="size-8" />
          <p className="truncate text-label2 font-semibold text-label-normal md:text-label1">
            {review.nickname}
          </p>
        </div>
        <p className="flex shrink-0 items-center gap-0.75 text-label2 text-label-normal md:text-label1">
          <Image src={StarRedIcon} alt="" aria-hidden className="size-4" />
          <span className="sr-only">별점 </span>
          {review.rating.toFixed(1)}
        </p>
      </header>
      <ExpandableText className="text-body2 text-neutral-10 md:text-body1">
        {review.body}
      </ExpandableText>
      <LikeButton
        // 정렬이 바뀌어 같은 카드가 다시 그려질 때 서버 값으로 다시 시작
        key={`${review.liked}-${review.likeCount}`}
        reviewId={review.id}
        liked={review.liked}
        count={review.likeCount}
        fetchedAt={review.fetchedAt}
      />
    </article>
  );
};

export default ReviewCard;
