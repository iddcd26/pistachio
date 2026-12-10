import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/types";
import { useLoaderData } from "react-router";

function Products() {
  const products = useLoaderData<Product[]>();

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 pt-0">
      <h1 className="text-2xl font-semibold">محصولات</h1>
      {products.length === 0 ? (
        <p>محصولی یافت نشد.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </main>
  );
}

export default Products;
