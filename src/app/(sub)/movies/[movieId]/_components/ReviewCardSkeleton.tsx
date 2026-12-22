/** 실관람평을 불러오는 동안 카드 자리 (시안의 빈 카드) */
const ReviewCardSkeleton = () => {
  return (
    <div
      aria-hidden
      className="h-31 rounded-xl border border-line-alternative bg-background-elevated-alternative"
    />
  );
};

export default ReviewCardSkeleton;
