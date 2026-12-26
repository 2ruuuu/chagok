/**
 * [사진 찍기]를 눌렀는데 카메라가 안 열린 경우를 알려 줌 (안드로이드에서 카메라 권한을 거부해 둔 경우).
 * 이때 브라우저는 아무 안내 없이 파일 입력에 cancel만 보냄. 카메라가 열렸다가 그냥 닫은 것도 cancel이라,
 * 그사이 카메라 앱에 화면이 가려진 적이 있는지(visibilitychange)로 구분함.
 * 아이폰 · 데스크톱은 사진 창이 화면을 가리지 않아 구분할 수 없어서 안드로이드만.
 * input.click() 바로 전에 부르고, 돌려받은 함수로 그만 봄
 */
export const watchCameraBlocked = (
  input: HTMLInputElement,
  onBlocked: () => void,
) => {
  const controller = new AbortController();
  const stop = () => controller.abort();
  if (!/Android/i.test(navigator.userAgent)) return stop;

  const { signal } = controller;
  let covered = false;
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.visibilityState === "hidden") covered = true;
    },
    { signal },
  );
  input.addEventListener("change", stop, { signal });
  input.addEventListener(
    "cancel",
    () => {
      stop();
      if (!covered) onBlocked();
    },
    { signal },
  );
  return stop;
};
