import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Store, ShoppingBag, Shield, TrendingUp, Star, Users, Globe } from "lucide-react";
import ProductList from "@/components/shared/product/product-list";
import { sampleData } from "@/db/sample-data";

const products = sampleData.products.map((p) => ({
  ...p,
  id: p.slug,
  createdAt: new Date(),
  category: { name: p.categorySlug, slug: p.categorySlug },
  categoryId: p.categorySlug,
  price: p.price,
}));

const HomePage = () => {
  return (
    <div>
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-exobe-black via-exobe-black/95 to-exobe-red/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-exobe-red/10 via-transparent to-transparent" />
        <div className="wrapper relative z-10">
          <div className="max-w-3xl space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-exobe-red/30 bg-exobe-red/10 text-exobe-red text-sm">
              <Star className="h-4 w-4" />
              Africa&apos;s Trusted Multi-Vendor Marketplace
            </div>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Your Marketplace.{""}
              <span className="text-gradient block mt-2">Your Africa.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
              eXobe connects African entrepreneurs with customers across the continent. 
              Whether you&apos;re launching a brand or looking for authentic products, 
              you&apos;ve found your home.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg" className="bg-exobe-red hover:bg-exobe-red/90 text-white px-8">
                <Link href="/search">
                  Start Shopping <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="px-8">
                <Link href="/sell">
                  Start Selling <Store className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 -mt-20 relative z-20">
        <div className="wrapper">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Store, label: "Verified Vendors", value: "500+" },
              { icon: ShoppingBag, label: "Products Listed", value: "10,000+" },
              { icon: Users, label: "Active Buyers", value: "50,000+" },
              { icon: Globe, label: "African Markets", value: "15+" },
            ].map((stat) => (
              <div key={stat.label} className="bg-card border border-border/50 rounded-xl p-6 text-center backdrop-blur-sm">
                <stat.icon className="h-8 w-8 mx-auto mb-3 text-exobe-red" />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="wrapper">
          <ProductList data={products as any} title="Featured Products" limit={4} />
          <div className="text-center mt-8">
            <Button asChild variant="outline">
              <Link href="/search">
                View All Products <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="wrapper">
          <div className="text-center mb-12">
            <h2 className="h1-bold mb-4">Why Choose eXobe?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built for African entrepreneurs, by entrepreneurs. We understand the unique challenges and opportunities of doing business in Africa.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Shield, title: "Trust & Verification", description: "Every vendor is verified. Every transaction is secure. Shop with confidence knowing you're dealing with legitimate African businesses." },
              { icon: TrendingUp, title: "Grow Your Business", description: "Access a growing customer base across Africa. Our platform provides the tools you need to scale from local to continental." },
              { icon: Globe, title: "Pan-African Reach", description: "Break borders. Sell to customers in multiple African countries. Multi-currency support coming soon." },
            ].map((feature) => (
              <div key={feature.title} className="bg-card border border-border/50 rounded-xl p-8 hover:border-exobe-red/50 transition-colors">
                <feature.icon className="h-12 w-12 text-exobe-red mb-4" />
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-exobe-red/10 to-rose-600/5">
        <div className="wrapper text-center">
          <h2 className="h1-bold mb-4">Ready to Transform Your Business?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-8 text-lg">
            Join thousands of African entrepreneurs already growing their business on eXobe.
            No monthly fees. Just a 7% transaction fee when you sell.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-exobe-red hover:bg-exobe-red/90 text-white px-8">
              <Link href="/sell/apply">Start Selling Today</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/search">Browse Products</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
