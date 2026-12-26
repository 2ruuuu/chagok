import Button from "@/components/button/Button";
import { cn } from "@/lib/cn";
import { INPUT_CLASS } from "../_constants";

interface SearchFormProps {
  /** 결과를 보여줄 주소. ?q=로 넘어감 */
  action: string;
  label: string;
  placeholder: string;
  defaultValue: string;
  /** 검색해도 그대로 둘 조건 (?hidden=1 등) */
  hiddenFields?: Record<string, string>;
}

/** 목록 검색. 주소로 넘기는 폼이라 새로고침 · 뒤로가기에도 검색어가 남음 */
const SearchForm = ({
  action,
  label,
  placeholder,
  defaultValue,
  hiddenFields = {},
}: SearchFormProps) => {
  return (
    <form action={action} className="flex w-full max-w-107.5 gap-2">
      {Object.entries(hiddenFields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <input
        type="search"
        name="q"
        aria-label={label}
        placeholder={placeholder}
        defaultValue={defaultValue}
        maxLength={50}
        className={cn(INPUT_CLASS, "h-10")}
      />
      <Button size="sm" variant="neutral">
        찾기
      </Button>
    </form>
  );
};

export default SearchForm;
