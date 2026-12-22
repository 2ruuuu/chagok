import { cn } from "@/lib/cn";

interface SettingSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** 스위치 이름 (보이는 제목 · 설명 id) */
  labelledBy: string;
  describedBy?: string;
  disabled?: boolean;
}

/** 켜기 · 끄기 스위치 (켜짐: 빨강 트랙 · 오른쪽 흰 원 / 꺼짐: 회색 트랙 · 왼쪽) */
const SettingSwitch = ({
  checked,
  onChange,
  labelledBy,
  describedBy,
  disabled,
}: SettingSwitchProps) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6.5 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40 disabled:cursor-default motion-reduce:transition-none",
        checked ? "bg-primary-40" : "bg-neutral-40",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-0.75 left-0.75 size-5 rounded-full bg-common-0 transition-transform duration-200 motion-reduce:transition-none",
          checked && "translate-x-4.5",
        )}
      />
    </button>
  );
};

export default SettingSwitch;
