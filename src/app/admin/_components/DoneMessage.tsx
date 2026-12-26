import { DONE_MESSAGES } from "../_constants";

interface DoneMessageProps {
  /** 주소의 ?done= */
  done: string | string[] | undefined;
}

/** 승인 · 반려하고 넘어온 화면 맨 위 안내 */
const DoneMessage = ({ done }: DoneMessageProps) => {
  const message =
    typeof done === "string" && Object.hasOwn(DONE_MESSAGES, done)
      ? DONE_MESSAGES[done]
      : undefined;
  if (!message) return null;
  return (
    <output className="block rounded-lg bg-green-90 px-4 py-3 text-label2 text-green-10">
      {message}
    </output>
  );
};

export default DoneMessage;
