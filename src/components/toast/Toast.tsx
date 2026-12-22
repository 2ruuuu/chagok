import { cn } from "@/lib/cn";

interface ToastProps {
  /** 보여줄 메시지. null이면 숨김 */
  message: string | null;
  className?: string;
}

/**
 * 짧은 안내 메시지. 위치와 표시 시간은 쓰는 쪽에서 정함.
 * 스크린 리더가 읽도록 live region은 메시지가 없어도 항상 렌더링해 둠.
 */
const Toast = ({ message, className }: ToastProps) => {
  return (
    // <output>은 role="status"(live region)를 기본으로 가짐
    <output aria-live="polite" className={cn("block", className)}>
      {message && (
        <div className="rounded-sm bg-cool-neutral-80/90 px-4 py-2 text-label2 text-cool-neutral-6 shadow-xl">
          {message}
        </div>
      )}
    </output>
  );
};

export default Toast;
