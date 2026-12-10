import { WholesaleProductCard } from "@/components/wholesale-product-card";
import type { WholesaleProduct } from "@/lib/types";
import { useLoaderData } from "react-router";

function WholesaleProducts() {
  const products = useLoaderData<WholesaleProduct[]>();

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 pt-0">
      <h1 className="text-2xl font-semibold">محصولات عمده</h1>
      {products.length === 0 ? (
        <p>محصولی یافت نشد.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <WholesaleProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </main>
  );
}

export default WholesaleProducts;
