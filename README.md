# PickPlaces (frontend)

React + Vite client for the PlacePicker app. It talks to the API configured in
`VITE_API_BASE_URL`.

## Run locally

```bash
npm install
copy .env.example .env
npm run dev
```

`.env`:

```
VITE_API_BASE_URL=http://localhost:3000
```

## Build

```bash
npm run build
```

Output goes to `dist/`.

## Deploy on Vercel

1. Import this repository in Vercel.
2. Framework preset: **Vite**. Build command `npm run build`, output `dist`.
3. Add environment variable `VITE_API_BASE_URL` with the deployed API URL.
4. Deploy.

Vite inlines environment variables at build time, so after changing
`VITE_API_BASE_URL` you must redeploy.
