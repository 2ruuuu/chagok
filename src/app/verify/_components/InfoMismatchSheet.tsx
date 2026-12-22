"use client";

import Image from "next/image";
import ChevronIcon from "@/assets/icons/chevron-left-black.svg";
import BottomSheet from "@/components/bottom-sheet/BottomSheet";
import Button from "@/components/button/Button";

const TITLE_ID = "info-mismatch-title";

const ROW_CLASS =
  "flex w-full cursor-pointer flex-col gap-1 rounded-md px-2 py-1 text-left outline-none focus-visible:outline-2 focus-visible:outline-primary-40";

interface InfoMismatchSheetProps {
  open: boolean;
  onClose: () => void;
  /** 다시 찍기 -> 시작 화면 */
  onRetake: () => void;
  /** 그래도 다르면 -> 확인 요청 (검수) */
  onRequestReview: () => void;
}

/** 관람 정보 확인 화면의 "정보가 다른가요?" 시트. 정보는 직접 고칠 수 없고 다시 찍거나 확인을 요청함 */
const InfoMismatchSheet = ({
  open,
  onClose,
  onRetake,
  onRequestReview,
}: InfoMismatchSheetProps) => {
  return (
    <BottomSheet open={open} onClose={onClose} labelledBy={TITLE_ID}>
      <div className="px-5">
        <h2
          id={TITLE_ID}
          className="px-2 pt-7.5 pb-5 text-heading2 text-neutral-80"
        >
          관람 정보가 다른가요?
        </h2>
        <ul className="flex flex-col gap-2">
          <li>
            <button type="button" className={ROW_CLASS} onClick={onRetake}>
              <span className="flex items-center justify-between text-label2 font-medium text-neutral-80">
                📷 티켓을 다시 찍어보세요
                <Image
                  src={ChevronIcon}
                  alt=""
                  aria-hidden
                  className="size-4 rotate-180"
                />
              </span>
              <span className="text-label3 font-medium text-cool-neutral-60">
                티켓 전체가 보이게, 빛 반사 없이 찍으면 대부분 정확하게 읽혀요.
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={ROW_CLASS}
              onClick={onRequestReview}
            >
              <span className="flex items-center justify-between text-label2 font-medium text-neutral-80">
                💬 그래도 다르다면 알려주세요
                <Image
                  src={ChevronIcon}
                  alt=""
                  aria-hidden
                  className="size-4 rotate-180"
                />
              </span>
              <span className="text-label3 font-medium text-cool-neutral-60">
                찍은 사진과 함께 접수하면 확인 후 카드를 발급해 드려요.
              </span>
            </button>
          </li>
        </ul>
        <Button type="button" className="mt-5" onClick={onClose}>
          닫기
        </Button>
      </div>
    </BottomSheet>
  );
};

export default InfoMismatchSheet;
