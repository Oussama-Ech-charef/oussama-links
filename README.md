# Oussama Ech-Charef — Portfolio (Linux Terminal Edition)

A responsive, Linux terminal-inspired personal portfolio and bio-link website for **Oussama Ech-Charef**, built with **React 19**, **Tailwind CSS v4**, and **Vite 8**, featuring an integrated **Google Gemini** AI chatbot styled as a native Linux terminal (`root@oussama:~/chatbot`).

- **Live Site:** [https://oussama-links.vercel.app/](https://oussama-links.vercel.app/)
- **Design System:** Linux Terminal Edition — `#0f0f0f` / `#0a0505` / `#d41111` / `Space Grotesk` & `JetBrains Mono` / `2px` sharp radius

---

## Features

- **Linux Terminal UI:** Red grid background, ambient glow orbs, corner bracket framing, window title bar (`>_ root@oussama:~$ ./initialize_portfolio.sh`), status LED indicators, and subtle glitch heading accents.
- **Terminal Profile Panel:** Sharp profile frame with subtle scanlines and live identity/status typing animation.
- **Command-Line Links & Socials:** Sharp `2px` endpoint cards (`./portfolio`, `./github`, `./linkedin`, `./mastodon`) and direct social channels (`WhatsApp`, `X`, `Email`) with consistent red accent icons.
- **Terminal AI Chatbot (Google Gemini):** Powered by the serverless function at `api/chat.js`. Displays user prompts as `root@oussama:~$` blocks and AI replies as syntax-colored `[AI] OUTPUT` with quick command chips (`./skills.sh`, `./projects.sh`, `./contact.sh`, `./services.sh`).
- **Mobile-Safe & Accessible:** Hover effects are scoped to `@media (hover: hover) and (pointer: fine)` so touch scrolling never gets stuck, `prefers-reduced-motion` is respected, and the custom cursor is desktop-only.
- **SEO Ready:** Preserves canonical URL, Open Graph, Twitter Cards, `google-site-verification`, JSON-LD (`Person`, `ProfilePage`, `WebSite`), `robots.txt`, `sitemap.xml`, and a `<noscript>` fallback.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS v4 |
| Styling | Custom CSS Variables, `Space Grotesk`, `JetBrains Mono` |
| Backend / AI | Vercel Serverless Function (`api/chat.js`), Google Gemini API |
| Markdown | `react-markdown`, `remark-gfm`, `remark-breaks` |
| Testing | Node.js Test Runner (`node --test`) |
| Hosting | Vercel |

---

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Run the frontend (Vite)

```bash
npm run dev
```

Standalone Vite runs at `http://127.0.0.1:5173`.

### 3. Run frontend + Gemini API together (Vercel CLI)

```bash
npm install --global vercel
npm run dev:api
```

Opens `http://localhost:3001` with `/api/chat` active. Keep `GEMINI_API_KEY` server-side in `.env.local`.

### 4. Test & Build

```bash
npm test
npm run build
npm run build:pages
```

---

## Project Structure

```text
api/chat.js               CommonJS Vercel Function (Gemini integration)
lib/profile.js            Server-side adapter reading src/data/profile.json
public/
  images/image.png        Profile avatar
  robots.txt              Crawler rules
  sitemap.xml             XML sitemap
src/
  components/             ProfileCard, ActionLinks, SocialLinks, ChatLauncher, ChatWidget
  data/                   profile.json (single source of truth) & profile.mjs
  hooks/                  useChat, useMotionEffects
  services/chatApi.js     Frontend API adapter
  styles/                 index.css (tokens + chat markdown) & effects.css (terminal UI)
  App.jsx                 Main terminal window shell
```

---

## Author

**Oussama Ech-Charef** — Junior Web Developer & Mobile Development Student (Tangier, Morocco)  
- Website: [https://oussama-links.vercel.app/](https://oussama-links.vercel.app/)
- GitHub: [@Oussama-Ech-charef](https://github.com/Oussama-Ech-charef)
- LinkedIn: [oussamaech-charef](https://linkedin.com/in/oussamaech-charef)
- X: [@oussamaEcharef](https://x.com/oussamaEcharef)

---

## License

All rights reserved — see the [LICENSE](LICENSE) file for details.
