import type { Metadata } from "next";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";
import { getAdmin, requireAdmin } from "@/lib/admin";
import AdminNav from "./_components/AdminNav";
import { getTodoCounts } from "./_data/counts";

/** 관리자가 아닌 사람이 보는 404에 "관리자"라는 제목이 남지 않게 관리자에게만 */
export const generateMetadata = async (): Promise<Metadata> => ({
  ...((await getAdmin()) && { title: "관리자" }),
  robots: { index: false, follow: false },
});

/**
 * 관리자 화면 (admin.md). admins에 있는 회원만, 나머지는 404.
 * 시안 없이 만든 것: 앱 색 · 글자 토큰만 쓰고 아이콘 없이 글자로. 컴퓨터 · 폰 둘 다 됨
 */
const AdminLayout = async ({ children }: LayoutProps<"/admin">) => {
  const admin = await requireAdmin();
  const counts = await getTodoCounts();

  return (
    <ThemedScreen>
      <AdminNav adminName={admin.name} counts={counts} />
      <main className="mx-auto w-full max-w-300 flex-1 px-5 pt-6 pb-20">
        {children}
      </main>
    </ThemedScreen>
  );
};

export default AdminLayout;
