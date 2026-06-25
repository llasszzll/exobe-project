import { cn } from "@/lib/utils";

const ProductPrice = ({
  value,
  className,
  discountValue,
}: {
  value: number;
  className?: string;
  discountValue?: number | null;
}) => {
  const stringValue = value.toFixed(2);
  const [intValue, floatValue] = stringValue.split(".");

  return (
    <div className="flex items-center gap-2">
      <p className={cn("text-2xl font-bold", discountValue && "line-through text-muted-foreground text-lg", className)}>
        <span className="text-xs align-super">R</span>
        {intValue}
        <span className="text-xs align-super">.{floatValue}</span>
      </p>
      {discountValue && (
        <p className="text-2xl font-bold text-exobe-red">
          <span className="text-xs align-super">R</span>
          {discountValue.toFixed(2).split(".")[0]}
          <span className="text-xs align-super">.{discountValue.toFixed(2).split(".")[1]}</span>
        </p>
      )}
    </div>
  );
};

export default ProductPrice;
