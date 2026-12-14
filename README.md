# Clortho

The keymaster. One Nuxt app serving public JWKS endpoints and an admin console for manual
key lifecycle operations. Private keys are returned exactly once at generation and never
persisted.

## I need to…

**Serve keys to a verifier** → point it at `GET /{set}/.well-known/jwks.json` (anonymous,
CORS `*`, cacheable ≤300s, cache window shrinks near retirement deadlines). Verifiers that
resolve keys from an issuer (Azure API Management `validate-jwt`, .NET `Authority`) use
`GET /{set}/.well-known/openid-configuration`, which returns `issuer` and `jwks_uri`.
Both URLs are shown with copy buttons on the set's admin page.

**Generate a key** → `/admin/{set}` → pick RS256 (RSA 3072), ES256 (P-256), or EdDSA
(Ed25519), Generate. The key is recorded as owned by the signed-in user. Copy the private key immediately: it is shown
once and cannot be recovered. First generation creates the set.

**Retire a key (planned rotation)** → confirm the replacement key is published and visible,
verifier caches have refreshed, and the signer has cut over. Then Retire → enter a future UTC
timestamp covering last old-key issuance + max token lifetime + clock skew. The key stays in
the JWKS until that deadline.

**Revoke a key (compromise)** → Revoke removes it from the JWKS at the next origin read.
Verifiers holding cached JWKS may trust it until their caches expire; cache TTL does not
bound total propagation across instances.

**The UI said "outcome unknown"** → the request may or may not have completed. Refresh the
key list and reconcile by creation time and creator. If a key was published whose private
half you never received, revoke it. Never regenerate blindly.

**Rename or delete a set** → click the pencil next to the set name to rename it; the name is
checked for availability as you type. The JWKS URL moves with the name, so update verifiers.
Delete is at the bottom of the set page and requires typing the name. Deleted sets are kept
as tombstones and their names become available again.

**Run it locally** →
```sh
npm install
cp .env.example .env   # fill in the Entra app registration and NUXT_APP_SECRET
npm run dev
```
Without `COSMOS_ENDPOINT` the app stores sets in SQLite (`.data/clortho.sqlite`). To use the
Cosmos emulator instead:
```sh
docker compose -f docker-compose.emulator.yml up -d
node scripts/provision.mjs   # creates the jwks database and sets container (PK /id)
```
then uncomment the `COSMOS_*` lines in `.env`.

**Run tests** → `npm test` (units). With `COSMOS_ENDPOINT`/`COSMOS_KEY` set and the emulator
up, integration tests (etag races, capacity, pagination) run too.

## Deployment (Azure Linux App Service)

- Start command: `node .output/server/index.mjs`. `NITRO_PORT` overrides `PORT`.
- Sign-in is Microsoft Entra OAuth handled by the app (`/auth/microsoft`), not Easy Auth.
  Register an app with redirect URI `{origin}/auth/microsoft` and set the `MICROSOFT_*`
  values. Anyone who can sign in to that tenant can administer keys; restrict access with
  the app registration's assignment requirement.
- App Settings: see `.env.example`. `NUXT_APP_SECRET` must be stable across restarts and
  instances or sessions are lost. Omit `COSMOS_KEY` to use managed identity; grant the
  identity a Cosmos data-plane role (Data Contributor) on the database. Provision the `jwks`
  database and `sets` container (PK `/id`) via IaC before first start.
- Health check path: `/healthz` (process liveness only; it does not probe Cosmos). Enable
  Always On. Configure `ADMIN_ORIGIN` to the exact site origin.

### Staging verification gates (before production approval)
1. Sign in, including a guest account if applicable; confirm the account menu shows the
   right name and object id.
2. Inspect the session cookie attributes (`HttpOnly`, `Secure`, `SameSite`). Replay an
   authenticated POST with correct/foreign/absent Origin; foreign and absent must get 403.
3. Anonymous JWKS fetch works, admin API without a session → 401, admin page → sign-in redirect.
4. Visibility button on a set page confirms one browser observation, not global propagation.

## Operational notes

- **Backup/restore risk**: restoring an old Cosmos document can republish a revoked key.
  Review key state after any restore; revoke anything that should not have returned.
- **Capacity**: 100 keys per set, 1 MiB document cap. Writes are rejected, never trimmed.
- **Concurrency**: all mutations are etag-conditional; a concurrent change surfaces as 409
  "modified concurrently; refresh and retry". Nothing retries automatically.
- Set names: lowercase, 1-64 chars, `a-z0-9-`, no reserved names (`admin`, `api`, `healthz`,
  `index`) or `_`/`.`/`nuxt` prefixes. A deleted or renamed-away name can be reused, and
  verifiers still pointed at it will then trust the new set's keys.
- **Name collisions (Cosmos)**: two admins creating the same name at the same moment can both
  succeed. The set is then disabled (JWKS returns 409) and both creators are told who they
  collided with; either can rename or delete their copy to resolve it.

## Theming

All look-and-feel lives in two files.

**Brand** (`app/app.config.ts`):

| Key | Used for |
|---|---|
| `brand.name` | Header wordmark and browser tab title |
| `brand.tagline` | Footer text |
| `brand.logo` | Header logo URL, e.g. `/logo.svg` in `public/`. Empty shows the gradient mark. |

**Colors and font** (`app/assets/scss/_tokens.scss`):

| Variable | Used for |
|---|---|
| `$base` | Neutral scale (50 to 950): surfaces, borders, text |
| `$accent` | Primary accent: buttons, focus rings, links, gradient start |
| `$accent2` | Secondary accent: gradient end |
| `$page` | Page background and glows, each a `(light, dark)` pair |
| `$font-body` | Body font stack |

Every token is `!default`, so a stylesheet can override without editing the file:

```scss
@use 'tokens' with (
   $page: (bg: (#fff, #111), glow-1: (transparent, transparent), glow-2: (transparent, transparent))
);
```

A replaced scale must define all eleven steps (50, 100 to 900, 950); a missing step leaves its
variable undefined. Tokens also compile to CSS custom properties (`--base-500`, `--accent-500`, `--page-bg`,
`--font-body`), so a plain CSS file loaded after `main.scss` can re-skin at runtime.
Components use Tailwind's `slate`/`indigo`/`violet` classes, which `_tailwind.scss` maps onto
these tokens. Dark mode follows the `.dark` class set by the theme slider.

To rebrand without touching this repo, add a [Nuxt layer](https://nuxt.com/docs/guide/going-further/layers)
that extends it and supplies its own `app.config.ts` and CSS.

## Architecture

One document per set (generated `id`, PK `/id`, `setName` field) holding the public-key array.
Delete sets `deletedAt` instead of removing the document. Storage is Cosmos DB or SQLite
behind the same interface (`server/utils/repo.ts`). Optimistic concurrency via `_etag`
(stale write → 412 → surfaced as 409). The public route
filters by lifecycle at read time, computes a content ETag, and caps cache freshness at the
nearest retirement deadline. Private material exists only in the generation response body
and the client's local reveal state.

Quality gates: `npm run build`, `npx vue-tsc --noEmit -p .nuxt/tsconfig.json`,
`npx vue-tsc --noEmit -p .nuxt/tsconfig.server.json`, `npm test`.
