# Flash Trade Agent Skill

This is the **official Flash Trade developer skill** — the same one published on [docs.flash.trade](https://docs.flash.trade). It teaches AI agents (Cursor, Claude Code, etc.) how to work with Flash Trade: the REST API, WebSocket feeds, MCP server, TypeScript SDK, transaction building, positions, trigger orders, all of it.

Flash Trade is a pool-to-peer perpetual futures DEX on Solana. Up to 100x leverage, Pyth oracle pricing, forex/commodities/equities as virtual assets — you know the drill.

## Why does this repo exist?

Flash Trade put this skill on their docs site, which is great if you're reading it in a browser. What they *didn't* do is publish it as a GitHub repo you can install with:

```bash
npx skills add flash-trade/something
```

So here we are. This repo packages the official skill content in the [Agent Skills](https://agentskills.io/) format so you can actually install it into Cursor (or whatever agent you use) instead of copy-pasting markdown from the docs every time.

You're not getting a third-party rewrite — this is the real deal from Flash Trade's documentation, just repackaged so `npx skills` can find it.

## Install it

Once this repo is on GitHub, the one-liner is:

```bash
npx skills add <owner>/flash-trade-skill
```

Want it everywhere, not just this project?

```bash
npx skills add <owner>/flash-trade-skill -g
```

Cursor only:

```bash
npx skills add <owner>/flash-trade-skill -a cursor -y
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

## What you get

Inside `flash-trade/`:

- **SKILL.md** — the main brain. Intent router, critical rules, where to look next
- **ApiReference.md** — every REST endpoint, request/response shapes
- **TransactionFlow.md** — build → sign → submit, with examples in a few languages
- **WebSocketStreaming.md** — live positions, orders, prices
- **McpIntegration.md** — hook up the official `flash-trade-mcp` server
- **SdkReference.md** — TypeScript SDK for LP ops, staking, stuff the REST API doesn't cover
- **ProtocolConcepts.md** — pools, fees, leverage, degen mode, the domain stuff agents get wrong without help
- **ErrorReference.md** — all 69 error codes and what to do about them
- **Workflows/** — step-by-step guides for setup, querying data, building txs, managing positions
- **templates/** — a production-ready Python trading bot
- **examples/** — quick starts in cURL, TypeScript, and Python

## Using it day to day

After install, the agent should pick this up on its own when you talk about Flash Trade, trading bots, positions, the API, MCP, that kind of thing. You can also attach it manually with `@flash-trade` or type `/flash-trade` in Agent chat.

Some things that work well:

> Build a Python bot that opens a SOL long when price dips below $140

> Show my Flash Trade positions with live PnL

> Set up the Flash Trade MCP server for my agent

> Close half my ETH short and add a stop loss at $3,200

## Repo layout

```
flash-trade-skill/
├── README.md          ← you are here
├── skills.sh.json
└── flash-trade/       ← the actual skill (folder name = skill name)
    ├── SKILL.md
    ├── ApiReference.md
    ├── Workflows/
    ├── examples/
    └── templates/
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
- [Flash Trade MCP on GitHub](https://github.com/flash-trade/flash-trade-MCP) — the MCP server (separate from this skill, but they work together)
- [Agent Skills spec](https://agentskills.io/)
