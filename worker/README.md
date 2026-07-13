# IDEXCY auth-proxy — Cloudflare Worker

Proxies `login` / `register` requests to the upstream D1 API with CORS.

## Deploy

```bash
cd worker
npm install
npx wrangler login          # once
npx wrangler deploy
```

You'll get a URL like `https://idexcy-auth-proxy.<your-subdomain>.workers.dev`.

## Local dev

```bash
npx wrangler dev
```

## Point the frontend at the Worker

In `src/hooks/useAuth.tsx`, replace the `supabase.functions.invoke("auth-proxy", ...)`
call with a `fetch("https://idexcy-auth-proxy.<your-subdomain>.workers.dev", { method: "POST", body: JSON.stringify({ action, ...payload }) })`.

## Request shape

`POST /` with JSON:
- Login:    `{ "action": "login", "email": "...", "password": "..." }`
- Register: `{ "action": "register", "name": "...", "email": "...", "password": "..." }`

Response: `{ ok: true, data: {...} }` or `{ ok: false, error: "..." }`.
