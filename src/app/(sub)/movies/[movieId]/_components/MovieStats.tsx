import Image from "next/image";
import StarRedIcon from "@/assets/icons/star-red.svg";
import { formatAudienceShort } from "@/lib/movies/format";
import type { MovieRating } from "@/lib/movies/types";

/** 모르는 값 (박스오피스 1~10위 밖, 관람평 없음) */
const EMPTY = "-";

interface MovieStatsProps {
  boxOfficeRank: number | null;
  audienceTotal: number | null;
  rating: MovieRating;
}

/** 박스 오피스 · 누적 관객 · 관람객 평점 3칸 상자 (칸 사이 세로줄) */
const MovieStats = ({
  boxOfficeRank,
  audienceTotal,
  rating,
}: MovieStatsProps) => {
  return (
    <dl className="grid grid-cols-3 divide-x divide-line-neutral rounded-xl border border-line-alternative bg-background-elevated-normal py-4 md:py-5">
      <div className="flex flex-col items-center gap-1">
        <dt className="text-caption1 text-label-alternative md:text-label2">
          박스 오피스
        </dt>
        <dd className="text-body1 font-semibold text-label-normal md:text-heading3">
          {boxOfficeRank ? `${boxOfficeRank}위` : EMPTY}
        </dd>
      </div>
      <div className="flex flex-col items-center gap-1">
        <dt className="text-caption1 text-label-alternative md:text-label2">
          누적 관객
        </dt>
        <dd className="text-body1 font-semibold text-label-normal md:text-heading3">
          {audienceTotal !== null ? formatAudienceShort(audienceTotal) : EMPTY}
        </dd>
      </div>
      <div className="flex flex-col items-center gap-1">
        <dt className="text-caption1 text-label-alternative md:text-label2">
          관람객 평점
        </dt>
        <dd className="flex items-center gap-1 text-body1 font-semibold text-label-normal md:text-heading3">
          {rating.average !== null ? (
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
