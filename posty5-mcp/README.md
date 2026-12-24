# @posty5/mcp

Every Posty5 service — short links, QR codes, hosted HTML pages and social
publishing — as [Model Context Protocol](https://modelcontextprotocol.io)
tools, for any AI assistant. One package holds the tool catalogue, the server
that serves it, and a stdio binary for clients that launch local servers.

**Learn more:** [https://posty5.com](https://posty5.com)

---

## 🔌 Two ways to connect

| | Hosted (recommended) | Local (stdio) |
| --- | --- | --- |
| What you add to the assistant | A URL: `https://mcp.posty5.com/t/<token>/mcp` | A command: `npx -y @posty5/mcp` |
| Where you get it | Posty5 → Account settings → API keys → **MCP link** | Posty5 → Account settings → API keys (any key) |
| Access level and toolsets | Chosen in the dashboard when the link is made | Environment variables (below) |
| Attribution of what it creates | Signed: Posty5 knows it came through MCP | Declared: recorded as reported |

The hosted server runs this package; the URL embeds a token shown once — treat
it like a password.

## 🖥️ Local (stdio)

Needs Node.js 20 or later.

```json
{
  "mcpServers": {
    "posty5": {
      "command": "npx",
      "args": ["-y", "@posty5/mcp"],
      "env": {
        "POSTY5_API_KEY": "your-api-key",
        "POSTY5_MCP_TOOLSETS": "short-links,qr-codes",
        "POSTY5_MCP_ACCESS": "write"
      }
    }
  }
}
```

| Variable | Required | Meaning |
| --- | --- | --- |
| `POSTY5_API_KEY` | yes | The API key every call uses. Never printed. |
| `POSTY5_MCP_TOOLSETS` | no | Comma list of toolsets (below). Default: `account,short-links,qr-codes,html-hosting,social-publisher`. |
| `POSTY5_MCP_ACCESS` | no | `read`, `write` (default) or `full`. |
| `POSTY5_AI_MODEL` | no | The model to record when a call does not name one. |
| `POSTY5_BASE_URL` | no | API base URL (default `https://api.posty5.com`). |

The server writes the protocol to stdout and everything else to stderr.

## 🧰 Toolsets

| Toolset | On by default | What it covers |
| --- | --- | --- |
| `account` | always | Who the connection is, credits, credit transfers (read-only), live operation prices |
| `short-links` | ✅ | Short links, their controls (availability, password, routing, A/B split, UTM, pixels, health checks), tags and link campaigns |
| `qr-codes` | ✅ | QR codes of every type, QR templates, download links (PNG / SVG / print PDF) and scannability checks |
| `html-hosting` | ✅ | Hosted pages, their variables, form submissions |
| `social-publisher` | ✅ | Workspaces, connected accounts, posts to every platform |
76 tools in all; `listToolsets()` and `listTools()` describe them.

The store toolsets (`store`, `store-catalog`, `store-orders`, `store-shipping`,
`store-dropshipping`) left this package in 2.0.0: the Online Store Builder is
now Storvivo, and its tools are in [`@storvivo/mcp`](https://www.npmjs.com/package/@storvivo/mcp).

**Credit transfers** are read-only here: `account_get_credit_transfer_eligibility`
(can the account send — Business plan only — how many, and can it still receive
one on Free) and `account_list_credit_transfers` (sent and received, newest
first, counterparty masked). Sending is done by the user in the Posty5
dashboard; no tool sends credits.

## 🔐 Access levels and confirmation

- `read` — lists and gets only.
- `write` — also creates and updates.
- `full` — also deletes and removals from social platforms.

A tool above the connection's level is not listed and is refused if called.
Irreversible or paid tools take `confirm`: called without `confirm: true` they
change nothing and answer with what they would do (and the live price when the
action is charged), so the assistant can ask the user first.

### Batches

`short_link_create_many` and `qr_code_create_many` create 1–25 items in one
call and always take `confirm`: a batch costs up to 25 times the base price.
A refused row is reported and skipped. `qr_code_create_many` with `zip: true`
runs a bulk job and answers a **signed link to a ZIP of the images** that
expires within minutes; `qr_code_get_bulk_job` reports a job still running and
hands out fresh links. Webhook endpoints are not exposed through MCP.

### Date filters on lists

`short_link_list`, `qr_code_list`, `html_page_list` and `social_post_list`
take `fromDate` / `toDate` (`YYYY-MM-DD`) to list what was created in a date
window — "the QR codes I created last week" is one call. The API applies the
window only when both are sent, in whole UTC days; a malformed date is refused
before any call. The account history takes the same pair.

### Visit analytics

`short_link_get_analytics` and `qr_code_get_analytics` (read) answer visits,
unique visitors, a day/week/month series and breakdowns (channel, country,
device, OS, browser, referrer, language) for one link or QR code over a date
range. Bots are excluded and reported as `botVisits`; data starts at
`meta.analyticsStartedAt`; breakdowns the owner's plan does not include are
listed in `meta.locked` with the plan that unlocks them. For a static QR code
the numbers are visits to its Posty5 page, not scans. No credits.

### Short link controls

`short_link_create` / `short_link_update` take `tags`, `campaignId`, `health`
and the controls `access` (start, end, visit limit, fallback URL, password),
`routing` (up to 20 ordered rules), `variants` (0 or 2–5), `utm`, `pixels`
and `pixelsConsentAcknowledged`. Per visit: access, then routing (first match),
then variants, else the target.

| Tool | Access | What it does |
| --- | --- | --- |
| `short_link_set_rules` | write | Changes only the control sections given |
| `short_link_list_tags` | read | The account's distinct tags |
| `short_link_check_health` | write | Queues a destination check; the result shows later in `short_link_get` |
| `short_link_campaign_list` / `_get` | read | Campaigns, with link count and visits |
| `short_link_campaign_create` / `_update` | write | Name, description, colour, default UTM, archive |
| `short_link_campaign_delete` | full, `confirm` | `detach: true` removes the campaign from its links first |

A link password is write-only: no result ever carries it (only
`access.hasPassword`), and the hosted activity log drops it from the stored
arguments. `pixelsConsentAcknowledged` is for the user to confirm, not the
assistant.

### QR downloads and scannability

| Tool | Access | Input | Answer |
| --- | --- | --- | --- |
| `qr_code_render` | read | `qrCodeId`, `format` (`png` / `svg` / `pdf`), `presetId?` (print size), `customMm?` (with `custom`), `dpi?` (150 / 300 / 600, PNG with a preset) | `{ url, expiresAt, expiresInMinutes, format, presetId?, sizeMm?, sizePx? }` — a signed link (about 1 hour), never the image itself |
| `qr_code_check_scannability` | read | exactly one of `qrCodeId` / `templateId`, `presetId?`, `customMm?` | `{ verdict, checks, symbol }` — `good` / `warning` / `poor`, each check with an English message |

A plain PNG works on every plan; SVG, PDF, a print size or a DPI may be
refused by the plan — the tool relays the API's message and adds that a plain
PNG is available. `dpi` without `presetId`, `dpi` on SVG/PDF and `custom`
without `customMm` are refused before any call. The preset list comes from
`@posty5/qr-design`. Designs themselves stay in the dashboard and the SDKs:
there is no template create/update tool (QD-D9). No credits.

### Dynamic QR codes

`qr_code_create` makes **dynamic** codes by default (`mode: "dynamic"`): the
image encodes the code's Posty5 link, so `qr_code_update` can change the
target later without reprinting. Wi-Fi codes are always static. Left out on
`qr_code_update`, `mode` keeps the stored mode. Dynamic codes take optional
scan rules in `access` (`activeFrom`, `expiresAt`, `maxVisits`,
`fallbackUrl`; `null` clears them, Starter plan or above) and retargeting
`pixels` with `pixelsConsentAcknowledged` (Pro plan or above; the
acknowledgement is for the user to confirm, not the model). `qr_code_list`
filters by `mode`.

### QR content types

`qr_code_create` / `qr_code_update` take every QR type through `type` — no
extra tool:

| `type` | Fields | Mode |
| --- | --- | --- |
| `freeText`, `email`, `wifi`, `call`, `sms`, `url`, `geolocation` | flat fields (`text`, `email`, `wifiName`, …) | dynamic by default; Wi-Fi static |
| `vcard` | `vcard` object: `firstName` or `organization`, phones, emails, … | **static by default** (a dynamic card is a public page) |
| `event` | `event` object: `title`, `startsAt` (ISO 8601), `timezone` (IANA), `allDay` | dynamic by default |
| `whatsapp` | `whatsapp` object: `phoneNumber`, `message` | dynamic by default |
| `review` | `review` object: `platform`, Google `placeId` or `url` | dynamic by default |
| `social` | `social.profiles`: 1–12 (`handle` or `url`); static takes one | dynamic by default |
| `appStore` | `appStore` object: `androidUrl`, `iosUrl`, `fallbackUrl` | always dynamic |
| `file` | `fileBase64` (≤ 5 MB decoded, `data:` prefix accepted), `fileName`, `mimeType` (PDF, JPEG, PNG, WebP) | always dynamic |

`qr_code_create_many` rows keep the first seven types.

## 🏷️ What gets recorded

Every tool that creates or changes something takes `aiModel` — the assistant
writes its exact model id. Records created through MCP carry
`createdFrom: "mcp"` and an `agentOrigin`: the MCP client (from the protocol)
and that model. Retrying a write with the same `idempotencyKey` returns the
first result instead of doing it twice.

## 🧩 Embedding the server

```ts
import { createPosty5McpServer, listTools } from "@posty5/mcp";
import { serveStdio } from "@modelcontextprotocol/server/stdio";

serveStdio(() => createPosty5McpServer({ apiKey: process.env.POSTY5_API_KEY, access: "read", toolsets: ["short-links"] }));

console.log(listTools({ access: "read" }).map((tool) => tool.name));
```

`createPosty5McpServer(options)` returns an `McpServer` from
[`@modelcontextprotocol/server`](https://www.npmjs.com/package/@modelcontextprotocol/server) v2
(protocol revisions 2025-era and 2026-07-28). A host supplies
`connection(call)` — the key, base URL and extra headers each call uses (the
package builds the SDK client) — `hooks` to refuse or log calls
(`beforeToolCall` may set `call.callId`, which the agent header carries), and
`idempotencyStore` to share replay protection across processes.

### Over HTTP

```ts
import http from "node:http";
import { createPosty5McpNodeHandler } from "@posty5/mcp";

const handler = createPosty5McpNodeHandler({
  sessionSecret: process.env.SESSION_SECRET!,
  allowedOrigins: [], // no browser origin may call; desktop and server clients send none
  resolve: async (req) => (await isValid(req)) ? { options: { access: "read", connection: () => ({ apiKey: "…" }) } } : { refusal: { status: 401, message: "Create a new MCP link." } },
});
// Loopback only: on every interface, anyone on the network could call it.
http.createServer((req, res) => void handler(req, res)).listen(3021, "127.0.0.1");
```

One handler serves the 2026-07-28 protocol and, statelessly, the 2025 era.
`resolve` runs per request, so each request's server lists exactly what its
options allow. A 2025-era client names itself only at `initialize`; the
handler hands that identity back as a signed `Mcp-Session-Id`, which the
client echoes, so its later tool calls are attributed to it on any process.
Express: pass `req.body` as the third argument.

Security: `resolve` is the only gate, so it must authenticate every request
(never hand out a fixed key unchecked). Listen on `127.0.0.1` unless the
server is meant to be public, and set `allowedOrigins` so a web page cannot
reach a local server through DNS rebinding. A host's own errors (from
`beforeToolCall` or `connection()`) reach `afterToolCall` as
`outcome.errorMessage`; the model only reads a fixed sentence.

Output: CommonJS and ES modules, with type definitions; the binary is CommonJS.

## 📖 Guide

Connecting Claude, ChatGPT, Cursor, VS Code and other clients, step by step:
[guide.posty5.com](https://guide.posty5.com).
