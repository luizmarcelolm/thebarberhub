import { SiteHeader } from "@/components/marketing/site-header";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="site-marketing flex min-h-dvh flex-col bg-black text-white">
      <SiteHeader />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
