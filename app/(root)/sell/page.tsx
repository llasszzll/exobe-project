import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { ArrowRight, Store, Percent, CreditCard, BarChart3, Shield, Package } from "lucide-react";

const SellPage = () => {
  return (
    <div className="space-y-16">
      <section className="text-center space-y-6 py-12">
        <h1 className="text-5xl md:text-6xl font-bold">
          Start Selling on{" "}
          <span className="text-gradient">eXobe</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Join Africa&apos;s fastest-growing marketplace. No monthly fees. 
          No storage costs. Just a simple 7% transaction fee when you sell.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="bg-exobe-red hover:bg-exobe-red/90 text-white px-8">
            <Link href="/sign-up">
              Create Your Store <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/vendor/dashboard">Already a Vendor? Dashboard</Link>
          </Button>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-8">
        {[
          { icon: Store, title: "Create Your Store", description: "Set up your shop in minutes. Add your products, set your prices, and start selling to customers across Africa." },
          { icon: Package, title: "Manage Listings", description: "Full control over your inventory. Add images, set discounts, track stock, and manage orders from one dashboard." },
          { icon: BarChart3, title: "Track Performance", description: "Analytics dashboard showing your sales, views, and revenue. Make data-driven decisions to grow your business." },
          { icon: Percent, title: "Low Fees", description: "Just 7% per transaction. No monthly subscription fees, no hidden costs. Keep more of what you earn." },
          { icon: Shield, title: "Secure Payments", description: "Integrated Stripe and PayPal payment processing. Your customers pay securely, and you get paid reliably." },
          { icon: CreditCard, title: "Multi-Currency Ready", description: "Sell to customers across Africa and beyond. Multi-currency support built in for continental expansion." },
        ].map((feature) => (
          <Card key={feature.title} className="hover:border-exobe-red/50 transition-colors">
            <CardHeader>
              <feature.icon className="h-10 w-10 text-exobe-red mb-2" />
              <CardTitle>{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="bg-card border rounded-2xl p-8 md:p-12">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
            <p className="text-muted-foreground">
              Fill in the form and our team will review your application within 24-48 hours.
              Once approved, you can start listing products immediately.
            </p>
            <ul className="space-y-3">
              {[
                "Create your vendor profile",
                "List unlimited products",
                "Accept payments via Stripe & PayPal",
                "Access analytics dashboard",
                "24/7 vendor support",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <div className="h-1.5 w-1.5 rounded-full bg-exobe-red" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Apply to Sell</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="shopName">Shop Name</Label>
                  <Input id="shopName" placeholder="Your brand name" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessEmail">Business Email</Label>
                  <Input id="businessEmail" type="email" placeholder="you@business.com" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" placeholder="+27 XX XXX XXXX" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="about">Tell us about your business</Label>
                  <Textarea id="about" placeholder="What do you sell? How long have you been in business?" />
                </div>
                <Button type="submit" className="w-full bg-exobe-red hover:bg-exobe-red/90">
                  Submit Application
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default SellPage;
