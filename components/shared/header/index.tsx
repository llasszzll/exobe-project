import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import Menu from "./menu";
import CategoryDrawer from "./category-drawer";
import Search from "./search";

const Header = () => {
  return (
    <header className="w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="wrapper flex-between">
        <div className="flex-start">
          <CategoryDrawer />
          <Link href="/" className="flex-start ml-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-gradient-exobe flex-center">
                <span className="text-white font-bold text-sm">e</span>
              </div>
              <span className="hidden sm:block font-bold text-xl">
                <span className="text-exobe-red">eX</span>
                <span>obe</span>
              </span>
            </div>
          </Link>
        </div>
        <div className="hidden md:block">
          <Search />
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon">
            <Link href="/cart">
              <ShoppingCart />
            </Link>
          </Button>
          <Menu />
        </div>
      </div>
    </header>
  );
};

export default Header;
