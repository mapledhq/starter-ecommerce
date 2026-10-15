import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product-grid";
import { allProducts, imageUrl, mapled, storeSettings } from "@/lib/mapled";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { records } = await mapled.getRecords("categories", { fields: ["slug"] });
  return records.map((category) => ({ slug: category.data.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await mapled.getRecordBySlug("categories", (await params).slug, { fields: ["name", "description"] });
  return category ? { title: category.data.name, description: category.data.description ?? undefined } : {};
}

export default async function CategoryPage({ params }: Props) {
  const category = await mapled.getRecordBySlug("categories", (await params).slug);
  if (!category) notFound();
  const store = await storeSettings();
  const products = await allProducts({ category: category.id });

  return (
    <>
      {category.data.image ? <img className="banner" src={imageUrl(category.data.image, 1280)} alt="" /> : null}
      <h1>{category.data.name}</h1>
      {category.data.description ? <p className="lead">{category.data.description}</p> : null}
      <ProductGrid products={products} currency={store.currency} />
    </>
  );
}
