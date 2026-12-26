"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { unstable_rethrow } from "next/navigation";
import { type ReactNode, useId, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  CHAIN_OPTIONS,
  INPUT_CLASS,
  INPUT_ERROR_CLASS,
} from "@/app/admin/_constants";
import { toDateTimeInput } from "@/app/admin/_data/format";
import type { AdminMovie, AdminTicket } from "@/app/admin/_data/tickets";
import Button from "@/components/button/Button";
import { chipVariants } from "@/components/chip/chipVariants";
import { CARD_TIER_NAMES } from "@/constants/collection";
import { CLOSED_THEATERS, THEATERS } from "@/constants/theaters";
import { REJECT_REASONS } from "@/constants/ticket-review";
import { getActionErrorMessage } from "@/lib/action-error";
import { cardTier } from "@/lib/cards/tier";
import { cn } from "@/lib/cn";
import { type Chain, isAutoChain } from "@/lib/ticket/normalize";
import { approveTicket, rejectTicket } from "../../actions";
import {
  type ApproveInput,
  type ApproveOutput,
  approveSchema,
  resolveTheater,
} from "../../schemas";
import MoviePicker from "./MoviePicker";
import ReasonButton from "./ReasonButton";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}

const Field = ({ id, label, error, hint, children }: FieldProps) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-label2">
      {label}
    </label>
    {children}
    {error ? (
      <p id={`${id}-note`} role="alert" className="text-label3 text-red-30">
        {error}
      </p>
    ) : (
      hint && (
        <p
          id={`${id}-note`}
          className="text-body3 break-keep text-label-alternative"
        >
          {hint}
        </p>
      )
    )}
  </div>
);

interface ReviewFormProps {
  ticket: AdminTicket;
}

/**
 * 검수 폼: 인식한 값이 채워져 있고, 사진과 다른 칸만 고쳐서 승인하거나 이유를 골라 반려.
 * 끝나면 다음 티켓으로 넘어감 (서버 액션이 redirect)
 */
const ReviewForm = ({ ticket }: ReviewFormProps) => {
  const id = useId();
  const [movie, setMovie] = useState<AdminMovie | null>(ticket.movie);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // redirect가 끝날 때까지 버튼을 잠가 둠 (isSubmitting은 화면이 바뀌기 전에 풀림)
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<ApproveInput, unknown, ApproveOutput>({
    resolver: zodResolver(approveSchema),
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      ticketId: ticket.id,
      movieId: ticket.movie?.id ?? "",
      chain: ticket.chain ?? undefined,
      theater: ticket.theater ?? "",
      allowUnlisted: false,
      screen: ticket.screen ?? "",
      screenedAt: toDateTimeInput(ticket.screenedAt),
      seat: ticket.seat ?? (ticket.seats.length === 1 ? ticket.seats[0] : ""),
    },
  });

  const chain: Chain | undefined = useWatch({ control, name: "chain" });
  const theater = useWatch({ control, name: "theater" });
  const screen = useWatch({ control, name: "screen" });
  const seat = useWatch({ control, name: "seat" });

  const resolved =
    chain && theater.trim() ? resolveTheater(chain, theater) : null;
  const theaterNames =
    chain && isAutoChain(chain)
      ? [...THEATERS[chain], ...CLOSED_THEATERS[chain]]
      : [];
  const { tier, format } = cardTier({
    chain: chain ?? null,
    theater: resolved?.name ?? null,
    screen,
  });

  const onSubmit = (values: ApproveOutput) => {
    setSubmitError(null);
    startTransition(async () => {
      try {
        const { error } = await approveTicket(values);
        setSubmitError(error);
      } catch (caught) {
        unstable_rethrow(caught);
        setSubmitError(getActionErrorMessage(caught));
      }
    });
  };

  const inputClass = (hasError: boolean) =>
    cn(INPUT_CLASS, hasError && INPUT_ERROR_CLASS);

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <MoviePicker
        movie={movie}
        ticketTitle={ticket.movieTitle ?? ""}
        error={errors.movieId?.message}
        onPick={(picked) => {
          setMovie(picked);
          setValue("movieId", picked.id);
          clearErrors("movieId");
        }}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <Field
          id={`${id}-chain`}
          label="극장 체인"
          error={errors.chain?.message}
        >
          <select
            id={`${id}-chain`}
            aria-invalid={errors.chain ? true : undefined}
            aria-describedby={errors.chain ? `${id}-chain-note` : undefined}
            {...register("chain", {
              onChange: () => clearErrors(["chain", "theater"]),
            })}
            className={inputClass(Boolean(errors.chain))}
          >
            <option value="">고르기</option>
            {CHAIN_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id={`${id}-theater`}
          label={chain === "etc" ? "극장 이름" : "지점"}
          error={errors.theater?.message}
          hint={
            resolved &&
            (resolved.unlisted
              ? "지점 목록에 없어요. 오타인지 먼저 봐 주세요."
              : `"${resolved.name}"(으)로 저장돼요.`)
          }
        >
          <input
            id={`${id}-theater`}
            list={`${id}-theaters`}
            autoComplete="off"
            aria-invalid={errors.theater ? true : undefined}
            aria-describedby={`${id}-theater-note`}
            {...register("theater", {
              onChange: () => clearErrors("theater"),
            })}
            className={inputClass(Boolean(errors.theater))}
          />
          <datalist id={`${id}-theaters`}>
            {theaterNames.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </Field>

        {resolved?.unlisted && (
          <label className="flex cursor-pointer items-start gap-2 rounded-lg bg-fill-normal p-3 text-body2 break-keep md:col-span-2">
            <input
              type="checkbox"
              {...register("allowUnlisted", {
                onChange: () => clearErrors("theater"),
              })}
              className="mt-0.5 size-4 shrink-0 accent-primary-50"
            />
            <span>
              실제로 있거나 있었던 지점이에요. &quot;{resolved.name}&quot;(으)로
              승인할게요. (목록에 추가하기 전까지 이 지점 티켓은 계속 검수로
              와요)
            </span>
          </label>
        )}

        <Field
          id={`${id}-screened-at`}
          label="상영 날짜와 시각"
          error={errors.screenedAt?.message}
        >
          <input
            id={`${id}-screened-at`}
            type="datetime-local"
            aria-invalid={errors.screenedAt ? true : undefined}
            aria-describedby={
              errors.screenedAt ? `${id}-screened-at-note` : undefined
            }
            {...register("screenedAt", {
              onChange: () => clearErrors("screenedAt"),
            })}
            className={inputClass(Boolean(errors.screenedAt))}
          />
        </Field>

        <Field
          id={`${id}-screen`}
          label="상영관"
          error={errors.screen?.message}
          hint={`카드 등급: ${CARD_TIER_NAMES[tier]} (${format})`}
        >
          <input
            id={`${id}-screen`}
            autoComplete="off"
            aria-invalid={errors.screen ? true : undefined}
            aria-describedby={`${id}-screen-note`}
            {...register("screen", { onChange: () => clearErrors("screen") })}
            className={inputClass(Boolean(errors.screen))}
          />
        </Field>

        <div className="flex flex-col gap-2 md:col-span-2">
          <Field
            id={`${id}-seat`}
            label="좌석"
            error={errors.seat?.message}
            hint="하나만 적어요 (예: E10). 자유석이면 '자유석', 같은 회차에 이미 있으면 '자유석2'처럼 적어 주세요."
          >
            <input
              id={`${id}-seat`}
              autoComplete="off"
              aria-invalid={errors.seat ? true : undefined}
              aria-describedby={`${id}-seat-note`}
              {...register("seat", { onChange: () => clearErrors("seat") })}
              className={inputClass(Boolean(errors.seat))}
            />
          </Field>
          {ticket.seats.length > 1 && (
            // biome-ignore lint/a11y/useSemanticElements: 입력칸 하나를 채우는 버튼 묶음이라 fieldset이 아님
            <div
              role="group"
              aria-label="티켓에 적힌 좌석"
              className="flex flex-wrap gap-2"
            >
              {ticket.seats.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={seat === value}
                  onClick={() => {
                    setValue("seat", value);
                    clearErrors("seat");
                  }}
                  className={cn(
                    chipVariants({ selected: seat === value }),
                    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40",
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {submitError && (
        <p
          role="alert"
          className="rounded-lg bg-red-90 px-4 py-3 text-label2 break-keep text-red-5"
        >
          {submitError}
        </p>
      )}

      <div className="flex gap-2">
        <ReasonButton
          label="반려하기"
          pendingLabel="반려하는 중"
          title="왜 반려하나요?"
          description="고른 이유가 회원 알림에 그대로 나가요. 회원은 같은 티켓으로 다시 시도할 수 있어요."
          reasons={REJECT_REASONS}
          action={rejectTicket}
          ticketId={ticket.id}
          disabled={isPending}
          className="flex-1 shrink"
        />
        <Button
          variant={isPending ? "disable" : "primary"}
          disabled={isPending}
          className="flex-1 shrink"
        >
          {isPending ? "승인하는 중" : "승인하기"}
        </Button>
      </div>
    </form>
  );
};

export default ReviewForm;
