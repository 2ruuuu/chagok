"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/button/Button";
import { cn } from "@/lib/cn";
import {
  CTA_LABEL,
  FINAL_CTA_ID,
  HERO_CTA_ID,
  START_HREF,
} from "../_constants";

/** 상단 헤더(h-14) 아래로 들어간 버튼은 안 보이는 것으로 봄 */
const HEADER_OFFSET = "-56px 0px 0px 0px";

/**
 * 모바일 하단 고정 버튼 (태블릿부터는 헤더에 [시작하기]가 있어서 숨김).
 * 첫 화면 버튼을 지나 내려오면 아래에서 올라오고, 마지막 버튼이 보이거나 지나가면(푸터) 다시 내려감
 * -> 버튼이 한 화면에 두 개 보이지 않음. 숨었을 때는 inert라 탭 · 포커스 안 됨
 * 손가락 닿는 아래쪽 + 안전 영역(홈 바) 위, 뒤 내용이 버튼에 가리지 않게 위로 갈수록 흐려지는 바탕
 */
const StickyCta = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const heroCta = document.getElementById(HERO_CTA_ID);
    const finalCta = document.getElementById(FINAL_CTA_ID);
    if (!heroCta || !finalCta) return;

    let heroPassed = false;
    let finalReached = false;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const isAbove = entry.boundingClientRect.bottom < 0;
          if (entry.target === heroCta) {
            heroPassed = !entry.isIntersecting && isAbove;
          }
          if (entry.target === finalCta) {
            finalReached = entry.isIntersecting || isAbove;
          }
        }
        setVisible(heroPassed && !finalReached);
      },
      { rootMargin: HEADER_OFFSET },
    );

    observer.observe(heroCta);
    observer.observe(finalCta);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-background-alternative via-background-alternative/90 to-background-alternative/0 px-5 pt-8 pb-[calc(1rem+env(safe-area-inset-bottom))] transition-[translate,opacity] duration-300 ease-out md:hidden motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
      )}
    >
      <Link
        href={START_HREF}
        className={cn(buttonVariants(), "mx-auto max-w-97.5")}
      >
        {CTA_LABEL}
      </Link>
    </div>
  );
};

export default StickyCta;
