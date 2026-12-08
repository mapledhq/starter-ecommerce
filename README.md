# Mapled starter: E-commerce

A store: products with prices and stock, categories, and an order form that writes orders to Mapled as live data. Built with Next.js (App Router) and [`@mapled/next`](https://www.npmjs.com/package/@mapled/next); every text on the site comes from a [Mapled](https://mapled.io) project made from the **E-commerce** template.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmapledhq%2Fstarter-ecommerce&env=MAPLED_KEY&envDescription=The%20delivery%20key%20from%20Mapled%3A%20project%20settings%20%E2%86%92%20Integrations%20%E2%86%92%20Your%20site&envLink=https%3A%2F%2Fapp.mapled.io)

## Run it in five minutes

You need Node.js 20.9 or newer.

1. In [Mapled](https://app.mapled.io), create a project from the **E-commerce** template (**New project** → **E-commerce**). It comes with **Products**, **Categories**, **Orders** and **Store settings**, and the sample content is already published.
2. Get the code: press **Use this template** on GitHub, or

   ```bash
   git clone https://github.com/mapledhq/starter-ecommerce.git my-site
   cd my-site
   ```

3. Copy the env file and paste your delivery key into `MAPLED_KEY` — project settings (the gear in the project's header) → **Integrations** → **Your site**:

   ```bash
   cp .env.example .env.local
   ```

4. Install and start:

   ```bash
   npm install
   npm run dev
   ```

Open http://localhost:3000. Change a text in Mapled, press **Review & publish**, and hard-reload the page (hold Shift and press reload). The site keeps what it read for up to an hour, and a hard reload makes the dev server read again.

## What's inside

| Page | Shows |
| --- | --- |
| `/` | featured and all products |
| `/categories/[slug]` | the products of a category |
| `/products/[slug]` | a product with its order form |
| `/orders/thanks` | the page after an order |

- `lib/mapled.ts` — the one client the site reads with, typed by `mapled-types.ts`.
- `mapled-types.ts` — the types of the template's content, written by `mapled types generate`.
- `app/api/mapled/revalidate` — refreshes the site when someone publishes.
- `app/api/mapled/preview` — the **Preview** button in Mapled opens drafts here.
- `app/api/mapled/release` and `<MapledLive />` in the layout — open tabs follow a publish without a reload.

Pages are rendered on the server and cached; rich text is Markdown with GitHub's tables, task lists and strikethrough, rendered with `react-markdown` and `remark-gfm` (never as raw HTML).

## Orders

The order form on a product page posts to `/api/orders` (`app/api/orders/route.ts`). The route reads the product's price and stock from Mapled — never from the request — and writes the order to the **Orders** collection with the server key. Orders are live data: they appear in Mapled at once, without a publish, with the status **Pending**. The customer's name, email and address are sensitive fields: the delivery API never serves them, and only your server, with the server key, reads them back.

Payment isn't part of the starter. Take it your way (a payment link, an invoice) and move the order to **Paid** in Mapled. Before you go live, put your host's rate limiting or a bot check in front of `/api/orders`: anyone who can open the site can post to it.

## Deploy

1. Deploy the repository to your host (the button above does it on Vercel) with `MAPLED_KEY` set and, to take orders, `MAPLED_SERVER_KEY`. The site is online now, but until the webhook of the next step is set a publish can take up to an hour to show on it.
2. In Mapled → **Integrations** → **Your site**, save `https://your-site.com/api/mapled/revalidate` as the **Revalidation webhook**. Copy the **Signing secret** it shows once into `MAPLED_WEBHOOK_SECRET` on your host, and redeploy.
3. Press **Send test ping**: the delivery shows up under **Recent deliveries** as Delivered. From now on every publish refreshes the site at once, and **Preview** in Mapled opens your drafts on it.

## Connect it with an AI agent

Instead of the steps above, an AI coding tool can do them. Open your copy of this repository in Claude Code, Grok Build, Codex or another agent that can edit its files. In Mapled, open the project, then project settings (the gear in the project's header) → **Integrations** → **Connect with AI**, copy the prompt and paste it into the agent's chat. The agent runs `npx -y @mapled/cli connect` and you press **Authorize** in the browser. The button shows while no AI client is connected to the project; with one connected already, ask the agent to run that command in the repository.

For a project made from a template Mapled gives the agent a short way: it puts the delivery key in place, deploys the site, saves the revalidation webhook and checks the result. It doesn't propose a setup plan, because the template's collections are already in the project. Two steps stay yours. The **Signing secret** of the webhook (step 2 of [Deploy](#deploy)), which the agent never sees. And the server key, which the store takes orders with: the agent runs `npx -y @mapled/cli env push` and gives you a link, an owner confirms the key there, and it goes to your host without being shown to the agent or put in the chat. Redeploy the site afterwards.

## Environment variables

| Variable | Needed | What it is |
| --- | --- | --- |
| `MAPLED_KEY` | yes | The delivery key: project settings (the gear in the project's header) → **Integrations** → **Your site**. It reads published content only. |
| `MAPLED_WEBHOOK_SECRET` | after the first deploy | The signing secret of the revalidation webhook (see [Deploy](#deploy)). Until it is set, `/api/mapled/revalidate` answers 503 and the site refreshes once an hour. |
| `MAPLED_SERVER_KEY` | to take orders | The server key, on the same screen. It writes orders to the **Orders** collection. Server only: never put it in client code or a `NEXT_PUBLIC_` variable. Without it the store shows its products and takes no orders. |

Keep them in `.env.local` on your machine and in your host's settings; never commit an env file.

## When the structure changes

Add a field or a collection in Mapled, then bring the types up to date and let TypeScript show what to change:

```bash
npx @mapled/cli auth login
npx @mapled/cli project link
npx @mapled/cli types generate
npx @mapled/cli doctor
```

`doctor` checks the whole integration — the key, the webhook, the preview route — from both sides. The [`@mapled/next` README](https://www.npmjs.com/package/@mapled/next) has every read, filter and option the client has.

Working with an AI agent? `npx skills add mapledhq/agent-kit -g` teaches it Mapled, and it can change the structure and the code together.

## License

MIT
