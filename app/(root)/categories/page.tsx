import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORIES } from "@/lib/constants";
import { ArrowRight } from "lucide-react";

const CategoriesPage = () => {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h1 className="h1-bold">Browse Categories</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover products across all categories. Whether you&apos;re shopping for electronics, 
          fashion, or home goods, find exactly what you need.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {CATEGORIES.map((cat) => (
          <Link key={cat.slug} href={`/search?category=${cat.slug}`}>
            <Card className="group hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer overflow-hidden">
              <CardContent className="p-6 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-exobe-red/10 flex items-center justify-center mx-auto group-hover:bg-exobe-red/20 transition-colors">
                  <span className="text-2xl">{cat.name.charAt(0)}</span>
                </div>
                <h3 className="font-semibold group-hover:text-exobe-red transition-colors">
                  {cat.name}
                </h3>
                <div className="flex items-center justify-center text-sm text-muted-foreground group-hover:text-exobe-red transition-colors">
                  Browse <ArrowRight className="ml-1 h-3 w-3" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoriesPage;
