import { APP_NAME } from "@/lib/constants";
import Link from "next/link";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t border-border/40 bg-background mt-auto">
      <div className="wrapper py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-gradient-exobe flex-center">
                <span className="text-white font-bold text-sm">e</span>
              </div>
              <span className="font-bold text-lg">
                <span className="text-exobe-red">eX</span>obe
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Africa&apos;s premier multi-vendor marketplace. Empowering entrepreneurs and connecting buyers with trusted sellers across the continent.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-exobe-red transition-colors">Home</Link></li>
              <li><Link href="/categories" className="hover:text-exobe-red transition-colors">Categories</Link></li>
              <li><Link href="/search" className="hover:text-exobe-red transition-colors">All Products</Link></li>
              <li><Link href="/sell" className="hover:text-exobe-red transition-colors">Start Selling</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider">Support</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/faq" className="hover:text-exobe-red transition-colors">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-exobe-red transition-colors">Contact Us</Link></li>
              <li><Link href="/shipping" className="hover:text-exobe-red transition-colors">Shipping Info</Link></li>
              <li><Link href="/returns" className="hover:text-exobe-red transition-colors">Returns</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider">Legal</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/terms" className="hover:text-exobe-red transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-exobe-red transition-colors">Privacy Policy</Link></li>
              <li><Link href="/cookies" className="hover:text-exobe-red transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border/40 mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} {APP_NAME}. All rights reserved. Empowering African commerce.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
