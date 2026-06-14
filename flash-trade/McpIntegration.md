# MCP Integration

## What the MCP Server Is (and Is Not)

`flash-trade-mcp` is a **v1 natural-language transaction executor** for AI agents. An agent describes trading intent in plain language; the server **builds unsigned transactions**, optionally **signs** them with a local keypair, and **submits** them to Solana via the Flash Trade v1 REST API.

| It **is** | It is **not** |
|-----------|---------------|
| A v1 trading executor (build → sign → send) | A documentation or docs-serving MCP |
| A thin wrapper over the v1 REST API with Zod validation | A v2 / MagicBlock / basket-model MCP |
| ~30 typed MCP tools for markets, previews, and transactions | A replacement for reading this skill or [llms-full.txt](https://docs.flash.trade/flash-trade/llms-full.txt) |

**There is no v2 MCP today.** v2 integrations use the REST API, WebSocket, or the unpublished `flash-v2` SDK — not `flash-trade-mcp`.

Published on NPM as [`flash-trade-mcp`](https://www.npmjs.com/package/flash-trade-mcp). Source: [flash-trade/flash-trade-MCP](https://github.com/flash-trade/flash-trade-MCP).

> **Open question Q3:** This skill documents **v0.4.1** and **~30 tools** from prior skill metadata. DOCS.md (9118–9430) does not pin a version or tool count — confirm the latest release on [npm](https://www.npmjs.com/package/flash-trade-mcp) before production use.

The server adds:
- **Zod input validation** on every tool call
- **Formatted, AI-readable output** (structured JSON with computed fields)
- **Error normalization** (HTTP errors mapped to MCP error codes)
- **Transaction signing** via local Solana keypair (`sign_and_send` tool)

All trading logic lives in the Flash Trade v1 REST API; the MCP server does not implement execution rules itself.

---

## Quick Start

```bash
npx -y flash-trade-mcp
# or
bunx flash-trade-mcp
```

Minimum env:

| Variable | Required | Default | Purpose |
|----------|----------|---------|---------|
| `FLASH_API_URL` | Yes | — | Flash Trade API base URL (e.g. `https://flashapi.trade`) |
| `FLASH_API_TIMEOUT` | No | `30000` | HTTP timeout in milliseconds |
| `WALLET_PUBKEY` | No | — | Default wallet pubkey for transaction building |
| `KEYPAIR_PATH` | No | `~/.config/solana/id.json` | Local keypair file for `sign_and_send` |
| `SOLANA_RPC_URL` | No | `https://api.mainnet-beta.solana.com` | Solana RPC endpoint for `sign_and_send` |

---

## Multi-Editor Setup

Flash Trade MCP uses **local stdio transport** (`npx flash-trade-mcp`). Paste the same server block into your editor's MCP config; only the **top-level key name** differs for VS Code.

**Shared server block** (inside `mcpServers` or `servers`):

```json
"flash-trade": {
  "command": "npx",
  "args": ["-y", "flash-trade-mcp"],
  "env": {
    "FLASH_API_URL": "https://flashapi.trade"
  }
}
```

| Editor | Config file / path | Top-level key | Notes |
|--------|-------------------|---------------|-------|
| **Cursor** | MCP Settings (Cmd/Ctrl+Shift+P → "Open MCP Settings") | `mcpServers` | Reload MCP servers after save |
| **VS Code** (GitHub Copilot) | `mcp.json` via **MCP: Add Server** | `servers` | Not `mcpServers` — click **Start** in the file |
| **Claude Code** | `.mcp.json` (project) or `~/.claude.json` (global) | `mcpServers` | Merge into existing `mcpServers` if present |
| **Claude Desktop** | `claude_desktop_config.json` (Settings → Developer → Edit Config) | `mcpServers` | Fully quit and reopen the app |
| **Windsurf** | Cascade → hammer icon → Configure | `mcpServers` | Refresh MCP list after save |
| **Cline** | Cline panel → MCP Servers → Configure | `mcpServers` | Toggle server on in the panel |
| **OpenClaw** | `~/.openclaw/openclaw.json` | `mcpServers` | Then `openclaw gateway restart` |

### Unsupported hosts

| Host | Why unsupported |
|------|-----------------|
| **ChatGPT** | Remote HTTPS MCP only — cannot run local stdio (`npx`) servers |
| **Claude.ai (web)** | Same limitation — use Claude Desktop or Claude Code instead |

Full step-by-step editor instructions: Flash Trade docs MCP section (DOCS.md 9118–9430).

---

## Tool Catalog (~30 tools)

### Read tools (no transactions)

| Tool | Purpose |
|------|---------|
| `health_check` | Verify API connectivity |
| `get_markets` / `get_market` | List all perp markets or get one by pubkey |
| `get_pools` / `get_pool` | List liquidity pools or get one by pubkey |
| `get_custodies` / `get_custody` | List custody accounts or get one by pubkey |
| `get_prices` / `get_price` | All oracle prices or one by symbol |
| `get_positions` / `get_position` | List positions (optionally by owner) or get one by pubkey |
| `get_orders` / `get_order` | List orders (optionally by owner) or get one by pubkey |
| `get_pool_data` | Pool AUM, LP stats, utilization |
| `get_account_summary` | Complete wallet overview: positions + orders + prices |
| `get_trading_overview` | Trading-ready snapshot: markets + prices + pool utilization |

### Preview tools (calculations only)

| Tool | Purpose |
|------|---------|
| `preview_limit_order_fees` | Estimate fees before placing a limit order |
| `preview_exit_fee` | Estimate close cost for a position |
| `preview_tp_sl` | Calculate TP/SL prices and projected PnL (forward, reverse_pnl, reverse_roi modes) |
| `preview_margin` | Preview effect of adding/removing collateral |

### Transaction tools (return unsigned base64 transactions)

| Tool | Purpose |
|------|---------|
| `open_position` | Open a new perpetual position |
| `close_position` | Close or partially close a position |
| `reverse_position` | Close current + open opposite direction |
| `add_collateral` | Add collateral to reduce leverage |
| `remove_collateral` | Remove collateral to increase leverage |

### Trigger order tools (return unsigned base64 transactions)

| Tool | Purpose |
|------|---------|
| `place_trigger_order` | Place TP or SL on an existing position |
| `edit_trigger_order` | Edit price/size on an existing TP/SL |
| `cancel_trigger_order` | Cancel a single TP or SL order |
| `cancel_all_trigger_orders` | Cancel all TP/SL for a market + side |

### Signing tool

| Tool | Purpose |
|------|---------|
| `sign_and_send` | Sign a base64 transaction with local keypair and submit to Solana |

For full parameter details, see the MCP repo's `mcp/CLAUDE.md`.

---

## Typical AI Agent Workflow

```
1. health_check                          → Verify API is reachable
2. get_trading_overview                  → Markets, prices, pool utilization
3. get_account_summary(owner=<wallet>)   → Check existing positions and orders
4. open_position(input_amount="12.0")    → Build trade ($12+ for TP/SL support)
   → Show preview (fees, leverage, liquidation) to user
   → User approves
5. sign_and_send(transaction_base64)     → Sign and submit IMMEDIATELY
6. get_account_summary(owner=<wallet>)   → Verify position opened
7. preview_tp_sl                         → Calculate TP/SL levels
8. place_trigger_order                   → Add TP/SL
   → sign_and_send(transaction_base64)
9. close_position                        → When ready to exit
   → sign_and_send(transaction_base64)
```

**Critical timing:** Solana blockhashes expire in ~60 seconds on v1. Call `sign_and_send` immediately after user approval. If you get "Blockhash not found", re-call the transaction tool and sign again.

---

## When to Use MCP vs REST API

| Use Case | MCP Server | REST API |
|----------|-----------|----------|
| AI agent natural-language trading (v1) | Yes | — |
| Pre-validated inputs (Zod schemas) | Yes | — |
| Formatted, AI-readable outputs | Yes | — |
| Transaction signing built-in | Yes | — |
| v2 basket / session-key / MagicBlock flows | — | Yes ([ApiReferenceV2.md](ApiReferenceV2.md)) |
| Custom applications | — | Yes |
| Non-AI programmatic access | — | Yes |
| Maximum flexibility / raw responses | — | Yes |
| Browser-based apps | — | Yes |

The MCP server calls the same v1 REST API underneath. Use MCP for v1 agent workflows; use REST or SDK directly when you need v2 or full control.

---

## MCP Resources (Live Trading Data, Not Documentation)

The server exposes three MCP **resources** — cached snapshots of **live protocol and wallet state** from the API (~15s cache). They help agents avoid repeated tool calls; they do **not** serve static documentation.

| URI | Type | Description |
|-----|------|-------------|
| `flash://accounts` | Static | Snapshot of all pools, custodies, markets, and global config |
| `flash://positions/{owner}` | Template | Enriched positions for a wallet (PnL, leverage, liquidation) |
| `flash://orders/{owner}` | Template | Limit orders, TP, and SL orders for a wallet |

For protocol documentation, use this skill, [llms.txt](https://docs.flash.trade/flash-trade/llms.txt), or [llms-full.txt](https://docs.flash.trade/flash-trade/llms-full.txt) — not MCP resources.
