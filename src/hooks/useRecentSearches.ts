import { useSyncExternalStore } from "react";

/**
 * 최근 검색어: 이 기기(localStorage)에만 저장, 최근 것부터 최대 10개. 로그아웃 · 탈퇴하면 지움
 * Safari 개인 정보 보호 모드처럼 저장소를 못 쓰면 저장 없이 빈 목록
 */
const STORAGE_KEY = "chagok:recent-searches";
const MAX_COUNT = 10;
const EMPTY: string[] = [];

const listeners = new Set<() => void>();
// useSyncExternalStore는 값이 같으면 같은 배열을 돌려줘야 해서, 저장된 글자가 그대로면 이전 배열 재사용
let cachedRaw: string | null = null;
let cachedList: string[] = EMPTY;

const read = () => {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedList;
  cachedRaw = raw;
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    cachedList = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY;
  } catch {
    cachedList = EMPTY;
  }
  return cachedList;
};

const write = (list: string[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // 저장소를 못 쓰면 저장만 건너뜀
  }
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // 다른 탭에서 바꾼 것도 반영
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

/** 맨 앞에 추가 (이미 있으면 앞으로 옮김) */
export const addRecentSearch = (keyword: string) => {
  write(
    [keyword, ...read().filter((item) => item !== keyword)].slice(0, MAX_COUNT),
  );
};

export const removeRecentSearch = (keyword: string) => {
  write(read().filter((item) => item !== keyword));
};

export const clearRecentSearches = () => {
  write([]);
};

/** 서버 렌더 · 첫 화면은 빈 목록, 브라우저에서 저장된 목록으로 바뀜 */
export const useRecentSearches = () =>
  useSyncExternalStore(subscribe, read, () => EMPTY);
