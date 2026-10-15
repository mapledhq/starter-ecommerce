"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

/** Posts the order to /api/orders and opens the thank-you page. */
export function OrderForm({ product, max }: { product: string; max: number }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          product,
          quantity: Number(form.get("quantity")),
          name: form.get("name"),
          email: form.get("email"),
          address: form.get("address"),
          note: form.get("note"),
        }),
      });
      const answer = (await res.json().catch(() => ({}))) as { number?: string; error?: string };
      if (!res.ok || !answer.number) {
        setError(answer.error ?? "The order didn't go through. Try again.");
        return;
      }
      router.push(`/orders/thanks?number=${encodeURIComponent(answer.number)}`);
    } catch {
      setError("The order didn't go through. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="order-form" onSubmit={submit}>
      <label>
        Quantity
        <input name="quantity" type="number" min={1} max={Math.max(1, Math.min(10, max))} defaultValue={1} required />
      </label>
      <label>
        Name
        <input name="name" autoComplete="name" maxLength={200} required />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" maxLength={254} required />
      </label>
      <label>
        Shipping address
        <textarea name="address" autoComplete="street-address" rows={3} maxLength={1000} required />
      </label>
      <label>
        Note <span className="muted">(optional)</span>
        <textarea name="note" rows={2} maxLength={1000} />
      </label>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="button" disabled={sending}>
        {sending ? "Placing the order…" : "Place the order"}
      </button>
    </form>
  );
}
