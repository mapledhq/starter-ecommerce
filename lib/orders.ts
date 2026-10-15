import { createAppClient } from "@mapled/next";
import { apiUrl } from "@/lib/mapled";

/** Orders are live data: the site's server writes them with the server key,
    and they show up in Mapled at once, without a publish. The key stays on
    the server — this module is imported by the route handler only. */
const serverKey = process.env.MAPLED_SERVER_KEY;

/** Without the key the store shows its products and takes no orders. */
export const ordersOpen = Boolean(serverKey);

const db = serverKey ? createAppClient({ serverKey, apiUrl }) : null;

export type NewOrder = {
  "order-number": string;
  status: "Pending";
  items: { product: string; sku: string | null; quantity: number; price: number }[];
  total: number;
  "customer-name": string;
  "customer-email": string;
  "shipping-address": string;
  "placed-at": string;
  note: string | null;
};

export async function placeOrder(order: NewOrder): Promise<void> {
  if (!db) throw new Error("MAPLED_SERVER_KEY is not set.");
  await db.create("orders", order);
}

/** A short number people can read out: MS-K3F9Q2 */
export function orderNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `MS-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}
