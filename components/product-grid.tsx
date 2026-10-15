import Link from "next/link";
import type { MapledRecord } from "@mapled/next";
import { formatPrice, imageUrl } from "@/lib/mapled";
import type { Product } from "@/mapled-types";

export function ProductGrid({ products, currency }: { products: MapledRecord<Product>[]; currency: string }) {
  if (products.length === 0) {
    return <p className="empty">No products here yet. Add one in Mapled and publish it.</p>;
  }

  return (
    <ul className="grid">
      {products.map((product) => {
        const image = product.data.images?.[0];
        const soldOut = product.data.stock === 0;
        return (
          <li key={product.id}>
            <Link href={`/products/${product.data.slug}`} className="product-card">
              <div className="thumb">{image ? <img src={imageUrl(image.image, 640)} alt={image["alt-text"] ?? ""} /> : null}</div>
              <span className="product-name">{product.data.name}</span>
              <span className="price">
                {formatPrice(product.data.price, currency)}
                {product.data["compare-at-price"] ? <s className="muted"> {formatPrice(product.data["compare-at-price"], currency)}</s> : null}
                {soldOut ? <span className="badge">Sold out</span> : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
