import type { Metadata } from "next";
import Link from "next/link";
import { storeSettings } from "@/lib/mapled";

export const metadata: Metadata = { title: "Thank you" };

type Props = { searchParams: Promise<{ number?: string | string[] }> };

export default async function ThanksPage({ searchParams }: Props) {
  const raw = (await searchParams).number;
  const number = typeof raw === "string" && /^MS-[A-Z0-9]{6}$/.test(raw) ? raw : null;
  const store = await storeSettings();

  return (
    <>
      <h1>Thank you for your order</h1>
      <p className="lead">
        {number ? <>Your order number is {number}. </> : null}
        We'll email you when it ships.
      </p>
      {store.supportEmail ? (
        <p>
          Questions about your order? Write to <a href={`mailto:${store.supportEmail}`}>{store.supportEmail}</a>.
        </p>
      ) : null}
      <p>
        <Link href="/">Back to the store</Link>
      </p>
    </>
  );
}
