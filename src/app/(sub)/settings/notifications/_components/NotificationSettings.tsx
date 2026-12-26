"use client";

import { unstable_rethrow } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import Toast from "@/components/toast/Toast";
import { getActionErrorMessage } from "@/lib/action-error";
import type { NotificationSettingKey } from "../_constants";
import {
  updateMarketingAgreement,
  updateNotificationSetting,
} from "../actions";
import SettingSwitch from "./SettingSwitch";

const TOAST_DURATION_MS = 2000;

type SettingKey = NotificationSettingKey | "marketing";

export type NotificationSettingValues = Record<SettingKey, boolean>;

type SettingItem = { key: SettingKey; title: string; description: string };

/** 시안 순서 그대로 (영화 · 활동 · 혜택) */
const SECTIONS: { title: string; items: SettingItem[] }[] = [
  {
    title: "영화",
    items: [
      {
        key: "notify_release",
        title: "개봉 알림",
        description: "알림 받기 한 영화가 개봉하는 날 알려드려요",
      },
      {
        key: "notify_ranking",
        title: "랭킹 소식",
        description: "내 랭킹이 바뀌거나 주간 랭킹이 나오면 알려드려요",
      },
    ],
  },
  {
    title: "활동",
    items: [
      {
        key: "notify_review_like",
        title: "리뷰 반응",
        description: "내 리뷰에 공감이 달리면 알려드려요",
      },
    ],
  },
  {
    title: "혜택",
    items: [
      {
        key: "marketing",
        title: "이벤트·혜택 알림",
        description: "광고성 정보 수신 동의 · 이벤트와 할인 소식을 보내드려요",
      },
    ],
  },
];

/** ISO 시각 -> "2026.12.12" (한국 날짜) */
const formatKstDate = (iso: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date(iso))
    .replaceAll(". ", ".")
    .replace(/\.$/, "");

interface NotificationSettingsProps {
  initialValues: NotificationSettingValues;
}

/**
 * 서비스 알림 스위치들. 누르면 바로 바뀌고(낙관적) 서버에 저장, 실패하면 되돌리고 토스트.
 * 이벤트 · 혜택은 광고성 정보 수신 동의라 바꾸면 처리 날짜를 토스트로 알려줌
 */
const NotificationSettings = ({ initialValues }: NotificationSettingsProps) => {
  const [values, setValues] = useState(initialValues);
  const [pendingKey, setPendingKey] = useState<SettingKey | null>(null);
  const [, startTransition] = useTransition();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = (message: string) => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(
      () => setToastMessage(null),
      TOAST_DURATION_MS,
    );
  };

  const handleChange = (key: SettingKey, checked: boolean) => {
    setValues((current) => ({ ...current, [key]: checked }));
    setPendingKey(key);
    const revert = (message: string) => {
      setValues((current) => ({ ...current, [key]: !checked }));
      showToast(message);
    };
    startTransition(async () => {
      try {
        if (key === "marketing") {
          const { error, updatedAt } = await updateMarketingAgreement(checked);
          if (error) {
            revert(error);
          } else {
            const date = formatKstDate(updatedAt ?? new Date().toISOString());
            showToast(
              checked
                ? `${date} 광고성 정보 수신에 동의했어요`
                : `${date} 광고성 정보 수신을 철회했어요`,
            );
          }
        } else {
          const { error } = await updateNotificationSetting(key, checked);
          if (error) revert(error);
        }
      } catch (caught) {
        unstable_rethrow(caught); // 로그인이 풀렸으면 redirect가 에러로 옴
        revert(getActionErrorMessage(caught));
      }
      setPendingKey(null);
    });
  };

  return (
    <>
      <div className="flex flex-col gap-5 pt-7.5 md:gap-8">
        {SECTIONS.map((section) => {
          const sectionId = `notification-section-${section.title}`;
          return (
            <section key={section.title} aria-labelledby={sectionId}>
              <h2
                id={sectionId}
                className="px-2.5 text-body1 font-semibold text-neutral-15 md:text-heading3"
              >
                {section.title}
              </h2>
              <ul className="mt-5 divide-y divide-line-neutral overflow-hidden rounded-lg border border-line-normal bg-common-0/10">
                {section.items.map((item) => {
                  const titleId = `notification-${item.key}`;
                  const descriptionId = `${titleId}-description`;
                  return (
                    <li
                      key={item.key}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 md:px-5 md:py-4"
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <p
                          id={titleId}
                          className="text-body2 font-medium text-label-normal md:text-body1"
                        >
                          {item.title}
                        </p>
                        <p
                          id={descriptionId}
                          className="text-caption1 break-keep text-neutral-40 md:text-label2"
                        >
                          {item.description}
                        </p>
                      </div>
                      <SettingSwitch
                        checked={values[item.key]}
                        onChange={(checked) => handleChange(item.key, checked)}
                        labelledBy={titleId}
                        describedBy={descriptionId}
                        disabled={pendingKey === item.key}
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <p className="mt-2.5 px-0.5 text-caption1 text-neutral-40 md:text-label2">
        기기 설정에서 차곡 알림이 꺼져 있으면 알림을 받을 수 없어요.
      </p>

      <Toast
        message={toastMessage}
        className="fixed inset-x-0 bottom-[calc(2.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
      />
    </>
  );
};

export default NotificationSettings;
