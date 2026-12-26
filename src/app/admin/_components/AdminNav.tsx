"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { FOCUS_CLASS } from "../_constants";
import type { TodoCounts } from "../_data/counts";

const NAV_ITEMS = [
  { href: "/admin", label: "티켓 검수", count: "tickets" },
  { href: "/admin/members", label: "막힌 회원" },
  { href: "/admin/inquiries", label: "문의", count: "inquiries" },
  { href: "/admin/notices", label: "공지" },
  { href: "/admin/reviews", label: "리뷰" },
  { href: "/admin/logs", label: "처리 기록" },
] as const;

const isActive = (pathname: string, href: string) =>
  href === "/admin"
    ? pathname === href || pathname.startsWith("/admin/tickets")
    : pathname.startsWith(href);

interface AdminNavProps {
  adminName: string;
  counts: TodoCounts;
}

/** 관리자 화면 메뉴. 할 일이 남은 메뉴는 옆에 개수. 폰에서는 메뉴 줄만 옆으로 밀림 */
const AdminNav = ({ adminName, counts }: AdminNavProps) => {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-line-normal border-b bg-neutral-99">
      <div className="mx-auto w-full max-w-300 px-5 pt-3">
        <div className="flex items-center justify-between gap-4">
          <p className="text-label1">차곡 관리자</p>
          <p className="text-body3 text-label-alternative">
            {adminName} ·{" "}
            <Link href="/" className={cn("rounded-xs underline", FOCUS_CLASS)}>
              앱으로
            </Link>
          </p>
        </div>
        <nav aria-label="관리자 메뉴" className="-mx-5 overflow-x-auto px-5">
          <ul className="flex w-max gap-5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              const count = "count" in item ? counts[item.count] : null;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center gap-1.5 border-b-2 text-label1 whitespace-nowrap transition-colors outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-40",
                      active
                        ? "border-common-0 text-static-white"
                        : "border-transparent text-neutral-30 hover:text-neutral-10",
                    )}
                  >
                    {item.label}
                    {!!count && (
                      <span className="rounded-full bg-primary-50 px-2 py-0.5 text-label3 text-static-white">
                        {count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default AdminNav;
