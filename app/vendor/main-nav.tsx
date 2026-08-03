"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import React from "react";

export const links = [
  { title: "Dashboard", href: "/vendor/dashboard" },
  { title: "Products", href: "/vendor/products" },
  { title: "Orders", href: "/vendor/orders" },
  { title: "Profile", href: "/vendor/profile" },
];

const VendorMainNav = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => {
  const pathName = usePathname();

  return (
    <nav className={cn("hidden md:flex items-center space-x-4 lg:space-x-6", className)} {...props}>
      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-exobe-red",
            pathName.includes(item.href) ? "text-exobe-red" : "text-muted-foreground"
          )}
        >
          {item.title}
        </Link>
      ))}
    </nav>
  );
};

export default VendorMainNav;
