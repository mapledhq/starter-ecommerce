import { mapled } from "@/lib/mapled";
import { orderNumber, ordersOpen, placeOrder } from "@/lib/orders";

/** The product page's order form posts here. The price and the stock come
    from Mapled, never from the request; the order is written to the Orders
    collection, where it waits as Pending. Payment isn't part of the starter:
    take it on your side (a payment link, an invoice) and move the order to
    Paid in Mapled.

    This route is open to anyone who can reach the site: put your host's
    rate limiting or a bot check in front of it before you go live. */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(req: Request): Promise<Response> {
  if (!ordersOpen) return fail(503, "This store doesn't take orders yet.");

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail(400, "Send the order as a JSON object.");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "Send the order as a JSON object.");
  }

  const slug = text(body.product, 200);
  const quantity = typeof body.quantity === "number" && Number.isInteger(body.quantity) ? body.quantity : NaN;
  const name = text(body.name, 200);
  const email = text(body.email, 254);
  const address = text(body.address, 1000);
  const note = typeof body.note === "string" && body.note.trim() ? body.note.trim().slice(0, 1000) : null;
  if (!slug) return fail(400, "Choose a product.");
  if (!(quantity >= 1 && quantity <= 10)) return fail(400, "Order between 1 and 10 at a time.");
  if (!name) return fail(400, "Enter your name.");
  if (!email || !EMAIL.test(email)) return fail(400, "Enter a valid email address.");
  if (!address) return fail(400, "Enter a shipping address.");

  // the product as published now, not as a cached page showed it
  const product = await mapled.getRecordBySlug("products", slug, { revalidate: 0 });
  if (!product) return fail(404, "This product isn't for sale anymore.");
  const stock = product.data.stock;
  if (typeof stock === "number" && stock < quantity) {
    return fail(409, stock > 0 ? `Only ${stock} left — order fewer.` : "This product is sold out.");
  }

  const number = orderNumber();
  const price = product.data.price;
  await placeOrder({
    "order-number": number,
    status: "Pending",
    items: [{ product: product.data.name, sku: product.data.sku ?? null, quantity, price }],
    total: Math.round(price * quantity * 100) / 100,
    "customer-name": name,
    "customer-email": email,
    "shipping-address": address,
    "placed-at": new Date().toISOString(),
    note,
  });
  return Response.json({ number }, { status: 201 });
}
