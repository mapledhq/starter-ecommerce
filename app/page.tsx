import { ProductGrid } from "@/components/product-grid";
import { allProducts, storeSettings } from "@/lib/mapled";

export default async function Home() {
  const store = await storeSettings();
  const products = await allProducts();
  const featured = products.filter((product) => product.data.featured);

  return (
    <>
      {featured.length > 0 ? (
        <section>
          <h1>Featured</h1>
          <ProductGrid products={featured} currency={store.currency} />
        </section>
      ) : null}
      <section>
        <h2>All products</h2>
        <ProductGrid products={products} currency={store.currency} />
      </section>
    </>
  );
}
