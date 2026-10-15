import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { draftMode } from "next/headers";
import { MapledLive } from "@mapled/next/live";
import { mapled, storeSettings } from "@/lib/mapled";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const store = await storeSettings();
  return { title: { default: store.name, template: `%s · ${store.name}` } };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const preview = (await draftMode()).isEnabled;
  const store = await storeSettings();
  const { records: categories } = await mapled.getRecords("categories", { fields: ["name", "slug"], sort: "name" });

  return (
    <html lang="en">
      <body>
        {preview ? (
          <div className="preview-bar">
            You are looking at drafts. <a href="/api/mapled/preview/exit">Exit preview</a>
          </div>
        ) : null}
        <header className="site-header">
          <div className="container">
            <Link href="/" className="brand">
              {store.name}
            </Link>
            <nav className="site-nav" aria-label="Categories">
              {categories.map((category) => (
                <Link key={category.id} href={`/categories/${category.data.slug}`}>
                  {category.data.name}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main>
          <div className="container">{children}</div>
        </main>
        <footer className="site-footer">
          <div className="container">
            {store.shippingInfo ? <p>{store.shippingInfo}</p> : null}
            {store.supportEmail ? (
              <p className="muted">
                Questions? <a href={`mailto:${store.supportEmail}`}>{store.supportEmail}</a>
              </p>
            ) : null}
          </div>
        </footer>
        <MapledLive />
      </body>
    </html>
  );
}
