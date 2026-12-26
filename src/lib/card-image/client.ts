/**
 * 카드 공유 · 저장 이미지 (서버가 만든 PNG, /api/cards/[cardId]/image) 브라우저 쪽 유틸.
 * 화면에서는 hooks/useCardImage로 씀 (발급 완료 · 카드 상세)
 */

/**
 * 공유 이미지 버전. render.tsx 모양이나 등급 규칙(lib/cards/tier.ts)을 바꾸면 1 올리기
 * 이미지는 브라우저에 1시간 캐시돼서(render.tsx Cache-Control) 주소가 같으면 바꾸기 전 이미지가 나옴 -> 주소에 버전을 붙여 새로 받게
 * 2: 등급 테두리 추가 (2026-12-05)
 * 3: VERIFIED 배지 없앰 (2026-12-06)
 * 4: 레드 명판 글자 양 끝이 묻히던 것 (2026-12-24)
 */
const CARD_IMAGE_VERSION = 4;

/** 받은 이미지를 파일로 (공유 창 · 저장에 그대로 씀). 실패하면 throw */
export const fetchCardImage = async (cardId: string, certificateId: string) => {
  const response = await fetch(
    `/api/cards/${cardId}/image?v=${CARD_IMAGE_VERSION}`,
  );
  if (!response.ok) throw new Error(`카드 이미지 실패: ${response.status}`);
  const blob = await response.blob();
  return new File([blob], `chagok-${certificateId || "card"}.png`, {
    type: "image/png",
  });
};

/** 파일로 내려받기 (iOS Safari는 "파일" 앱에 저장됨, 사진 앱에 넣으려면 공유 창의 "이미지 저장") */
export const downloadFile = (file: File) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  // 클릭 직후 바로 해제하면 일부 브라우저에서 다운로드가 끊겨서 조금 뒤에
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** 이미지 파일을 OS 공유 창으로 보낼 수 있는 브라우저인지 (데스크톱 대부분은 안 됨 -> 저장만) */
export const canShareImageFiles = () => {
  if (typeof navigator === "undefined" || !navigator.canShare) return false;
  try {
    return navigator.canShare({
      files: [new File([""], "card.png", { type: "image/png" })],
    });
  } catch {
    return false;
  }
};
