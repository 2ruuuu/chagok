import Image from "next/image";
import { NAV_ITEMS } from "@/constants/nav";
import { cn } from "@/lib/cn";

interface PhoneBottomNavProps {
  /** 선택된 탭 (NAV_ITEMS의 href) */
  activeHref: string;
}

/**
 * 폰 목업 속 하단 바 (375 화면 기준, BottomNav와 같은 크기 · 위치 · 아이콘).
 * 폰 화면은 꾸밈이라 링크 대신 그림만 (부모가 aria-hidden + inert)
 */
const PhoneBottomNav = ({ activeHref }: PhoneBottomNavProps) => {
  return (
    <div className="absolute inset-x-0 bottom-0 px-4 pb-8.5">
      <div className="glass-bar h-16 rounded-full p-1.5">
        <ul className="grid h-full grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const isPrimary = "primary" in item && item.primary;
            const isActive = item.href === activeHref;
            return (
              <li
                key={item.href}
                className={cn(
                  "flex items-center justify-center rounded-full",
                  isActive && "glass-pressed",
                )}
              >
                {isPrimary ? (
                  <span className="tab-primary flex size-12 items-center justify-center rounded-full bg-primary-40">
                    <Image src={item.icon} alt="" className="size-6" />
                  </span>
                ) : (
                  <Image
                    src={isActive ? item.activeIcon : item.icon}
                    alt=""
                    className="size-6"
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default PhoneBottomNav;
