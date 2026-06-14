---
name: flash-trade
description: Integrates Flash Trade perpetual futures DEX on Solana via REST API, TypeScript SDK, MCP server, and WebSocket streaming. Covers transaction building, position management, trigger orders, and liquidity provision. Use when building on Flash Trade, integrating the Flash Trade API, developing trading bots, managing Flash Trade positions or liquidity, or working with flash-sdk, flash perpetuals, or flash perps.
---

# Flash Trade Developer Integration

Flash Trade is a pool-to-peer perpetual futures DEX on Solana. Up to 100x leverage (500x Degen Mode), Pyth oracle pricing, virtual asset support (forex, commodities, equities).

**Program ID (Mainnet):** `FLASH6Lo6h3iasJKWDs2F8TkW2UKf3s15C8PMGuVfgBn`
**Program ID (Devnet):** `FTPP4jEWW1n8s2FEccwVfS9KCPjpndaswg7Nkkuz4ER4`
**flash-sdk (v1) recommended minimum:** `>= 3.1.10` (highest documented version gate; confirm latest on [npm](https://www.npmjs.com/package/flash-sdk) — open question Q6)

**v2 REST API base:** `https://flashapi.trade/v2`  
**flash-trade-mcp (v1 only):** v0.4.1 / ~30 tools — confirm latest on [npm](https://www.npmjs.com/package/flash-trade-mcp) (open question Q3; no v2 MCP)

## v1 vs v2 — When to Use Which

Flash Trade has two co-equal, fully supported generations. Choose based on your integration needs — neither is deprecated.

| Use **v1** when you need… | Use **v2** when you need… |
|---------------------------|---------------------------|
| Mature REST API + flash-sdk + MCP | MagicBlock Ephemeral Rollup + basket model |
| Classic `positionKey` identity | Basket PDA identity (`owner + marketSymbol + side`) |
| SWAP collateral paths (`swapAndOpen`, `closeAndSwap`) | Gasless/session-key UX |
| Single Solana RPC mental model | Dual-RPC (base chain vs Ephemeral Rollup) |
| MCP natural-language transaction execution | Limit-order edit/cancel via REST |

See [ApiReferenceV2.md](ApiReferenceV2.md), [Workflows/V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md), [Workflows/V2Trading.md](Workflows/V2Trading.md), and [SdkV2.md](SdkV2.md).

## Integration Surfaces (Choose Your Path)

| Surface | Best For | Language | Complexity |
|---------|----------|----------|------------|
| **REST API (v1)** | Classic positionKey model, SWAP paths, MCP | Any (HTTP) | Low |
| **REST API (v2)** | MagicBlock basket model, session keys, limit edit/cancel | Any (HTTP) | Low–Medium |
| **WebSocket** | Real-time position/order/price feeds | Any (WS) | Low |
| **MCP Server (v1)** | AI agent NL transaction execution (build → sign → send) | MCP clients | Low |
| **Rust CLI (`flash`)** | Terminal trading, LP, FLP staking | Rust binary | Medium |
| **TypeScript SDK (v1)** | Direct on-chain control, flash-sdk (`>= 3.1.10`) | TypeScript | High |
| **TypeScript SDK (v2)** | flash-v2 client (clone [examples-v2](https://github.com/flash-trade/examples-v2); requires **Bun ≥ 1.1.0**) | TypeScript + Bun | Medium |

## Quick Start (REST API)

```bash
# Set your API base URL
export FLASH_API_URL="https://flashapi.trade"

# Get all markets
curl $FLASH_API_URL/raw/markets

# Get current prices
curl $FLASH_API_URL/prices

# Get wallet positions (enriched with PnL)
curl $FLASH_API_URL/positions/owner/<WALLET_PUBKEY>

# Open position (returns preview + unsigned transaction)
curl -X POST $FLASH_API_URL/transaction-builder/open-position \
  -H "Content-Type: application/json" \
  -d '{
    "inputTokenSymbol": "USDC",
    "outputTokenSymbol": "SOL",
    "inputAmountUi": "100.0",
    "leverage": 5.0,
    "tradeType": "LONG",
    "owner": "<WALLET_PUBKEY>"
  }'
```

## Intent Router

Route by integration generation first, then by operation.

### Generation router

| Need | Generation | Reference |
|------|------------|-----------|
| SWAP collateral (`swapAndOpen`, `closeAndSwap`), `positionKey` model | **v1** | [ApiReference.md](ApiReference.md) |
| Basket PDA, session keys, MagicBlock / Ephemeral Rollup, dual-RPC | **v2** | [ApiReferenceV2.md](ApiReferenceV2.md) |
| MCP natural-language transaction execution | **v1 only** | [McpIntegration.md](McpIntegration.md) |
| Limit-order edit/cancel via REST | **v2** | [ApiReferenceV2.md](ApiReferenceV2.md) |

### Intent router spot-check

| User intent | Routes to | Why |
|-------------|-----------|-----|
| "Open a v2 position with session keys" | **v2** — [V2Trading.md](Workflows/V2Trading.md), [SdkV2.md](SdkV2.md), [Gotchas.md](Gotchas.md) | Basket model + optional session-key signing on ER RPC |
| "Swap USDC then open SOL long" / `positionKey` flow | **v1** — [ApiReference.md](ApiReference.md), [SdkReference.md](SdkReference.md) | v2 has no SWAP; v1 `swapAndOpen` / `closeAndSwap` |
| "Use MCP to open a trade" | **v1 MCP** — [McpIntegration.md](McpIntegration.md) | `flash-trade-mcp` is v1-only; no v2 MCP |
| "Subscribe to owner WebSocket for live positions" | **Both** — v1: [WebSocketStreaming.md](WebSocketStreaming.md) (`/owner/{owner}/ws`); v2: [WebSocketStreamingV2.md](WebSocketStreamingV2.md) (`/v2/owner/{owner}/ws`) | Different frame types and merge rules |

### v1 operations

| Intent | REST API Path | SDK Method | Reference |
|--------|--------------|------------|-----------|
| List markets/pools/custodies | `GET /raw/markets` | `PoolConfig.fromIdsByName()` | [ApiReference](ApiReference.md) |
| Get oracle prices | `GET /prices` | `ViewHelper.getOraclePrice()` | [ApiReference](ApiReference.md) |
| Get wallet positions + PnL | `GET /positions/owner/{owner}` | `ViewHelper.getPositionData()` | [ApiReference](ApiReference.md) |
| Get wallet orders | `GET /orders/owner/{owner}` | — | [ApiReference](ApiReference.md) |
| Open position | `POST /transaction-builder/open-position` | `client.openPosition()` | [TransactionFlow](TransactionFlow.md) |
| Close position | `POST /transaction-builder/close-position` | `client.closePosition()` | [TransactionFlow](TransactionFlow.md) |
| Reverse position | `POST /transaction-builder/reverse-position` | — | [TransactionFlow](TransactionFlow.md) |
| Add/remove collateral | `POST /transaction-builder/add-collateral` | `client.addCollateral()` | [TransactionFlow](TransactionFlow.md) |
| Place TP/SL | `POST /transaction-builder/place-trigger-order` | `client.placeTriggerOrder()` | [ApiReference](ApiReference.md) |
| Place limit order | `POST /transaction-builder/open-position` (orderType=LIMIT) | `client.placeLimitOrder()` | [ApiReference](ApiReference.md) |
| Preview fees/PnL | `POST /preview/*` | `ViewHelper.*` | [ApiReference](ApiReference.md) |
| Stream positions live | `WS /owner/{owner}/ws` | — | [WebSocketStreaming](WebSocketStreaming.md) |
| Pool stats (AUM, utilization) | `GET /pool-data` | `ViewHelper.getAssetsUnderManagement()` | [ApiReference](ApiReference.md) |
| AI agent integration | MCP tools | — | [McpIntegration](McpIntegration.md) |

### v2 operations

| Intent | REST API Path | SDK Method | Reference |
|--------|--------------|------------|-----------|
| v2 health / tokens / prices | `GET /v2/health`, `/v2/tokens`, `/v2/prices` | `client.health()`, `tokens()`, `price()` | [ApiReferenceV2](ApiReferenceV2.md) |
| Basket snapshot (positions + orders) | `GET /v2/owner/{owner}` | `client.owner()` | [ApiReferenceV2](ApiReferenceV2.md) |
| Account setup lifecycle | `POST /v2/transaction-builder/init-basket` … | `initBasket()` … | [V2SetupLifecycle](Workflows/V2SetupLifecycle.md) |
| Open / close / reverse (basket) | `POST /v2/transaction-builder/open-position` … | `openPosition()` … | [V2Trading](Workflows/V2Trading.md) |
| Edit / cancel limit orders | `POST /v2/transaction-builder/edit-limit-order`, `cancel-limit-order` | `editLimitOrder()`, `cancelLimitOrder()` | [ApiReferenceV2](ApiReferenceV2.md) |
| Stream basket live | `WS /v2/owner/{owner}/ws` | `subscribeOwner()` | [WebSocketStreamingV2](WebSocketStreamingV2.md) |
| Preview fees / margin / TP-SL | `POST /v2/preview/*` | `preview*()` | [ApiReferenceV2](ApiReferenceV2.md) |
| v2 SDK setup & guards | Clone examples-v2 + `file:`/`workspace:*` | `FlashV2Client`, guards, `signAndSend` | [SdkV2](SdkV2.md) |

## Critical Rules

- **Before any v2 implementation, read [Gotchas.md](Gotchas.md).**
- **Minimum collateral >$10 after fees** for limit orders, TP, and SL. Use $11-12+ when TP/SL is needed.
- **Blockhash expiry** — v1 ~60s (general Solana default); v2 ~45s. Sign and submit promptly after building. See [TransactionFlow.md](TransactionFlow.md).
- **SOL positions use JitoSOL** as underlying collateral on-chain.
- **Pyth prices are mainnet only** — devnet returns stale/zero.
- **Max 5 TP + 5 SL trigger orders** per wallet per Trading Account (v1).
- **All amounts are UI format** (human-readable, e.g., "100.0") in API requests.
- **No authentication required** — API is public. REST rate limit: **10 requests/second**; exceeding returns HTTP **429**. WebSocket has per-owner connection limits (5).
- **One position per market per side per wallet.** Multiple orders for the same market+side merge into one position — you cannot hold independent positions at different entry prices.
- **Wallet balances not available via Flash Trade API** — use Solana RPC `getTokenAccountsByOwner` to check balances before building transactions.
- **v2 SDK (`flash-v2`) is not on npm** — clone [examples-v2](https://github.com/flash-trade/examples-v2) and depend via `workspace:*` or `file:`; requires **Bun ≥ 1.1.0**. See [SdkV2.md](SdkV2.md).

## REST API Scope

The REST API covers **trading operations only**:
- Positions: open, close, reverse
- Collateral: add, remove
- Trigger orders: place, edit, cancel TP/SL
- Previews: fees, margin, TP/SL projections
- Data: markets, pools, prices, positions, orders, pool stats

**Not available via REST API (requires [TypeScript SDK](SdkReference.md)):**
- LP operations (add/remove liquidity, compounding)
- FLP staking (deposit, unstake, collect rewards)
- $FAF token staking (mint `FAFxVxnkzZHMCodkWyoccgUNgVScqMw2mhhQBYDFjFAF`)
- Limit order edit/cancel — v1 REST may differ; v2 REST has dedicated edit/cancel limit-order endpoints (see [ApiReferenceV2.md](ApiReferenceV2.md)). v1 SDK uses `editLimitOrder` with `sizeAmount=0` to cancel.

**Implicit operations via REST (no dedicated endpoint):**
- **Increase size:** Call `open-position` on a market where you already have a position — the API detects the existing position and calls `increaseSize` internally.
- **Decrease size:** Call `close-position` with a partial `inputUsdUi` amount — the API calls `decreaseSize` internally.
- **Place limit order:** Call `open-position` with `orderType: "LIMIT"` and `limitPrice` — the API builds a `placeLimitOrder` instruction.

## Workflow Routing

| Workflow | Trigger | File |
|----------|---------|------|
| **SetupIntegration** | Getting started, setup, connect, configure | `Workflows/SetupIntegration.md` |
| **QueryData** | Read markets, positions, prices, orders, pool data | `Workflows/QueryData.md` |
| **BuildTransaction** | Open, close, reverse position, add/remove collateral, trigger orders | `Workflows/BuildTransaction.md` |
| **ManagePositions** | Position lifecycle, monitoring, TP/SL management, risk | `Workflows/ManagePositions.md` |
| **V2SetupLifecycle** | v2 basket setup, delegate, deposit, withdraw | `Workflows/V2SetupLifecycle.md` |
| **V2Trading** | v2 open/close/reverse, triggers, limits, collateral | `Workflows/V2Trading.md` |

## Documentation Map

| File | Content |
|------|---------|
| [ApiReference.md](ApiReference.md) | v1 REST API — all endpoints, request/response DTOs |
| [ApiReferenceV2.md](ApiReferenceV2.md) | v2 REST API — basket lifecycle, dual-RPC, MagicBlock |
| [TransactionFlow.md](TransactionFlow.md) | Build → sign → submit lifecycle with multi-language examples |
| [WebSocketStreaming.md](WebSocketStreaming.md) | v1 real-time WebSocket streaming |
| [McpIntegration.md](McpIntegration.md) | v1 NL transaction executor via MCP (not a docs server) |
| [CliReference.md](CliReference.md) | Rust `flash` CLI — keys, config, perps, orders, earn |
| [PartnerReferral.md](PartnerReferral.md) | Builder/referral codes, tiers, 12h settlement, 24h caps |
| [OnChainAddresses.md](OnChainAddresses.md) | v1/v2 program IDs, mints, pools, custody/market pubkeys |
| [SdkReference.md](SdkReference.md) | v1 TypeScript SDK (flash-sdk) |
| [SdkV2.md](SdkV2.md) | v2 TypeScript SDK (flash-v2) — clone + Bun ≥ 1.1.0, not on npm |
| [Gotchas.md](Gotchas.md) | **Mandatory v2 agent guardrails** — 22 sharp edges (read before any v2 code) |
| [ProtocolConcepts.md](ProtocolConcepts.md) | Domain knowledge — pools, markets, fees, leverage, degen mode (overview) |
| [ProtocolReference.md](ProtocolReference.md) | Deep protocol reference — FLP compositions, pricing engine, margin, FAF/VP |
| [ErrorReference.md](ErrorReference.md) | v1 error codes (6000–6068) |
| [Workflows/V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) | v2 account setup walkthrough |
| [Workflows/V2Trading.md](Workflows/V2Trading.md) | v2 trading patterns and guards |

**Templates & Examples:**
- [templates/api-trading-bot.py](templates/api-trading-bot.py) — Production Python trading bot (REST API v1)
- [templates/v2-trading-bot.ts](templates/v2-trading-bot.ts) — Minimal v2 bot skeleton (`FlashV2Client` + `subscribeOwner`)
- [examples/api-quickstart/](examples/api-quickstart/README.md) — Quick start in cURL, TypeScript, Python (v1)
- [examples/websocket-bot/](examples/websocket-bot/README.md) — Real-time position monitor (v1 WebSocket)
- [examples/v2-lifecycle/](examples/v2-lifecycle/README.md) — Clone examples-v2, run `bun run lifecycle`
- [examples/v2-tap-trade/](examples/v2-tap-trade/README.md) — Session-key tap trading demo (Next.js)
- [examples/v2-copy-trade/](examples/v2-copy-trade/README.md) — Snapshot-diff copy-trading bot

## Examples

**Example 1: Build a trading bot (REST API)**
```
User: "Build a Python bot that monitors SOL price and opens a long when it dips below $140"
→ Invokes SetupIntegration workflow (API setup)
→ Invokes QueryData workflow (price polling)
→ Invokes BuildTransaction workflow (open position)
→ References: ApiReference.md, TransactionFlow.md
```

**Example 2: Real-time position dashboard**
```
User: "Create a dashboard showing all my positions with live PnL"
→ Invokes QueryData workflow (get positions)
→ References: WebSocketStreaming.md (live updates), ApiReference.md (enriched positions)
```

**Example 3: AI agent that trades**
```
User: "Give my Claude agent the ability to trade on Flash Trade"
→ Invokes SetupIntegration workflow (MCP server setup)
→ References: McpIntegration.md
```

## LLM Resources

For agents that need broader Flash Trade context beyond this skill:

| Resource | URL | Purpose |
|----------|-----|---------|
| **llms.txt** | [docs.flash.trade/flash-trade/llms.txt](https://docs.flash.trade/flash-trade/llms.txt) | Page index with links to individual doc pages |
| **llms-full.txt** | [docs.flash.trade/flash-trade/llms-full.txt](https://docs.flash.trade/flash-trade/llms-full.txt) | Complete docs as plain text for LLM context |

For v1 agentic **transaction execution**, use [McpIntegration.md](McpIntegration.md) — not llms.txt alone.
