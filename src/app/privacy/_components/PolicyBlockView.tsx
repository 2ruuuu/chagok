import type { PolicyBlock, PolicyField } from "@/constants/privacy-policy";
import { cn } from "@/lib/cn";
import PolicyRichText from "./PolicyRichText";

/** 긴 글: \n 줄바꿈, 한글은 단어 단위로 줄바꿈, 긴 주소 · 메일은 넘치지 않게 */
const TEXT_CLASS = "whitespace-pre-line break-keep wrap-anywhere";
const BODY_CLASS = "text-body2 text-label-neutral md:text-body1";

interface FieldValueProps {
  field: PolicyField;
}

const FieldValue = ({ field }: FieldValueProps) => {
  if ("value" in field) return <PolicyRichText text={field.value} />;

  const List = field.ordered ? "ol" : "ul";
  return (
    <List
      className={cn(
        "flex flex-col gap-1 pl-4 marker:text-label-assistive",
        field.ordered ? "list-decimal" : "list-disc",
      )}
    >
      {field.list.map((item, index) => (
        // 항목 순서는 바뀌지 않는 정적 데이터
        // biome-ignore lint/suspicious/noArrayIndexKey: static content
        <li key={index}>
          <PolicyRichText text={item} />
        </li>
      ))}
    </List>
  );
};

interface PolicyBlockViewProps {
  block: PolicyBlock;
}

/** 처리방침 블록 하나 (문단 · 목록 · 카드 · 표 · 안내). 테마 화면(dark) 기준 시맨틱 토큰 */
const PolicyBlockView = ({ block }: PolicyBlockViewProps) => {
  switch (block.type) {
    case "p":
      return (
        <p className={cn(BODY_CLASS, TEXT_CLASS)}>
          <PolicyRichText text={block.text} />
        </p>
      );
    case "note":
      return (
        <p
          className={cn(
            "rounded-xl bg-fill-alternative px-4 py-3 text-caption1 text-label-alternative md:px-5 md:py-4 md:text-label2",
            TEXT_CLASS,
          )}
        >
          <PolicyRichText text={block.text} />
        </p>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          className={cn(
            "flex flex-col gap-1.5 pl-5 marker:text-label-assistive",
            block.ordered ? "list-decimal" : "list-disc",
            BODY_CLASS,
            TEXT_CLASS,
          )}
        >
          {block.items.map((item, index) => (
            // 항목 순서는 바뀌지 않는 정적 데이터
            // biome-ignore lint/suspicious/noArrayIndexKey: static content
            <li key={index}>
              <PolicyRichText text={item} />
            </li>
          ))}
        </List>
      );
    }
    case "cards":
      return (
        <ul className="flex flex-col gap-3">
          {block.cards.map((card) => (
            <li
              key={card.title}
              className="rounded-xl border border-line-alternative bg-background-elevated-normal px-4 py-3.5 md:px-5 md:py-4"
            >
              <h3 className="text-body2 font-semibold text-label-normal md:text-body1">
                {card.title}
              </h3>
              <dl className="mt-2.5 flex flex-col gap-2.5 md:mt-3 md:gap-2">
                {card.fields.map((field) => (
                  <div
                    key={field.label}
                    className="flex flex-col gap-0.5 md:flex-row md:gap-4"
                  >
                    <dt className="shrink-0 text-caption1 font-medium text-label-alternative md:w-26 md:pt-0.5 md:text-label2">
                      {field.label}
                    </dt>
                    <dd
                      className={cn(
                        "min-w-0 flex-1 text-body3 text-label-neutral md:text-body2",
                        TEXT_CLASS,
                      )}
                    >
                      <FieldValue field={field} />
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        // caption(sr-only)이 absolute라 가로 스크롤 상자에 relative (없으면 페이지가 가로로 밀림)
        <div className="relative overflow-x-auto rounded-xl border border-line-alternative">
          <table className="w-full border-collapse text-left text-body3 md:text-body2">
            <caption className="sr-only">{block.caption}</caption>
            <thead className="bg-fill-alternative">
              <tr>
                {block.head.map((cell) => (
                  <th
                    key={cell}
                    scope="col"
                    className="px-3 py-2.5 font-semibold whitespace-nowrap text-label-normal md:px-4"
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line-alternative">
              {block.rows.map((row, rowIndex) => (
                // 행 순서는 바뀌지 않는 정적 데이터
                // biome-ignore lint/suspicious/noArrayIndexKey: static content
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td
                      // biome-ignore lint/suspicious/noArrayIndexKey: static content
                      key={cellIndex}
                      className={cn(
                        "px-3 py-2.5 align-top text-label-neutral md:px-4",
                        cellIndex === 0 && "font-medium text-label-normal",
                        TEXT_CLASS,
                      )}
                    >
                      <PolicyRichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
};

export default PolicyBlockView;
