"use client";

import Image, { type StaticImageData } from "next/image";
import type { RefObject } from "react";
import ImageSaveIcon from "@/assets/icons/image-save.svg";
import MemoIcon from "@/assets/icons/memo.svg";
import PencilIcon from "@/assets/icons/pencil.svg";
import ShareIcon from "@/assets/icons/share.svg";
import TrashIcon from "@/assets/icons/trash-red.svg";
import BottomSheet from "@/components/bottom-sheet/BottomSheet";
import DropdownMenu from "@/components/dropdown-menu/DropdownMenu";
import DropdownMenuItem, {
  DropdownMenuSeparator,
} from "@/components/dropdown-menu/DropdownMenuItem";
import { cn } from "@/lib/cn";

const TITLE_ID = "card-menu-sheet-title";
export const CARD_MENU_ID = "card-menu";

type MenuAction = {
  icon: StaticImageData;
  label: string;
  onSelect: () => void;
};

interface CardMenuSheetProps {
  open: boolean;
  onClose: () => void;
  onEditReview: () => void;
  onEditMemo: () => void;
  onSaveImage: () => void;
  /** 이미지 공유가 안 되는 브라우저면 안 넘김 -> 메뉴에서 숨김 */
  onShare?: () => void;
  /** 카드 삭제를 누르면 (메뉴를 닫고 확인 창 띄우기) */
  onDelete: () => void;
  /** 데스크톱(xl)이면 ⋮ 바로 아래 드롭다운, 아니면 바텀시트 */
  isDesktop: boolean;
  /** 드롭다운용: ⋮ 버튼과 메뉴를 같이 감싼 요소, ⋮ 버튼 */
  containerRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
}

interface SheetItemProps {
  action: MenuAction;
  danger?: boolean;
}

const SheetItem = ({ action, danger }: SheetItemProps) => (
  <li>
    <button
      type="button"
      onClick={action.onSelect}
      className={cn(
        "flex h-13 w-full cursor-pointer items-center gap-4 rounded-lg px-3 text-left text-label1 font-medium outline-none transition-colors hover:bg-common-0/8 focus-visible:outline-2 focus-visible:outline-primary-40 active:bg-common-0/8",
        danger ? "text-status-danger" : "text-neutral-15",
      )}
    >
      <Image src={action.icon} alt="" aria-hidden className="size-4" />
      {action.label}
    </button>
  </li>
);

/**
 * 카드 상세의 ⋮ 메뉴.
 * 모바일 · 태블릿은 바텀시트, 데스크톱(xl)은 ⋮ 바로 아래 드롭다운 (정렬 버튼과 같은 방식)
 */
const CardMenuSheet = ({
  open,
  onClose,
  onEditReview,
  onEditMemo,
  onSaveImage,
  onShare,
  onDelete,
  isDesktop,
  containerRef,
  triggerRef,
}: CardMenuSheetProps) => {
  const actions: MenuAction[] = [
    { icon: PencilIcon, label: "관람 리뷰 수정", onSelect: onEditReview },
    { icon: MemoIcon, label: "메모 수정", onSelect: onEditMemo },
    { icon: ImageSaveIcon, label: "이미지로 저장", onSelect: onSaveImage },
    ...(onShare
      ? [{ icon: ShareIcon, label: "공유하기", onSelect: onShare }]
      : []),
  ];
  const deleteAction: MenuAction = {
    icon: TrashIcon,
    label: "카드 삭제",
    onSelect: onDelete,
  };

  if (isDesktop) {
    return (
      <DropdownMenu
        open={open}
        onClose={onClose}
        containerRef={containerRef}
        triggerRef={triggerRef}
        id={CARD_MENU_ID}
        label="카드 메뉴"
      >
        {actions.map((action) => (
          <DropdownMenuItem key={action.label} onSelect={action.onSelect}>
            <Image src={action.icon} alt="" aria-hidden className="size-4" />
            {action.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={deleteAction.onSelect} danger>
          <Image
            src={deleteAction.icon}
            alt=""
            aria-hidden
            className="size-4"
          />
          {deleteAction.label}
        </DropdownMenuItem>
      </DropdownMenu>
    );
  }

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      labelledBy={TITLE_ID}
      className="bg-neutral-80 px-5 text-static-white"
    >
      <h2 id={TITLE_ID} className="sr-only">
        카드 메뉴
      </h2>
      <ul className="mt-2.5 flex flex-col">
        {actions.map((action) => (
          <SheetItem key={action.label} action={action} />
        ))}
      </ul>
      <hr className="h-px border-0 bg-neutral-75" />
      <ul>
        <SheetItem action={deleteAction} danger />
      </ul>
    </BottomSheet>
  );
};

export default CardMenuSheet;
