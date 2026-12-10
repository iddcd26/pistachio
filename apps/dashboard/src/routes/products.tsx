import { Button } from "@/components/ui/button";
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
            <li key={product.id} className="min-w-0 rounded-lg border p-4">
              <h2 className="wrap-break-word font-semibold">{product.title}</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <dt>قیمت</dt>
                  <dd>{product.price.toLocaleString("fa-IR")}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>وضعیت موجودی</dt>
                  <dd>{product.inStock ? "موجود" : "ناموجود"}</dd>
                </div>
              </dl>
              <Button
                type="button"
                variant="outline"
                className="mt-4 w-full"
                aria-label={`ویرایش ${product.title}`}
              >
                ویرایش
              </Button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default Products;
