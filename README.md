# Buding Home — Merry Shipmas edition

A colorful Christmas home page for Buding, a lutino cockatiel, built for
[Merry Shipmas](https://app.merryshipmas.com) (Builder Nº 0016, @wang).

- **Live:** https://budinghome.fyi/
- **Main challenge:** Open Build
- **Power-Up:** Nebius Token Factory

## What it is

Buding's photos, videos, diary and a letter to Santa were scattered across a
phone gallery. Buding Home gathers them into one shareable page — for the
holiday edition it wears rainbow string lights, falling snow, a Merry
Shipmas section with countdown and rules, and a "hang a Christmas wish"
interaction.

## Nebius Token Factory usage

The wish interaction is backed by Nebius Token Factory's OpenAI-compatible
inference API:

- Endpoint: `POST /api/wish` (Cloudflare Pages Function,
  [`functions/api/wish.js`](functions/api/wish.js))
- Upstream: `https://api.tokenfactory.nebius.com/v1/chat/completions`
- Default model: `meta-llama/Meta-Llama-3.1-8B-Instruct-fast`
  (override with the `NEBIUS_MODEL` environment variable)
- The key is read from the `NEBIUS_API_KEY` environment variable only —
  it is never committed to this repo.
- If no key is configured or the API is unreachable, the endpoint returns a
  friendly canned reply from Buding, so the page never breaks for visitors.

### Try it

```bash
export NEBIUS_API_KEY=...        # from tokenfactory.nebius.com
node scripts/test-wish.mjs "希望布丁圣诞快乐，羽毛越来越黄！"
```

## Stack

Plain HTML/CSS/JS, no build step, hosted on Cloudflare Pages
(project `buding-home`, custom domain `budinghome.fyi`).
