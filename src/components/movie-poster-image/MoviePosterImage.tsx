"use client";

import Image from "next/image";
import { useState } from "react";
import NoPosterIcon from "@/assets/icons/no-poster.svg";
import { cn } from "@/lib/cn";
import type { MoviePoster } from "@/lib/movies/types";

interface MoviePosterImageProps {
  poster: MoviePoster;
  /** 포스터가 영화 이름을 대신할 때만 (옆에 제목 글자가 없을 때) */
  alt?: string;
  /** next/image sizes (fill이라 화면에 보이는 폭) */
  sizes: string;
  className?: string;
}

/** 홈 영화 포스터. 크기는 감싸는 className으로, 포스터가 없거나 못 불러오면 회색 칸 + 포스터 없음 아이콘 */
const MoviePosterImage = ({
  poster,
  alt = "",
  sizes,
  className,
}: MoviePosterImageProps) => {
  // 불러오다 실패한 포스터 (다른 포스터로 바뀌면 다시 시도)
  const [failedPoster, setFailedPoster] = useState<MoviePoster>(null);
  const showPoster = poster !== null && poster !== failedPoster;

  return (
    <span
      className={cn("relative block overflow-hidden bg-neutral-80", className)}
      aria-hidden={alt ? undefined : true}
    >
      {showPoster ? (
        <Image
          src={poster}
          alt={alt}
          fill
          sizes={sizes}
          placeholder={typeof poster === "string" ? "empty" : "blur"}
          onError={() => setFailedPoster(poster)}
          className="object-cover"
        />
      ) : (
        <span className="flex size-full items-center justify-center">
          <Image src={NoPosterIcon} alt="" aria-hidden className="size-7" />
          {/* 포스터를 못 불러왔을 때도 영화 이름은 읽히게 */}
          {alt && <span className="sr-only">{alt}</span>}
        </span>
      )}
    </span>
  );
};

export default MoviePosterImage;
