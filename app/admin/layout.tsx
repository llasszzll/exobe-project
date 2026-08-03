import Link from "next/link";
import Menu from "@/components/shared/header/menu";
import AdminMainNav from "./main-nav";
import DashboardMobileNav from "@/components/shared/dashboard-mobile-nav";
import { links } from "./main-nav";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="flex items-center h-16 px-4 max-w-7xl mx-auto gap-2">
          <DashboardMobileNav title="Admin Menu" links={links} />
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-gradient-exobe flex-center">
              <span className="text-white font-bold text-sm">e</span>
            </div>
            <span className="font-bold text-lg hidden sm:block">
              <span className="text-exobe-red">eX</span>obe
            </span>
            <span className="text-xs text-muted-foreground ml-2 hidden sm:block">Admin</span>
          </Link>
          <AdminMainNav className="mx-6" />
          <div className="ml-auto flex items-center gap-2">
            <Menu />
          </div>
        </div>
      </div>
      <div className="flex-1 space-y-4 p-6 md:p-8 pt-6 max-w-7xl mx-auto w-full">
        {children}
      </div>
    </div>
  );
}
