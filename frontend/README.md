# Fashion Flair frontend

## Google sign-in setup

1. In Google Cloud Console, create an OAuth client ID with application type **Web application**.
2. Add your site origin to **Authorized JavaScript origins** (for local development, `http://localhost:3000`).
3. Add this exact URL to **Authorized redirect URIs**: `${NEXTAUTH_URL}/api/auth/callback/google` (locally: `http://localhost:3000/api/auth/callback/google`).
4. Copy `frontend/.env.example` to `frontend/.env.local` and set the Google client ID and secret, the canonical site URL, and a long random NextAuth secret.
5. Restart the Next.js server after changing environment values.

`NEXTAUTH_URL` must match the public origin users visit, including `https://` in production. Set `NEXTAUTH_SECRET` to a strong random value and keep both it and the Google client secret private. Configure the production OAuth origin and redirect URI in Google Cloud Console as well as the local ones.

The login page uses NextAuth's Google provider. Protected page visits return to the requested same-site URL after sign-in; guest access is available for one day.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
