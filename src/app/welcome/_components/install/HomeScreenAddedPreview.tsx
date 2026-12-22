import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/cn";

/** 다른 앱 자리 수: 그림 · 이름 없이 빈 칸만 (임의의 앱 아이콘을 지어 넣지 않음) */
const OTHER_APPS = 3;
const DOCK_APPS = 4;

/** 다른 앱 · 위젯: 차곡 아이콘이 놓이면 살짝 물러남 (차곡이 자연스럽게 앞으로) */
const RECEDE =
  "transition-opacity delay-700 duration-700 motion-safe:group-data-shown:opacity-60";

/**
 * 폰 목업 속 홈 화면 (375 × 815, PhoneMockup이 줄여서 넣음): 위젯 2개(사진 · 캘린더) · 다른 앱 자리 · 독 (앱 자리는 빈 칸),
 * 그리고 첫 빈칸에 차곡 아이콘이 막 추가된 모습.
 * - 차곡 아이콘은 실제로 홈 화면에 깔리는 그림(public/icons/icon-192.png, manifest와 같은 파일)
 * - 섹션이 화면에 들어오면(Reveal의 data-shown) 차곡 아이콘이 작게 시작해 살짝 튀며 놓이고, 다른 앱은 조금 흐려짐. 동작 줄이기면 처음부터 제자리
 * - 날짜 · 시간은 꾸밈용 고정 값
 * 꾸밈이라 부모(PhoneMockup)가 inert, 섹션 쪽에서 aria-hidden
 */
interface HomeScreenAddedPreviewProps {
  /** 사진 위젯에 보일 영화 포스터 */
  photo: StaticImageData | string;
}

const HomeScreenAddedPreview = ({ photo }: HomeScreenAddedPreviewProps) => {
  return (
    <div className="relative h-203.75 w-93.75 overflow-hidden bg-neutral-90">
      {/* 상태 표시줄 자리 (HomeScreenPreview와 같은 위치) */}
      <div className="flex h-14.5 items-end px-10.5 pb-1.5">
        <span className="text-body1 font-semibold text-static-white">9:41</span>
      </div>

      <div className="mt-6 grid grid-cols-4 gap-x-7.25 gap-y-5 px-6">
        {/* 사진 위젯 */}
        <div
          className={cn(
            "col-span-2 flex flex-col items-center gap-1.5",
            RECEDE,
          )}
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-[1.375rem]">
            <Image
              src={photo}
              alt=""
              fill
              sizes="150px"
              className="object-cover object-top"
            />
          </div>
          <span className="text-caption1 text-neutral-30">사진</span>
        </div>

        {/* 캘린더 위젯 */}
        <div
          className={cn(
            "col-span-2 flex flex-col items-center gap-1.5",
            RECEDE,
          )}
        >
          <div className="flex aspect-square w-full flex-col rounded-[1.375rem] bg-neutral-80 p-4">
            <span className="text-caption1 font-semibold text-primary-40">
              월요일
            </span>
            <span className="text-display1 font-medium text-static-white">
              22
            </span>
            <span className="mt-auto text-caption1 text-neutral-30">
              오늘 일정 없음
            </span>
          </div>
          <span className="text-caption1 text-neutral-30">캘린더</span>
        </div>

        {Array.from({ length: OTHER_APPS }, (_, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: 순서가 바뀌지 않는 빈 칸
            key={index}
            className={cn("flex flex-col items-center", RECEDE)}
          >
            <span className="size-15 rounded-[1.0625rem] bg-neutral-80" />
          </div>
        ))}

        {/* 방금 추가된 차곡 (첫 빈칸) */}
        <div className="flex flex-col items-center gap-1.5 transition-[scale,opacity] delay-300 duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:scale-50 motion-safe:opacity-0 motion-safe:group-data-shown:scale-100 motion-safe:group-data-shown:opacity-100">
          <Image
            src="/icons/icon-192.png"
            alt=""
            width={60}
            height={60}
            className="size-15 rounded-[1.0625rem] shadow-[0_0_0_1px_var(--color-line-normal)]"
          />
          <span className="text-caption1 font-semibold text-static-white">
            차곡
          </span>
        </div>
      </div>

      {/* 페이지 점 · 독 */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-3 flex flex-col items-center gap-4 px-3",
          RECEDE,
        )}
      >
        <div className="flex gap-2">
          <span className="size-1.5 rounded-full bg-neutral-20" />
          <span className="size-1.5 rounded-full bg-neutral-60" />
        </div>
        <div className="flex w-full justify-between rounded-[2rem] bg-neutral-85 px-5 py-4">
          {Array.from({ length: DOCK_APPS }, (_, index) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: 순서가 바뀌지 않는 빈 칸
              key={index}
              className="size-15 rounded-[1.0625rem] bg-neutral-75"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomeScreenAddedPreview;
