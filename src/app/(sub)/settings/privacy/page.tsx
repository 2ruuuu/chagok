import { redirect } from "next/navigation";

/** 개인정보 처리방침은 로그인 전에도 보여야 해서 공개 페이지 /privacy로 옮김 (예전 주소로 와도 열리게) */
const SettingsPrivacyRedirect = () => {
  redirect("/privacy");
};

export default SettingsPrivacyRedirect;
