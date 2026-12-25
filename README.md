# Digital Architect Portfolio

A responsive professional portfolio built with React, Tailwind CSS v4, and Vite. The existing Vercel Function at `api/chat.js` continues to provide the Gemini chatbot. The frontend never contains `GEMINI_API_KEY`.

## Development on Windows

Use Node.js and npm from PowerShell in the project directory:

```powershell
npm install
npm install --global vercel
```

The global Vercel CLI install is only needed once. To run the website and its API together, start this single command:

```powershell
npm run dev:api
```

Open `http://localhost:3001`. Vercel CLI runs the configured Vite development command and supplies its `PORT`; Vite uses that port. Do not run `npm run dev` at the same time, because that would start a second Vite server for the same project.

For frontend-only work, stop `dev:api` and run Vite by itself:

```powershell
npm run dev
```

Without Vercel setting `PORT`, standalone Vite uses `http://127.0.0.1:5173`. Chat requests need the Vercel Functions server, so use `npm run dev:api` when testing chat. Keep Gemini configuration server-side in `.env.local`; never rename it to a `VITE_` variable or paste its value into frontend code. If the Vercel CLI needs project settings, link this local project using the CLI and configure the required server environment values there.

Run the local checks with:

```powershell
npm test
npm run build
npm run build:pages
```

## GitHub Actions CI

The `CI` workflow runs on pushes and pull requests. It uses Node.js 22, runs `npm ci` and `npm test`, then checks both production builds. It has read-only repository permissions and does not deploy or publish the site.

## Separate production builds

Each target has its own base path and output folder, so running one build does not replace the other:

| Command | Base path | Output |
| --- | --- | --- |
| `npm run build` | `/` | `dist/vercel` |
| `npm run build:pages` | `/digital-architect-linktree/` | `dist/pages` |

Vercel uses the root-based build and continues to provide `/api/chat` from `api/chat.js`. `vercel.json` sets the output directory to `dist/vercel` and preserves the existing function duration.

## GitHub Pages, manual publishing

GitHub Pages serves static files and does not run the Vercel function. `.env.pages` is already configured to use the production Vercel chat endpoint. If that endpoint changes, update the URL before building:

```powershell
npm run build:pages
```

Publish the **contents** of `dist/pages` manually. In the branch selected for Pages, copy those files into its root (or into a `docs` folder and select that folder in **Settings → Pages → Deploy from a branch**). The Pages build already includes the `/digital-architect-linktree/` asset base. No automatic deployment workflow is included.

For example, after checking out your chosen publishing branch in a separate folder, copy the built files to its root with PowerShell:

```powershell
$PagesCheckout = 'C:\path\to\your\pages-checkout'
Copy-Item -Path .\dist\pages\* -Destination $PagesCheckout -Recurse -Force
```

Then review and publish that checkout manually. Keep the Vite source branch separate from the branch or folder selected in Pages settings.

`VITE_CHAT_API_URL` is public website configuration. For this project, it points to `https://links-sh.vercel.app/api/chat` (update `.env.pages` if the production domain changes). Do not put Gemini credentials or other secrets in `.env.pages`, `VITE_*` variables, or the Pages output.

## Production Rate Limiting & Gemini Quota

`api/chat.js` includes an in-memory per-IP limit (12 requests per 10 minutes), which resets on serverless cold starts and is not shared across concurrent instances. For durable protection in production:

- **Vercel Firewall (WAF):** In **Vercel Dashboard → Firewall → Rules**, add a custom rate-limit rule matching path `/api/chat` (e.g. `12` requests per `10 minutes` per IP address, action `Rate Limit` / `429`).
- **Allowed Origins:** Set `ALLOWED_ORIGINS` in Vercel project environment variables to include `https://links-sh.vercel.app`.
- **Gemini Quota:** Monitor daily/minute RPM and TPM usage in **Google AI Studio → Usage & Billing** so free-tier spikes (`429`/`503`) are caught early.

## Project structure

```text
api/chat.js                 Existing CommonJS Vercel Function (Gemini integration)
lib/profile.js              Server-side adapter reading src/data/profile.json
src/data/profile.json       Single source of truth for profile facts and links
public/images/              Optimized public avatar used by Vite
src/components/             React page, profile, link, effect, and chatbot components
src/hooks/                  Theme, motion, and conversation lifecycles
src/services/chatApi.js     Frontend request adapter
src/data/profile.mjs        Existing public display facts and links
src/styles/                 Tailwind entry and specialized effects
```

## Search engine configuration

The primary production domain is `https://links-sh.vercel.app/`. `index.html` contains the canonical URL, Open Graph and Twitter metadata, structured `Person`/`ProfilePage` JSON-LD, and a crawlable `<noscript>` identity fallback. `public/robots.txt` permits crawling and points search engines to `public/sitemap.xml`.

## Chat privacy

Chat messages are processed by Google Gemini when the assistant is enabled. On the free tier, Google may use messages to improve its products. Avoid sending sensitive personal information. Visitor messages and AI replies render as React text and safe Markdown; only HTTPS and valid `mailto:` links are clickable.

The assistant does not generate code. Common direct code requests are answered by the API before it contacts Gemini, so those requests do not use Gemini tokens.

Before keeping the public assistant enabled, review Google's [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms) for the current audience and region requirements. The terms restrict API clients directed toward or likely to be accessed by people under 18, and require Paid Services for API clients available to users in the EEA, Switzerland, or the UK. `store: false` prevents Interactions API conversation storage; it does not change the service's billing or data-use tier.
