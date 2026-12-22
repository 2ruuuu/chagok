import PageHeader from "@/components/page-header/PageHeader";
import { createClient } from "@/lib/supabase/server";
import ContactForm from "./_components/ContactForm";

/**
 * 설정 > 문의하기: 유형 · 내용 · 답변 받을 이메일 -> inquiries 저장 + 디스코드 알림 -> 설정으로 (토스트).
 * 이메일 칸은 로그인 이메일로 채워 둠 (카카오 이메일 미동의면 빈 칸)
 * 반응형: (sub) 가운데 한 열, md부터 설정 화면처럼 글자 한 단계 크게, 아래 버튼 폭은 한 열 폭
 */
const ContactPage = async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <PageHeader title="문의하기" back={{ fallback: "/settings" }} />
      <ContactForm defaultEmail={user?.email ?? ""} />
    </>
  );
};

export default ContactPage;
