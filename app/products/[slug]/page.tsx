import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderForm } from "@/components/order-form";
import { RichText } from "@/components/rich-text";
import { formatPrice, imageUrl, linked, mapled, storeSettings } from "@/lib/mapled";
import { ordersOpen } from "@/lib/orders";
import type { Category } from "@/mapled-types";

type Props = { params: Promise<{ slug: string }> };

// Pages of products that exist at build time are made then; a product
// published later gets its page on the first visit, without a deploy.
export async function generateStaticParams() {
  const { records } = await mapled.getRecords("products", { fields: ["slug"] });
  return records.map((product) => ({ slug: product.data.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await mapled.getRecordBySlug("products", (await params).slug, { fields: ["name"] });
  return product ? { title: product.data.name } : {};
}

export default async function ProductPage({ params }: Props) {
  const product = await mapled.getRecordBySlug("products", (await params).slug, { expand: ["category"] });
  if (!product) notFound();
  const store = await storeSettings();
  const category = linked<Category>(product, "category");
  const { stock } = product.data;
  const soldOut = stock === 0;

  return (
    <article className="product">
      <div className="gallery">
        {(product.data.images ?? []).map((item, i) => (
          <img key={`${item.image}-${i}`} src={imageUrl(item.image, 960)} alt={item["alt-text"] ?? ""} />
        ))}
        {(product.data.images ?? []).length === 0 ? <div className="thumb" /> : null}
      </div>
      <div>
        {category ? (
          <p className="meta">
            <Link href={`/categories/${category.data.slug}`}>{category.data.name}</Link>
          </p>
        ) : null}
        <h1>{product.data.name}</h1>
        <p className="price large">
          {formatPrice(product.data.price, store.currency)}
          {product.data["compare-at-price"] ? <s className="muted"> {formatPrice(product.data["compare-at-price"], store.currency)}</s> : null}
        </p>
        {soldOut ? <p className="badge">Sold out</p> : typeof stock === "number" && stock <= 5 ? <p className="meta">Only {stock} left</p> : null}
        <RichText>{product.data.description}</RichText>
        {product.data.sku ? <p className="meta">SKU {product.data.sku}</p> : null}
        {store.shippingInfo ? <p className="meta">{store.shippingInfo}</p> : null}
        {soldOut ? null : ordersOpen ? (
          <OrderForm product={product.data.slug} max={typeof stock === "number" ? stock : 10} />
        ) : (
          <p className="empty">This store doesn't take orders yet.</p>
        )}
      </div>
    </article>
  );
}
