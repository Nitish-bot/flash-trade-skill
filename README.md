# Flash Trade Agent Skill

This is the **official Flash Trade developer skill** — the same content published on [docs.flash.trade](https://docs.flash.trade). It teaches AI agents (Cursor, Claude Code, etc.) how to work with Flash Trade: REST APIs (v1 and v2), WebSocket feeds, MCP server, TypeScript SDKs, transaction building, positions, trigger orders, and more.

Flash Trade is a pool-to-peer perpetual futures DEX on Solana. Up to 100x leverage (500x Degen Mode), Pyth oracle pricing, forex/commodities/equities as virtual assets.

## v1 and v2 — co-equal generations

Flash Trade has **two fully supported generations**. Neither is deprecated — choose based on integration needs:

| | **v1** | **v2** |
|---|--------|--------|
| **Best for** | Mature REST + flash-sdk + MCP; SWAP paths; `positionKey` model | MagicBlock Ephemeral Rollup; basket model; session keys; ~30–50 ms fills |
| **API base** | `https://flashapi.trade` | `https://flashapi.trade/v2` |
| **TypeScript SDK** | [`flash-sdk`](https://www.npmjs.com/package/flash-sdk) on npm (`>= 3.1.10` recommended — confirm latest, Q6) | [`flash-v2`](https://github.com/flash-trade/examples-v2) — **clone only**, not on npm |
| **MCP** | `flash-trade-mcp` v0.4.1 / ~30 tools (v1 NL executor — confirm latest, Q3) | **No v2 MCP** |

### flash-v2 clone (v2 SDK)

The v2 typed client lives in the official starter monorepo:

```bash
git clone https://github.com/flash-trade/examples-v2.git
cd examples-v2
bun install          # requires Bun >= 1.1.0
bun run typecheck    # quality gate
bun run lifecycle    # dry-run account walkthrough
```

Consume from your project via Bun `workspace:*` (inside the monorepo) or `"flash-v2": "file:../path/to/examples-v2/packages/flash-v2"`. See `flash-trade/SdkV2.md` in this skill.

## Install it

```bash
npx skills add nitish-bot/flash-trade-skill
```

Want it everywhere, not just this project?

```bash
npx skills add nitish-bot/flash-trade-skill -g
```

Cursor only:

```bash
npx skills add nitish-bot/flash-trade-skill -a cursor -y
```

Cloned it locally? That works too:

```bash
npx skills add ./flash-trade-skill --skill flash-trade -y
```

The CLI drops it into `.agents/skills/flash-trade/` and wires it up for Cursor automatically.

### Or just copy the folder

Old school works fine:

```bash
cp -R flash-trade ~/.cursor/skills/flash-trade
```

For a single project:

```bash
cp -R flash-trade .cursor/skills/flash-trade
```

The folder has to be named `flash-trade` — that matches the `name:` in the frontmatter of `SKILL.md`.

## Why does this repo exist?

Flash Trade put this skill on their docs site, which is great if you're reading it in a browser. What they *didn't* do is publish it as a GitHub repo you can install with:

```bash
npx skills add flash-trade/something
```

So here we are. This repo packages the official skill content in the [Agent Skills](https://agentskills.io/) format so you can actually install it into Cursor (or whatever agent you use) instead of copy-pasting markdown from the docs every time.

You're not getting a third-party rewrite — this is the real deal from Flash Trade's documentation, just repackaged so `npx skills` can find it.

## What you get

Inside `flash-trade/`:

- **SKILL.md** — main entry: v1/v2 intent router, critical rules, version pins
- **ApiReference.md** / **ApiReferenceV2.md** — REST endpoints (v1 and v2)
- **SdkReference.md** / **SdkV2.md** — TypeScript SDKs (flash-sdk on npm; flash-v2 via clone)
- **Gotchas.md** — 22 mandatory v2 agent guardrails
- **McpIntegration.md** — v1 natural-language transaction executor (not a docs server)
- **WebSocketStreaming.md** / **WebSocketStreamingV2.md** — live feeds
- **TransactionFlow.md** — build → sign → submit (v1 + v2 dual-RPC)
- **ProtocolConcepts.md** / **ProtocolReference.md** — domain knowledge
- **ErrorReference.md** / **ErrorReferenceV2.md** — on-chain error codes
- **CliReference.md** / **PartnerReferral.md** / **OnChainAddresses.md** — CLI, referral program, pubkeys
- **Workflows/** — setup, querying, building txs, v2 lifecycle and trading
- **templates/** — Python v1 bot + TypeScript v2 bot skeleton
- **examples/** — v1 quick starts; v2 READMEs pointing at [examples-v2](https://github.com/flash-trade/examples-v2)

## Version metadata

| Component | Value | Notes |
|-----------|-------|-------|
| v1 REST API | `https://flashapi.trade` | Public, no auth |
| v2 REST API | `https://flashapi.trade/v2` | MagicBlock / basket model |
| flash-sdk (v1) | `>= 3.1.10` recommended | Confirm on npm (Q6) |
| flash-trade-mcp | v0.4.1 / ~30 tools | v1 only; confirm on npm (Q3) |
| flash-v2 | clone [examples-v2](https://github.com/flash-trade/examples-v2) | Bun >= 1.1.0; not on npm |

## Using it day to day

After install, the agent should pick this up on its own when you talk about Flash Trade, trading bots, positions, the API, MCP, that kind of thing. You can also attach it manually with `@flash-trade` or type `/flash-trade` in Agent chat.

Some things that work well:

> Build a Python bot that opens a SOL long when price dips below $140

> Show my Flash Trade positions with live PnL

> Set up the Flash Trade MCP server for my agent

> Close half my ETH short and add a stop loss at $3,200

> Walk me through v2 basket setup and open a SOL long on the Ephemeral Rollup

## Repo layout

```
flash-trade-skill/
├── README.md          ← you are here
├── skills.sh.json
└── flash-trade/       ← the actual skill (folder name = skill name)
    ├── SKILL.md
    ├── ApiReference.md
    ├── ApiReferenceV2.md
    ├── SdkV2.md
    ├── Gotchas.md
    ├── Workflows/
    ├── examples/
    │   ├── api-quickstart/
    │   ├── websocket-bot/
    │   ├── v2-lifecycle/      → points to examples-v2
    │   ├── v2-tap-trade/
    │   └── v2-copy-trade/
    └── templates/
        ├── api-trading-bot.py
        └── v2-trading-bot.ts
```

## Sanity check before publishing

Make sure the CLI can see the skill:

```bash
npx skills add . --list
```

Should show `flash-trade`. If it does, you're good.

## Links

- [Flash Trade](https://flash.trade)
- [Flash Trade Docs](https://docs.flash.trade) — where the official skill content lives
- [examples-v2](https://github.com/flash-trade/examples-v2) — v2 starter + flash-v2 SDK
- [Flash Trade MCP on GitHub](https://github.com/flash-trade/flash-trade-MCP) — the MCP server (v1; separate from this skill)
- [Agent Skills spec](https://agentskills.io/)
