import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
            <Link href="/sell/register">
              Register Your Business <ArrowRight className="ml-2 h-5 w-5" />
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

      <section className="bg-card border rounded-2xl p-8 md:p-12 text-center space-y-6">
        <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Complete our comprehensive business registration form. Our team will review your application
          within 24-48 hours. Once approved, you can start listing products immediately.
        </p>
        <Button asChild size="lg" className="bg-exobe-red hover:bg-exobe-red/90 text-white px-8">
          <Link href="/sell/register">
            Register Your Business <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </section>
    </div>
  );
};

export default SellPage;
