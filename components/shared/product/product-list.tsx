const ProductList = ({
  data,
  title,
  limit,
}: {
  data: any[];
  title?: string;
  limit?: number;
}) => {
  const products = limit ? data.slice(0, limit) : data;

  return (
    <div className="my-10">
      {title && <h2 className="h2-bold mb-6">{title}</h2>}
      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product: any) => (
            <ProductCard key={product.slug || product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-muted-foreground">No products found</p>
        </div>
      )}
    </div>
  );
};

import ProductCard from "./product-card";
export default ProductList;
