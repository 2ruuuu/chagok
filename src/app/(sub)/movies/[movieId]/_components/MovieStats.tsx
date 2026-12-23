import Image from "next/image";
import StarRedIcon from "@/assets/icons/star-red.svg";
import { formatAudienceShort } from "@/lib/movies/format";
import type { MovieRating } from "@/lib/movies/types";

/** 모르는 값 (박스오피스 1~10위 밖, 관람 리뷰 없음) */
const EMPTY = "-";

/** 한 칸. 세로줄은 글자 위아래보다 2씩 짧게 (시안) */
const CELL_CLASS =
  "relative flex flex-col items-center gap-1 not-first:before:absolute not-first:before:inset-y-0.5 not-first:before:left-0 not-first:before:border-l not-first:before:border-line-normal";

interface MovieStatsProps {
  boxOfficeRank: number | null;
  audienceTotal: number | null;
  /** 불러오기 실패면 null */
  rating: MovieRating | null;
}

/** 박스 오피스 · 누적 관객 · 관람객 평점 3칸 상자 (칸 사이 세로줄) */
const MovieStats = ({
  boxOfficeRank,
  audienceTotal,
  rating,
}: MovieStatsProps) => {
  return (
    <dl className="grid grid-cols-3 rounded-lg border border-line-normal bg-common-0/10 py-4.25 md:py-5">
      <div className={CELL_CLASS}>
        <dt className="text-caption1 text-neutral-30 md:text-label2">
          박스 오피스
        </dt>
        <dd className="text-body1 font-semibold text-label-normal md:text-heading3">
          {boxOfficeRank ? `${boxOfficeRank}위` : EMPTY}
        </dd>
      </div>
      <div className={CELL_CLASS}>
        <dt className="text-caption1 text-neutral-30 md:text-label2">
          누적 관객
        </dt>
        <dd className="text-body1 font-semibold text-label-normal md:text-heading3">
          {audienceTotal !== null ? formatAudienceShort(audienceTotal) : EMPTY}
        </dd>
      </div>
      <div className={CELL_CLASS}>
        <dt className="text-caption1 text-neutral-30 md:text-label2">
          관람객 평점
        </dt>
        <dd className="flex items-center gap-0.5 text-body1 font-semibold text-label-normal md:text-heading3">
          {rating && rating.average !== null ? (
            <>
              <Image src={StarRedIcon} alt="" aria-hidden className="size-4" />
              <span className="sr-only">별점 </span>
              {rating.average.toFixed(1)}
            </>
          ) : (
            EMPTY
          )}
        </dd>
      </div>
    </dl>
  );
};

export default MovieStats;
