import Link from "next/link";
import { Fragment } from "react";
import type { PolicyInline, PolicyText } from "@/constants/privacy-policy";

const LINK_CLASS =
  "rounded-xs font-medium text-label-normal underline underline-offset-2 outline-none focus-visible:outline-2 focus-visible:outline-primary-40";

/** 조각 하나: 문자열은 그대로, 앱 안 주소(/...)는 Link, 메일 · 외부 주소는 a (외부는 새 탭) */
const renderPart = (part: PolicyInline) => {
  if (typeof part === "string") return part;
  if (part.href.startsWith("/")) {
    return (
      <Link href={part.href} className={LINK_CLASS}>
        {part.text}
      </Link>
    );
  }
  const isExternal = part.href.startsWith("http");
  return (
    <a
      href={part.href}
      className={LINK_CLASS}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {part.text}
    </a>
  );
};

interface PolicyRichTextProps {
  text: PolicyText;
}

/** 처리방침 글 (링크가 섞일 수 있음). 줄바꿈(\n)은 감싸는 쪽의 whitespace-pre-line으로 */
const PolicyRichText = ({ text }: PolicyRichTextProps) => {
  if (typeof text === "string") return text;

  return text.map((part, index) => (
    // 조각 순서는 바뀌지 않는 정적 데이터
    // biome-ignore lint/suspicious/noArrayIndexKey: static content
    <Fragment key={index}>{renderPart(part)}</Fragment>
  ));
};

export default PolicyRichText;
