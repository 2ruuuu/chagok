/** 서비스 알림 설정 중 profiles 칸에 그대로 저장되는 것 (이벤트 · 혜택은 marketing_agreed라 따로) */
export const NOTIFICATION_SETTING_KEYS = [
  "notify_release",
  "notify_ranking",
  "notify_review_like",
] as const;

export type NotificationSettingKey = (typeof NOTIFICATION_SETTING_KEYS)[number];

export const isNotificationSettingKey = (
  value: unknown,
): value is NotificationSettingKey =>
  NOTIFICATION_SETTING_KEYS.includes(value as NotificationSettingKey);
