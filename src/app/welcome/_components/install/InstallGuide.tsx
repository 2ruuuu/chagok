"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import HomeIcon from "@/assets/icons/home-white.svg";
import SearchIcon from "@/assets/icons/search.svg";
import MenuIcon from "@/assets/icons/three-dot.svg";
import { buttonVariants } from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { cn } from "@/lib/cn";
import { landingButton } from "../landing-button";

/** 크롬 · 엣지 · 삼성 인터넷이 설치할 수 있을 때 보내는 이벤트 (표준 타입에 없음) */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallState =
  /** 바로 설치 창을 띄울 수 없음 (아이폰 · 사파리 · 파이어폭스 등) → 3단계 안내만 */
  | "manual"
  /** 브라우저가 설치 창을 띄워 줄 수 있음 → 창 안에 [바로 추가하기] */
  | "prompt"
  /** 이미 홈 화면 앱으로 열었거나 방금 추가함 */
  | "installed";

/** 홈 화면 추가 3단계 (브라우저마다 나누지 않고 하나로, 메뉴 위치 · 이름 차이는 아래 작은 안내 한 줄) */
const STEPS = [
  { icon: SearchIcon, label: "차곡 접속하기" },
  { icon: MenuIcon, label: "브라우저 메뉴 열기" },
  { icon: HomeIcon, label: "홈 화면에 추가하기" },
];

const TITLE_ID = "welcome-install-title";

/**
 * 마지막 섹션의 보조 버튼 [홈 화면에 추가하는 방법] + 눌렀을 때 뜨는 안내 창(공통 Dialog).
 * - 창: 3단계 안내 + 접속 환경에 따라
 *   - 설치 창을 띄울 수 있으면(beforeinstallprompt, 안드로이드 크롬 · 데스크톱 크롬/엣지 등) [바로 추가하기] → 실제 설치 창
 *   - 아이폰 등은 안내만 (그 브라우저는 메뉴의 홈 화면에 추가로만 가능)
 *   - 방금 추가했으면 "홈 화면에 차곡이 추가됐어요"
 * - 이미 홈 화면 앱(standalone)으로 열었으면 버튼 자체를 숨김
 * 설치 창은 한 이벤트로 한 번만 띄울 수 있어서, 닫으면 [바로 추가하기]를 숨기고 안내만 남김
 */
const InstallGuide = () => {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<InstallState>("manual");
  const [standalone, setStandalone] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );

  useEffect(() => {
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && navigator.standalone === true)
    ) {
      setStandalone(true);
      return;
    }

    const onPrompt = (event: Event) => {
      // 브라우저가 알아서 띄우는 작은 안내 대신 이 창의 버튼으로 띄움
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
      setState("prompt");
    };
    const onInstalled = () => {
      setDeferred(null);
      setState("installed");
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    setState(outcome === "accepted" ? "installed" : "manual");
  };

  if (standalone) return null;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={landingButton({ variant: "secondary" })}
      >
        홈 화면에 추가하는 방법
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        labelledBy={TITLE_ID}
        className="max-w-90 px-5 pt-7 pb-5"
      >
        <h2 id={TITLE_ID} className="text-heading2 font-semibold">
          홈 화면에 추가하는 방법
        </h2>
        <p className="mt-2 text-body2 break-keep text-neutral-30">
          별도의 앱 다운로드 없이, 홈 화면에서 앱처럼 바로 열 수 있어요.
        </p>

        <ol className="mt-6 flex flex-col gap-4">
          {STEPS.map(({ icon, label }, index) => (
            <li key={label} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-75">
                <Image src={icon} alt="" aria-hidden className="size-5" />
              </span>
              <span className="text-body2 font-medium text-neutral-40 tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-body1 font-semibold">{label}</span>
            </li>
          ))}
        </ol>

        <p className="mt-5 text-caption1 break-keep text-neutral-40">
          기기와 브라우저에 따라 메뉴 위치와 이름이 다를 수 있어요.
        </p>

        {state === "installed" && (
          <output className="mt-5 block text-body2 font-semibold text-status-positive">
            홈 화면에 차곡이 추가됐어요
          </output>
        )}

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className={cn(buttonVariants({ variant: "neutral" }), "flex-1")}
          >
            닫기
          </button>
          {state === "prompt" && (
            <button
              type="button"
              onClick={install}
              className={cn(buttonVariants(), "flex-1")}
            >
              바로 추가하기
            </button>
          )}
        </div>
      </Dialog>
    </>
  );
};

export default InstallGuide;
