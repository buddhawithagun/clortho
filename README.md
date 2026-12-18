# Clortho (The Keymaster)

[![CI](https://img.shields.io/github/actions/workflow/status/faulkj/clortho/ci.yml?branch=main&label=CI)](https://github.com/faulkj/clortho/actions/workflows/ci.yml)
[![Node.js >=26](https://img.shields.io/badge/Node.js-%3E%3D26-5FA04E?logo=nodedotjs&logoColor=white)](package.json)
[![Nuxt 4.7.1](https://img.shields.io/badge/Nuxt-4.7.1-00DC82?logo=nuxt&logoColor=white)](package.json)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](package.json)
[![License: Kopimi](https://img.shields.io/badge/License-Kopimi-blue)](LICENSE.md)

One Nuxt app serving public JWKS endpoints and an admin console for manual
key lifecycle operations. Private keys are returned exactly once at generation and never
persisted.

## Contents

- [Quick start](#quick-start)
- [Sign-in and admin access](#sign-in-and-admin-access)
  - [Who can administer keys](#who-can-administer-keys)
- [Storage](#storage)
- [Usage](#usage)
  - [Serve keys to a verifier](#serve-keys-to-a-verifier)
  - [Generate a key](#generate-a-key)
  - [Retire a key](#retire-a-key-planned-rotation)
  - [Revoke a key](#revoke-a-key-compromise)
  - [Rename or delete a set](#rename-or-delete-a-set)
  - [Handle an unknown outcome](#handle-an-unknown-outcome)
- [Build and deployment](#build-and-deployment)
  - [Azure Linux App Service](#azure-linux-app-service)
  - [Staging verification](#staging-verification)
- [Operational notes](#operational-notes)
- [API tokens](#api-tokens)
- [Logging](#logging)
- [Theming](#theming)
- [Customizing messages](#customizing-messages)
- [Architecture](#architecture)
- [License](#license)

## Quick start

Requires **Node.js 26 or newer**. The default setup uses Microsoft Entra sign-in and SQLite.

```sh
npm install
cp .env.example .env
```

Before starting, fill in these values in `.env`:

- `MICROSOFT_CLIENT_ID`, `MICROSOFT_TENANT_ID`, and `MICROSOFT_CLIENT_SECRET` from your app registration.
- `ADMIN_GROUPS`: comma-separated Entra group **Object IDs**, not display names. Empty allowlists deny access.
- `NUXT_APP_SECRET`: generate a value with `openssl rand -base64 32` and keep it stable.

Register `http://localhost:3000/auth/microsoft` as a **Web** redirect URI and configure the
Microsoft Graph delegated permission **`User.Read`**. It covers the signed-in user's profile,
our group-membership check, and their photo; tenant consent policy may require admin approval.

```sh
npm run dev
```

Open `http://localhost:3000/admin` and sign in with an account in an allowed group.
For another provider or storage backend, use the configuration sections below.

## Sign-in and admin access

Set `AUTH_PROVIDER` to `microsoft` (default), `oidc`, `okta`, `google`, or `github`.
`/auth/login` uses that provider; other provider routes are disabled. Configure credentials
for only the selected provider in `.env` locally or environment settings in production.
No source changes are needed to change providers or allowlists.

Callback URLs and admin/logout same-origin checks use the incoming request URL; no origin
setting is required. HTTPS is required except on `localhost`, `127.0.0.1`, or `[::1]`.
Register the exact callback `{site-origin}/auth/{AUTH_PROVIDER}` with the provider.

Forwarded host/protocol headers are ignored. A reverse proxy must preserve the public `Host`
and use HTTPS upstream (or TLS passthrough), unless a trusted server adapter supplies the
external request URL. TLS termination with plain HTTP upstream is not supported for public
hosts. Restrict accepted hosts at ingress and prevent direct backend access; OAuth callbacks
must remain exact registered URLs, not wildcards.

| Provider | Required environment variables | Callback path |
|---|---|---|
| `microsoft` | `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_TENANT_ID` | `/auth/microsoft` |
| `oidc` | `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_ISSUER` | `/auth/oidc` |
| `okta` | `OKTA_CLIENT_ID`, `OKTA_CLIENT_SECRET`, `OKTA_ISSUER` | `/auth/okta` |
| `google` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `/auth/google` |
| `github` | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `/auth/github` |

Microsoft requires a lowercase tenant GUID, not `common`, `organizations`, or a domain,
and requests `User.Read`. OIDC/Okta issuers must be exact HTTPS URLs without trailing slashes,
queries, or fragments. Discovery must return the same issuer, with authorization, token,
and userinfo endpoints on that issuer's origin. OIDC/Okta/Google request `openid profile email`;
`OIDC_SCOPES`, `OKTA_SCOPES`, and `GOOGLE_SCOPES` add whitespace-separated scopes.
GitHub requests `read:user user:email`.

### Who can administer keys

**Empty allowlists deny everyone, including Microsoft users.** Rules are comma-separated
and combined with OR: matching any supported rule grants access.

| Setting | Matching |
|---|---|
| `ADMIN_EMAILS` | Exact verified email addresses, case-insensitive |
| `ADMIN_DOMAINS` | Exact verified email domains, case-insensitive; bare domains such as `example.com`, no wildcards or implicit subdomains |
| `ADMIN_GROUPS` | Exact case-sensitive group identifiers |

**Microsoft supports group authorization by default.** Set `ADMIN_GROUPS` to lowercase
Entra group object GUIDs; transitive membership is checked through Graph. Graph mail/UPN
fields are directory attributes, not verified-email claims, so by default `ADMIN_EMAILS` and
`ADMIN_DOMAINS` cannot grant Microsoft access. Because sign-in is pinned to a single tenant,
a deployment that trusts its own directory may set `TRUST_TENANT_EMAILS=1` to let email and
domain rules match Entra mail/UPN. Tenant sign-in or app assignment alone never grants access.

OIDC/Okta require a `groups` array in userinfo for group rules, or boolean `email_verified: true`
for email/domain rules. Configure these claims at the provider; requesting a scope alone
does not supply them. Google uses verified email; GitHub fetches a verified email, preferring
the primary address. Neither supports group rules.

`SYSADMIN_EMAILS` and `SYSADMIN_GROUPS` designate system administrators who bypass per-set
ownership restrictions. Matching follows the same rules as the admin lists; there is
deliberately no domain rule. Sysadmins are admitted implicitly and do not need `ADMIN_*`
entries. Keep this list short.

Sessions expire after eight hours. Each protected request rechecks the configured allowlists,
but email/group claims are login-time snapshots: directory membership changes can take up to
eight hours to affect access. Newly allowed Microsoft groups require signing in again.
Sign-out clears the local session, not the provider's SSO session. Microsoft photos use Graph;
Google/GitHub use supported provider photo hosts; OIDC/Okta use initials.

**Upgrading an existing deployment:** configure an allowlist before rollout (Microsoft needs
`ADMIN_GROUPS`). Existing sessions require signing in again. Keep `NUXT_APP_SECRET` stable.
Existing Microsoft key ownership is retained; changing providers does not transfer ownership.

## Storage

Without `COSMOS_ENDPOINT`, sets are stored in SQLite at `.data/clortho.sqlite`.
Set `SQLITE_PATH` to change the location; keep that file on persistent storage for deployment.

To use the Cosmos emulator, uncomment the `COSMOS_*` values in `.env`, then run:

```sh
docker compose -f docker-compose.emulator.yml up -d
node scripts/provision.mjs
```

Provisioning creates the `jwks` database and `sets` container with partition key `/id`.
For hosted Cosmos DB, set `COSMOS_ENDPOINT` and optionally `COSMOS_DATABASE` and
`COSMOS_CONTAINER`. Use `COSMOS_KEY` for key authentication or omit it for managed identity
in Azure, with a Cosmos data-plane role as described below.

## Usage

### Serve keys to a verifier

Point verifiers at `GET /{set}/.well-known/jwks.json` (anonymous, CORS `*`, cacheable ≤300s;
the cache window shrinks near retirement deadlines). Verifiers that resolve keys from an
issuer (Azure API Management `validate-jwt`, .NET `Authority`) use
`GET /{set}/.well-known/openid-configuration`, which returns `issuer` and `jwks_uri`.
Both URLs are shown with copy buttons on the set's admin page.

### Generate a key

Open `/admin/{set}`, pick RS256 (RSA 3072), ES256 (P-256), or EdDSA (Ed25519), then Generate.
The key is recorded as owned by the signed-in user. **Copy the private key immediately:**
it is shown once and cannot be recovered. First generation creates the set.

### Retire a key (planned rotation)

Confirm the replacement key is published and visible, verifier caches have refreshed, and
the signer has cut over. Then Retire and enter a future UTC timestamp covering last old-key
issuance + max token lifetime + clock skew. The key stays in the JWKS until that deadline.

### Revoke a key (compromise)

Revoke removes it from the JWKS at the next origin read. Verifiers holding cached JWKS may
trust it until their caches expire; cache TTL does not bound total propagation across instances.

### Rename or delete a set

Click the pencil next to the set name to rename it; the name is checked for availability as
you type. The JWKS URL moves with the name, so update verifiers. Delete is at the bottom of
the set page and requires typing the name. Deleted sets are kept as tombstones and their
names become available again.

### Handle an unknown outcome

If the UI says "outcome unknown", the request may or may not have completed. Refresh the
key list and reconcile by creation time and creator. If a key was published whose private
half you never received, revoke it. Never regenerate blindly.

## Build and deployment

```sh
npx vue-tsc --noEmit -p .nuxt/tsconfig.json
npx vue-tsc --noEmit -p .nuxt/tsconfig.server.json
npm run build
node .output/server/index.mjs
```

Set production environment variables in the host's configuration, including provider
credentials, an admin allowlist, and `NUXT_APP_SECRET`. Register the production OAuth callback
and verify the [request URL and proxy requirements](#sign-in-and-admin-access).

### Azure Linux App Service

- Start command: `node .output/server/index.mjs`. `NITRO_PORT` overrides `PORT`.
- Sign-in is handled by the app, not Easy Auth. Configure the provider, callback, and
  administrator allowlists described above.
- App Settings: see `.env.example`. `NUXT_APP_SECRET` must be stable across restarts and
  instances or sessions are lost. Omit `COSMOS_KEY` to use managed identity; grant the
  identity a Cosmos data-plane role (Data Contributor) on the database. Provision the `jwks`
  database and `sets` container (PK `/id`) via IaC before first start.
- Health check path: `/api/health` (checks storage; 200 when healthy, 503 when
  storage fails). Enable Always On. Verify the proxy exposes the public HTTPS
  request URL as described above.

### Staging verification

1. Sign in, including a guest account if applicable; confirm the account menu shows the
  right name and user ID. Verify allowed and denied accounts, and that empty allowlists deny access.
2. Inspect the session cookie attributes (`HttpOnly`, `Secure`, `SameSite`). Replay an
   authenticated POST with correct/foreign/absent Origin; foreign and absent must get 403.
3. Anonymous JWKS fetch works, admin API without a session → 401, admin page → sign-in redirect.

## Operational notes

- **Backup/restore risk**: restoring an old Cosmos document can republish a revoked key.
  Review key state after any restore; revoke anything that should not have returned.
- **Capacity**: 100 keys per set, 1 MiB document cap. Writes are rejected, never trimmed.
- **Concurrency**: all mutations are etag-conditional; a concurrent change surfaces as 409
  "modified concurrently; refresh and retry". Admin, owner and key writes
  reread and retry once on conflict; other mutations surface the 409.
- Set names: lowercase, 1-64 chars, `a-z0-9-`, no reserved names (`admin`, `api`, `index`) or `_`/`.`/`nuxt` prefixes. A deleted or renamed-away name can be reused, and
  verifiers still pointed at it will then trust the new set's keys.
- **Name collisions (Cosmos)**: two admins creating the same name at the same moment can both
  succeed. The set is then disabled (JWKS returns 409) and both creators are told who they
  collided with; either can rename or delete their copy to resolve it.

## API tokens

- **Set tokens** (`clts_...`) are created on the set page by its owner or
  admins. They can only read that set and generate, import, retire, or revoke
  its keys. They stop working when their creator can no longer manage the
  set.
- **Personal tokens** (`cltu_...`) are created under profile menu > "My API
  tokens" and act as you.

Every token request re-checks the token's creator against the `ADMIN_*` and
`SYSADMIN_*` allowlists, using the creator's most recent sign-in. Group
membership is only as fresh as that sign-in.

Expiry defaults to 180 days; Never is available. A token is shown once and can
be revoked at any time.
Tokens cannot create other tokens.

Send `Authorization: Bearer <token>`. Bearer requests skip the Origin check,
but POSTs still need `Content-Type: application/json`.

```sh
BASE=https://clortho.example.com/api/admin/sets/my-set
AUTH="Authorization: Bearer $TOKEN"
JSON='Content-Type: application/json'

curl -H "$AUTH" $BASE
curl -H "$AUTH" -H "$JSON" -d '{"alg":"ES256"}' $BASE/generate
curl -H "$AUTH" -H "$JSON" -d '{"retireAt":"2027-01-31T00:00:00Z"}' \
   $BASE/keys/<kid>/retire
curl -H "$AUTH" -H "$JSON" -d '{}' $BASE/keys/<kid>/revoke
```

The generate response contains the private key (`privateJwk`, `privatePkcs8`),
so pipe it straight to secure storage.

## Logging

`LOG_LEVEL`: `debug`, `info`, `warn`, or `error` (default `info`).

Every request gets an `x-request-id` (a valid incoming header is reused,
otherwise one is generated), echoed on the response and included on audit log
lines.

To ship entries elsewhere, add `server/plugins/log-sink.ts`:

```ts
export default defineNitroPlugin(nitroApp => {
   nitroApp.hooks.hook('clortho:log', entry => fetch('https://logs.example', {
      method: 'POST',
      body: JSON.stringify(entry)
   }))
})
```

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

## Customizing messages

Default UI text lives in `shared/messages/`. To change it, point
`MESSAGES_FILE` at a JSON file holding only the keys you want to override
(see `messages.example.json`). The file is deep-merged over the defaults at
startup and lives outside the source tree, so upgrades keep it. Text may use
`{name}` placeholders. Restart the server to apply changes. A
`messages.json` in the repo root is gitignored, so it is a safe local copy.

With Docker Compose:

```yaml
    volumes: [./messages.json:/config/messages.json:ro]
    environment:
      MESSAGES_FILE: /config/messages.json
```

## Architecture

One document per set (generated `id`, PK `/id`, `setName` field) holding the public-key array.
Delete sets `deletedAt` instead of removing the document. Storage is Cosmos DB or SQLite
behind the same interface (`server/utils/repo.ts`). Optimistic concurrency via `_etag`
(stale write → 412 → surfaced as 409). The public route
filters by lifecycle at read time, computes a content ETag, and caps cache freshness at the
nearest retirement deadline. Private material exists only in the generation response body
and the client's local reveal state.

## License

See [LICENSE.md](LICENSE.md) for the Kopimi license, including
commercial-use attribution and redistribution requirements.
