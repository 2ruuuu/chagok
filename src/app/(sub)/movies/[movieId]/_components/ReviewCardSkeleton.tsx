/** 실관람 리뷰를 불러오는 동안 카드 자리 (시안의 빈 카드) */
const ReviewCardSkeleton = () => {
  return (
    <div
      aria-hidden
      className="h-33.5 rounded-lg border border-line-normal bg-common-0/4"
    />
  );
};

export default ReviewCardSkeleton;
