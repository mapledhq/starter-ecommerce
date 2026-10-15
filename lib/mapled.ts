import { assetUrl, createClient, type ListOptions, type MapledRecord } from "@mapled/next";
import type { MapledSchema } from "@/mapled-types";

const key = process.env.MAPLED_KEY;
if (!key) {
  throw new Error(
    "MAPLED_KEY is not set. Copy .env.example to .env.local and paste the delivery key from Mapled: project settings → Integrations → Your site.",
  );
}

/** The delivery key: published content only, safe on the server and in the browser. */
export const deliveryKey: string = key;

/** Unset in your site: the client reads https://api.mapled.io. */
export const apiUrl = process.env.MAPLED_API_URL || undefined;

/** One client for the whole site, typed by mapled-types.ts. */
export const mapled = createClient<MapledSchema>({ key: deliveryKey, apiUrl });

/** An image field's value is an asset id: this is its URL, resized on Mapled's side. */
export function imageUrl(id: string, width: number): string {
  return assetUrl(id, { width, apiUrl });
}

/** A one-to-one relation attached with `expand`, or null. */
export function linked<T>(record: MapledRecord<unknown>, field: string): MapledRecord<T> | null {
  const value = record.expanded?.[field];
  return value && !Array.isArray(value) ? (value as MapledRecord<T>) : null;
}

/** Every product the filter matches, by name. A list answers at most 100 records: this reads on, from the
    same release, until it has them all. */
export async function allProducts(filter?: ListOptions["filter"]) {
  const first = await mapled.getRecords("products", { filter, sort: "name", limit: 100 });
  const products = [...first.records];
  while (products.length < first.total) {
    const next = await mapled.getRecords("products", { filter, sort: "name", limit: 100, offset: products.length, release: first.release });
    if (next.records.length === 0) break;
    products.push(...next.records);
  }
  return products;
}

/** 24 and "USD" → "$24.00". A currency code Intl doesn't know is shown as it is. */
export function formatPrice(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

/** The store's settings, with the currency every price is in. */
export async function storeSettings(): Promise<{ name: string; currency: string; supportEmail: string | null; shippingInfo: string | null }> {
  const settings = await mapled.getSingle("store-settings");
  return {
    name: settings?.data["store-name"] ?? "My store",
    currency: settings?.data.currency ?? "USD",
    supportEmail: settings?.data["support-email"] ?? null,
    shippingInfo: settings?.data["shipping-info"] ?? null,
  };
}
