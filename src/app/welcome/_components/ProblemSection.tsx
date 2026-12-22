import Image from "next/image";
import StarGrayIcon from "@/assets/icons/star-gray.svg";
import {
  LANDING_CONTAINER,
  PROBLEMS,
  type ProblemId,
  SECTION_SPACE,
} from "../_constants";
import SectionHeading from "./SectionHeading";

const TITLE_ID = "welcome-problem-title";

const STARS = [1, 2, 3, 4, 5];

interface ProblemVisualProps {
  id: ProblemId;
}

/** 카드 위 작은 그림 (꾸밈). 글자만으로 뜻이 다 전해져서 화면 읽기에서는 숨김 */
const ProblemVisual = ({ id }: ProblemVisualProps) => {
  if (id === "paper") {
    // 오른쪽으로 갈수록 글씨가 사라지는 종이 티켓
    return (
      <div className="card-notched relative flex h-16 w-36 flex-col justify-center gap-1.5 rounded-md bg-neutral-15 px-4 [--notch-y:50%]">
        <span className="h-1.5 w-20 rounded-full bg-linear-to-r from-neutral-60 to-neutral-60/0" />
        <span className="h-1.5 w-24 rounded-full bg-linear-to-r from-neutral-60/70 to-neutral-60/0" />
        <span className="h-1.5 w-14 rounded-full bg-linear-to-r from-neutral-60/40 to-neutral-60/0" />
        <span className="absolute inset-y-2 right-8 border-l border-dashed border-neutral-40" />
      </div>
    );
  }

  if (id === "story") {
    // 스토리 위쪽 진행 막대 + 남은 시간
    return (
      <div className="flex w-36 flex-col gap-2">
        <div className="flex gap-1">
          <span className="h-0.5 flex-1 rounded-full bg-label-normal" />
          <span className="h-0.5 flex-1 overflow-hidden rounded-full bg-fill-strong">
            <span className="block h-full w-2/3 bg-label-normal" />
          </span>
          <span className="h-0.5 flex-1 rounded-full bg-fill-strong" />
        </div>
        <span className="text-caption1 text-label-alternative">23시간 전</span>
      </div>
    );
  }

  return (
    <div className="flex gap-1">
      {STARS.map((star) => (
        <Image
          key={star}
          src={StarGrayIcon}
          alt=""
          aria-hidden
          className="size-6 opacity-70"
        />
      ))}
    </div>
  );
};

/**
 * 문제 섹션: 관람 흔적이 사라지는 세 가지 (product.md 문제 · 목표)
 * 모바일 한 열 → 태블릿부터 세 칸, 아래에 차곡의 답 한 줄
 */
const ProblemSection = () => {
  return (
    <section aria-labelledby={TITLE_ID} className={SECTION_SPACE}>
      <div className={LANDING_CONTAINER}>
        <SectionHeading
          id={TITLE_ID}
          eyebrow="관람 기록"
          title={
            <>
              관람의 흔적은
              <br className="md:hidden" /> 생각보다 빨리 사라져요
            </>
          }
        />

        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-5 xl:gap-6">
          {PROBLEMS.map((problem) => (
            <li
              key={problem.id}
              className="landing-reveal flex flex-col rounded-2xl border border-line-alternative bg-background-elevated-alternative p-6 xl:p-8"
            >
              <div
                aria-hidden
                className="flex h-20 items-center justify-center rounded-xl bg-fill-alternative md:h-24"
              >
                <ProblemVisual id={problem.id} />
              </div>
              <p className="mt-6 text-label2 text-label-alternative">
                {problem.label}
              </p>
              <h3 className="mt-1.5 text-heading3 break-keep xl:text-heading2">
                {problem.title}
              </h3>
              <p className="mt-2 text-body2 break-keep text-label-alternative">
                {problem.description}
              </p>
            </li>
          ))}
        </ul>

        <p className="landing-reveal mt-14 text-center text-heading2 break-keep md:mt-20 md:text-heading1 xl:text-display2">
          차곡은 극장에 다녀온 증거,
          <br />
          <span className="text-primary-30">티켓</span>에서 시작해요
        </p>
      </div>
    </section>
  );
};

export default ProblemSection;
