const Rating = ({ value, size = "sm" }: { value: number; size?: "sm" | "md" | "lg" }) => {
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);
  const sizeClass = size === "sm" ? "text-sm" : size === "md" ? "text-lg" : "text-xl";

  return (
    <div className={`flex items-center gap-0.5 ${sizeClass}`}>
      {stars.map((star) => (
        <span
          key={star}
          className={
            star <= Math.round(value)
              ? "text-yellow-500"
              : "text-muted-foreground/30"
          }
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default Rating;
