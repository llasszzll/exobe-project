"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface RatingProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  size?: "sm" | "md" | "lg";
}

const Rating = React.forwardRef<HTMLDivElement, RatingProps>(({ className, value, size = "sm", ...props }, ref) => {
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);
  const sizeClass = size === "sm" ? "text-sm" : size === "md" ? "text-lg" : "text-xl";

  return (
    <div ref={ref} className={cn("flex items-center gap-0.5", sizeClass, className)} {...props}>
      {stars.map((star) => (
        <span
          key={star}
          className={star <= Math.round(value) ? "text-yellow-500" : "text-muted-foreground/30"}
        >
          ★
        </span>
      ))}
    </div>
  );
});
Rating.displayName = "Rating";

export { Rating };
