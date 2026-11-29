# PageOrgin

A responsive React and Vite implementation of the PageOrgin reference screens. The artwork and four concept thumbnails are cropped from the supplied designs. The interface, navigation, cards and form use editable React components.

## Run locally

Install Node.js 22 or later. Open a terminal in the extracted `pageorgin` folder.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` to generate the production site in `dist/`, then `npm run preview` to serve that build locally.

## Enable form email

1. Copy `.env.example` to `.env.local`. In Windows PowerShell, run `Copy-Item .env.example .env.local`.
2. Create a Web3Forms access key for the inbox that should receive enquiries. See the [Web3Forms setup guide](https://docs.web3forms.com/getting-started/installation).
3. Set `VITE_WEB3FORMS_ACCESS_KEY` to the issued key. Set `VITE_CONTACT_EMAIL` to the address you want displayed on the site. Email delivery uses the inbox linked to the access key.
4. Restart the Vite server or rebuild the production site, then send a test enquiry and check the connected inbox.

The default contact email is `hello@example.com`. With the example access key or no key, submitting a valid form displays the demo status and sends no request. Once configured, the form sends the visitor's name, reply email, optional phone number, project type, selected pricing plan (when applicable) and message. The site displays submission success only after Web3Forms confirms it.

Set `VITE_WHATSAPP_NUMBER` with the country code to open a chat with your business. Fill the four social URL variables to activate those links. Without a configured number, the WhatsApp link opens the installed app without a preset recipient. All `VITE_` values are included in the public frontend.

## Project structure

```text
pageorgin/
  public/art/             Reference artwork and project thumbnails
  src/
    components/           Header, Hero, Services, Projects, About, Pricing, Contact and Footer
                          Each section has its own .jsx and .css
    api/web3forms.js      Form submission and API error handling
    data/                 Services, navigation and public site settings
    App.jsx               Assembles sections
    global.css            Typography, colors and shared styles
    main.jsx              React entry point
  .env.example            Contact and social configuration
  index.html
  package.json
  package-lock.json
  vite.config.js
```

The four projects are portfolio concepts. Each card opens a dedicated detail page with a Back to Projects link. Ask About This Style preselects the matching project type in the contact form. The footer includes short starter privacy and terms copy that can be updated in `src/components/Footer.jsx`.

## PageOrigin AI Assistant (feature branch)

The floating assistant is loaded when opened. It answers common questions from `src/chat/knowledge.js` without a network call and uses `/api/chat` for questions requiring AI. The verified facts, starting prices and demo links in that file must be updated whenever the public service, pricing or project data changes. Unknown questions fall back to the contact form if AI is not configured or is unavailable. Contact details entered in chat are redirected to the contact form instead of being sent to the AI provider.

The same server handler can run as a Cloudflare Pages Function (`functions/api/chat.js`) or as a Worker with static assets (`worker/index.js` and the **separate** `wrangler.worker.jsonc`). The existing `wrangler.jsonc` is unchanged. Confirm which Cloudflare product and branch controls are connected to this repository before enabling the endpoint. A local Vite server has no Function backend; FAQ answers still work there.

### Secure AI configuration

1. Create a Gemini API key in Google AI Studio on a free-tier project. Check the model and actual quota available in that project. The default server model is `gemini-2.5-flash-lite`; `GEMINI_MODEL` may override it with a supported model. Do not enable paid billing to run this feature.
2. For Cloudflare Pages, set `GEMINI_API_KEY` as an **encrypted secret**, and optionally set `GEMINI_MODEL` and `CHAT_DAILY_LIMIT` as server-side variables in the Cloudflare project settings. Never use `VITE_` for the Gemini key. Keep production and preview settings separate.
3. Create a free Workers KV namespace and bind it as `CHAT_BUDGET` to the Pages Function. Configure two Cloudflare rate-limit bindings: `CHAT_RATE_LIMIT` (3 requests / 60 seconds per visitor key) and `CHAT_GLOBAL_LIMIT` (30 requests / 60 seconds per Cloudflare location, key `pageorigin-chat`). Use unique numeric namespace IDs in your account. If using Workers static assets instead, adapt the example in `wrangler.worker.jsonc` and bind the KV namespace. The Worker and Pages routes fail closed to FAQ fallback until **all** of the key, both rate-limit bindings and KV binding exist.
4. Redeploy the preview branch and test an open-ended question. The free-tier Gemini API may use submitted prompts and responses to improve Google's products. Ask visitors not to put personal or confidential information in chat; lead details belong in the existing contact form or a customer-initiated WhatsApp message.

`CHAT_DAILY_LIMIT` defaults to 40 AI requests per UTC day (configurable from 1 to 500). KV's eventual consistency means this is a **soft usage limit**, not an exact billing cap. Rate-limit bindings are also approximate per Cloudflare location. Google API quota and free-tier status must be verified for the actual project before launch. Avoid a billing-enabled key if zero spend is required.

For local server testing, copy `.dev.vars.example` to `.dev.vars` and keep that file untracked. The example contains placeholders only. Run `node --test tests/chat.test.js` and `npm run build` to validate changes; test Pages Functions in a Cloudflare preview because Vite alone serves only the static UI.

### Search appearance and release

The existing `/favicon.png` is a 96×96 square PNG, so the original image is retained. After deployment, inspect the public favicon URL, homepage HTML and crawler access. In Google Search Console, use URL Inspection on `https://pageorigin.in/` and request indexing after production deployment; Google controls when or whether the favicon and brand spelling appear in results. Monitor Search Console queries for `PageOrigin` and `Page Origin`. Keep the brand and official Instagram name consistent; genuine project credits and relevant business profiles can strengthen brand recognition over time.

Review the feature branch diff and preview before merging. To roll back after a future merge, revert the merge commit and redeploy the previous production commit. Neither this branch nor a pull request changes the production site until the production branch is merged or deployed.
