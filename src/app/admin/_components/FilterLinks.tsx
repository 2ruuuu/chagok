import Link from "next/link";
import { chipVariants } from "@/components/chip/chipVariants";
import { cn } from "@/lib/cn";
import { FOCUS_CLASS } from "../_constants";

interface FilterLinksProps {
  label: string;
  items: { href: string; label: string; selected: boolean }[];
}

/** 목록 위의 고르는 칩 (답할 문의 · 처리한 문의 등). 고르면 주소가 바뀜 */
const FilterLinks = ({ label, items }: FilterLinksProps) => {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.selected ? "page" : undefined}
              className={cn(
                chipVariants({ selected: item.selected }),
                FOCUS_CLASS,
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default FilterLinks;
