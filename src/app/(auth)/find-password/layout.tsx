import FindPasswordHeader from "./_components/FindPasswordHeader";

const FindPasswordLayout = ({ children }: LayoutProps<"/find-password">) => {
  return (
    <>
      <FindPasswordHeader />
      {children}
    </>
  );
};

export default FindPasswordLayout;
