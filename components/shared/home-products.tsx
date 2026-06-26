"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getHomeProducts, HomeProductItem } from "@/lib/actions/home.actions";

const HomeProducts = () => {
  const [products, setProducts] = useState<HomeProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHomeProducts()
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("HomeProducts fetch error:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="prod-card">
            <div className="prod-thumb bg-muted animate-pulse" />
            <div className="prod-body">
              <div className="h-3 bg-muted rounded animate-pulse w-2/3 mb-2" />
              <div className="h-4 bg-muted rounded animate-pulse w-full mb-2" />
              <div className="h-3 bg-muted rounded animate-pulse w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground text-sm">
        No products available yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {products.map((p) => (
        <Link key={p.id} href={`/product/${p.slug}`} className="prod-card">
          <div
            className="prod-thumb"
            style={{
              background: p.image
                ? undefined
                : "linear-gradient(135deg,#2a1014,#13131599)",
            }}
          >
            {p.image ? (
              <Image
                src={p.image}
                alt={p.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 400px"
                unoptimized
              />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="#F6F6F4" strokeWidth="1.2">
                <path d="M12 4a2 2 0 1 0-2 2"/>
                <path d="M12 6l9 6-2 2-7-4-7 4-2-2 9-6Z"/>
                <path d="M5 16h14l-1 4H6l-1-4Z"/>
              </svg>
            )}
          </div>
          <div className="prod-body">
            <div className="prod-vendor">
              {p.shopName}{p.shopLocation ? ` · ${p.shopLocation}` : ""}
            </div>
            <h3>{p.name}</h3>
            <div className="prod-meta">
              <div className="prod-price">
                <strong className="price-amount" data-usd={p.price}>
                  ${p.price.toFixed(2)}
                </strong>
                <span className="alt-price">Switch currency above</span>
              </div>
              <div className="prod-rating">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7L12 17l-6.3 3.9 1.7-7L2 9.2l7.1-.6Z"/>
                </svg>
                {p.sales > 0 ? `${p.sales} sold` : "New"}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default HomeProducts;
