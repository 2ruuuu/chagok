"use client";

import { unstable_rethrow } from "next/navigation";
import { useId, useState, useTransition } from "react";
import {
  FOCUS_CLASS,
  INPUT_CLASS,
  INPUT_ERROR_CLASS,
} from "@/app/admin/_constants";
import type { AdminMovie } from "@/app/admin/_data/tickets";
import Button from "@/components/button/Button";
import MoviePosterImage from "@/components/movie-poster-image/MoviePosterImage";
import { getActionErrorMessage } from "@/lib/action-error";
import { cn } from "@/lib/cn";
import {
  type MovieCandidate,
  pickTicketMovie,
  searchTicketMovies,
} from "../../actions";

interface MoviePickerProps {
  movie: AdminMovie | null;
  onPick: (movie: AdminMovie) => void;
  /** 티켓에 적힌 제목 (검색 칸에 미리 넣어 둠) */
  ticketTitle: string;
  /** 영화를 안 고르고 승인을 눌렀을 때 */
  error?: string;
}

/** 티켓의 영화. 못 찾았거나 틀렸으면 KOBIS에서 찾아 바꿈, 포스터가 없으면 TMDB 주소로 연결 */
const MoviePicker = ({
  movie,
  onPick,
  ticketTitle,
  error,
}: MoviePickerProps) => {
  const id = useId();
  const [searching, setSearching] = useState(movie === null);
  const [query, setQuery] = useState(ticketTitle);
  const [candidates, setCandidates] = useState<MovieCandidate[] | null>(null);
  /** 포스터를 못 찾아서 TMDB 주소를 받는 중인 영화 */
  const [posterless, setPosterless] = useState<MovieCandidate | null>(null);
  const [tmdb, setTmdb] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const run = (task: () => Promise<void>) => {
    setMessage(null);
    startTransition(async () => {
      try {
        await task();
      } catch (caught) {
        unstable_rethrow(caught);
        setMessage(getActionErrorMessage(caught));
      }
    });
  };

  const search = () =>
    run(async () => {
      const result = await searchTicketMovies(query);
      setPosterless(null);
      if (result.error !== null) {
        setMessage(result.error);
        return;
      }
      setCandidates(result.movies);
    });

  const pick = (candidate: MovieCandidate, tmdbValue: string) =>
    run(async () => {
      const result = await pickTicketMovie({
        kobisCode: candidate.kobisCode,
        tmdb: tmdbValue,
      });
      if (result.error !== null) {
        setMessage(result.error);
        return;
      }
      if (!result.movie) {
        setTmdb("");
        setPosterless(candidate);
        return;
      }
      onPick(result.movie);
      setPosterless(null);
      setCandidates(null);
      setSearching(false);
    });

  return (
    <div className="flex flex-col gap-3">
      <p className="text-label2">영화</p>
      {movie ? (
        <div className="flex items-start gap-3">
          <MoviePosterImage
            poster={movie.poster}
            sizes="56px"
            className="h-20 w-14 shrink-0 rounded-sm"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-label1 break-keep wrap-anywhere">
              {movie.title}
            </p>
            <p className="text-body3 text-label-alternative">
              {[
                movie.director,
                movie.productionYear && `${movie.productionYear}년 제작`,
                movie.releasedAt
                  ? `${movie.releasedAt.replaceAll("-", ".")} 개봉`
                  : "개봉일 없음",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="neutral"
            aria-expanded={searching}
            onClick={() => setSearching(!searching)}
          >
            {searching ? "닫기" : "바꾸기"}
          </Button>
        </div>
      ) : (
        <p
          className={cn(
            "text-body2",
            error ? "text-red-30" : "text-label-alternative",
          )}
          role={error ? "alert" : undefined}
        >
          {error ?? "영화를 못 찾은 티켓이에요. 제목으로 찾아서 골라 주세요."}
        </p>
      )}

      {searching && (
        <div className="flex flex-col gap-3 rounded-lg bg-fill-normal p-3">
          <div className="flex gap-2">
            <input
              type="search"
              aria-label="영화 제목"
              placeholder="영화 제목"
              value={query}
              maxLength={100}
              onChange={(event) => setQuery(event.target.value)}
              // 바깥 승인 폼이 보내지지 않게 (한글 조합 중 Enter는 빼고)
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                if (!event.nativeEvent.isComposing) search();
              }}
              className={cn(INPUT_CLASS, "h-10")}
            />
            <Button
              type="button"
              size="sm"
              variant={isPending ? "disable" : "neutral"}
              disabled={isPending}
              onClick={search}
            >
              찾기
            </Button>
          </div>

          {posterless ? (
            <div className="flex flex-col gap-2">
              <label
                htmlFor={`${id}-tmdb`}
                className="text-body2 break-keep text-label-neutral"
              >
                &quot;{posterless.title}&quot;의 포스터를 못 찾았어요.
                themoviedb.org에서 이 영화를 찾아 주소를 붙여 넣어 주세요.
              </label>
              <div className="flex gap-2">
                <input
                  id={`${id}-tmdb`}
                  inputMode="url"
                  placeholder="https://www.themoviedb.org/movie/…"
                  value={tmdb}
                  onChange={(event) => setTmdb(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    if (tmdb.trim()) pick(posterless, tmdb);
                  }}
                  className={cn(
                    INPUT_CLASS,
                    "h-10",
                    message && INPUT_ERROR_CLASS,
                  )}
                />
                <Button
                  type="button"
                  size="sm"
                  variant={isPending || !tmdb.trim() ? "disable" : "primary"}
                  disabled={isPending || !tmdb.trim()}
                  onClick={() => pick(posterless, tmdb)}
                >
                  연결
                </Button>
              </div>
            </div>
          ) : (
            candidates && (
              <ul className="flex max-h-80 flex-col overflow-y-auto">
                {candidates.length === 0 && (
                  <li className="py-2 text-body2 break-keep text-label-alternative">
                    찾은 영화가 없어요. 제목을 짧게 줄이거나 띄어쓰기 · 기호를
                    바꿔 보세요.
                  </li>
                )}
                {candidates.map((candidate) => (
                  <li key={candidate.kobisCode}>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => pick(candidate, "")}
                      className={cn(
                        "flex w-full cursor-pointer flex-col gap-0.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-fill-strong disabled:cursor-default disabled:opacity-50",
                        FOCUS_CLASS,
                        "focus-visible:-outline-offset-2",
                      )}
                    >
                      <span className="text-label2">{candidate.title}</span>
                      <span className="text-body3 text-label-alternative">
                        {[
                          candidate.englishTitle,
                          candidate.productionYear &&
                            `${candidate.productionYear}년 제작`,
                          candidate.releasedAt
                            ? `${candidate.releasedAt.replaceAll("-", ".")} 개봉`
                            : "개봉일 없음",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )
          )}
          {message && (
            <p role="alert" className="text-label3 text-red-30">
              {message}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default MoviePicker;
