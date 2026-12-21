import Link from "next/link";
import { cn } from "@/lib/cn";

interface PageTabsProps<T extends string> {
  /** 탭 · 패널 id 앞부분: `${idPrefix}-tab-알림`, `${idPrefix}-panel-알림` (패널은 쓰는 쪽에서 맞춰 붙임) */
  idPrefix: string;
  label: string;
  tabs: { id: T; label: string; href: string }[];
  current: T;
}

/**
 * PageHeader 바로 아래 밑줄 탭 (알림 · 나의 기록). 탭은 주소로 (새로고침 · 공유해도 같은 탭)
 * 탭 사이 이동은 기록에 안 쌓이게 replace → 뒤로가기는 이 화면 이전으로
 */
const PageTabs = <T extends string>({
  idPrefix,
  label,
  tabs,
  current,
}: PageTabsProps<T>) => {
  return (
    // 헤더(h-12) 바로 아래에 붙어서 같이 고정 (데스크톱은 상단 헤더 TopNav h-18 아래), 레이아웃 px-5를 상쇄해서 밑줄이 끝까지
    <div
      role="tablist"
      aria-label={label}
      className="sticky top-12 z-20 xl:top-18 -mx-5 flex h-12 border-b border-neutral-70 bg-background-alternative md:h-14"
    >
      {tabs.map((tab) => {
        const selected = tab.id === current;
        return (
          <Link
            key={tab.id}
            id={`${idPrefix}-tab-${tab.id}`}
            href={tab.href}
            replace
            scroll={false}
            role="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            className={cn(
              "relative flex flex-1 items-center justify-center text-body1 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-40",
              selected
                ? "font-semibold text-label-normal after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-label-normal"
                : "text-neutral-50",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
};

export default PageTabs;
