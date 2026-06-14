# Flash Trade API Reference (v2)

REST + WebSocket API for the **Flash Trade v2** perpetuals engine on MagicBlock Ephemeral Rollup. All v2 endpoints live under the `/v2` path prefix on the hosted API.

**Base URL:** `https://flashapi.trade/v2` (confirmed in `examples-v2/openapi.v2.json` paths and `packages/flash-v2/src/network.ts`)

**Swagger UI:** `https://flashapi.trade/docs/` (v2 paths prefixed `/v2`)

**OpenAPI JSON:** vendored at `examples-v2/openapi.v2.json` (authoritative path catalog)

**Authentication:** None. The API is public with no auth headers required.

**WebSocket limits:** 10,000 global connections; 5 connections per owner wallet.

For v1 REST, see [ApiReference.md](ApiReference.md). v1 and v2 are **co-equal** — neither is deprecated.

**Before implementing v2:** read [Gotchas.md](Gotchas.md). SDK install: [SdkV2.md](SdkV2.md#appendix-a--clone--install-path).

---

## Table of Contents

- [v2 Concepts](#v2-concepts)
- [Dual-RPC Routing](#dual-rpc-routing)
- [Environment Variable Map](#environment-variable-map)
- [Account Lifecycle Order](#account-lifecycle-order)
- [Error Handling](#error-handling)
- [Health](#health)
- [Tokens](#tokens)
- [Prices](#prices)
- [Pool Data](#pool-data)
- [Owner Snapshot & Streaming](#owner-snapshot--streaming)
- [Raw Accounts](#raw-accounts)
- [Transaction Builder — Account Setup & Funds](#transaction-builder--account-setup--funds)
- [Transaction Builder — Trading](#transaction-builder--trading)
- [Transaction Builder — Collateral](#transaction-builder--collateral)
- [Transaction Builder — Trigger & Limit Orders](#transaction-builder--trigger--limit-orders)
- [Previews](#previews)
- [Program IDs](#program-ids)

---

## v2 Concepts

### Basket identity (no `positionKey`)

v2 stores all positions and orders inside a single per-owner **Basket** PDA. There are **no standalone Position or Order accounts** and **no `positionKey`**.

| Concept | v1 | v2 |
|---------|----|----|
| Position identity | `positionKey` (Position PDA pubkey) | `(owner, marketSymbol, side)` tuple |
| Order storage | Standalone Order accounts | Inside the Basket |
| Read model | `GET /positions/owner/{owner}` + `/orders/owner/{owner}` | `GET /v2/owner/{owner}` (basket snapshot) |

The API resolves `marketSymbol` + `side` to on-chain market pubkeys server-side. Trading endpoints take `marketSymbol` and `side` instead of `positionKey`.

**Detect setup state:** `GET /v2/owner/{owner}` → `basketPubkey == null` means the wallet is not set up.

### No SWAP on v2

v2 does **not** support SWAP collateral paths. `tradeType: "SWAP"` is rejected. Response fields `swapInPriceUi`, `swapOutPriceUi`, and `swapFeeUsdUi` are **always `null`** on v2 (see `OpenPositionResponse` in `packages/flash-v2/src/types.ts`).

Deposits use `tokenMint` (pubkey); trading uses **symbols**.

### Field spelling: `youRecieveUsdUi`

The open-position response field **`youRecieveUsdUi`** is intentionally misspelled to match the backend. **Do not rename it** in types or client code. Confirmed in `examples-v2/openapi.v2.json` and `packages/flash-v2/src/types.ts` (Q14).

### v2 trigger limits

Max **5 trigger orders per market per side** (TP and SL counted separately per side). On-chain errors **6052** (`MaxStopLossOrders`) and **6053** (`MaxTakeProfitOrders`) use **v2 semantics** (per market per side). Full v2 error table: [ErrorReferenceV2.md](ErrorReferenceV2.md).

### Session keys (optional)

Session-key signing is client-side (`KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5`). Pass `signer` + `sessionToken` on trading requests to delegate fee-payer/signing. See `examples/tap-trade/lib/session.ts`.

---

## Dual-RPC Routing

v2 spans **two chains**. Each built transaction embeds a blockhash from one chain — submit to the **matching** RPC or the transaction fails.

| Operation class | Endpoints | Blockhash source | Submit RPC |
|-----------------|-----------|------------------|------------|
| **Setup / funds** | `init-basket`, `init-deposit-ledger`, `delegate-basket`, `deposit-direct` | Base chain | `BASE_RPC_URL` |
| **Trading** | `open-position`, `close-position`, `reverse-position`, `add-collateral`, `remove-collateral`, `place-trigger-order`, `place-tp-sl`, `edit-trigger-order`, `cancel-trigger-order`, `edit-limit-order`, `cancel-limit-order` | Ephemeral Rollup | `ER_RPC_URL` |
| **Withdrawal** | `request-withdrawal`, `execute-withdrawal` | Base chain | `BASE_RPC_URL` |

Default values from `packages/flash-v2/src/network.ts`:

| RPC | Default URL | Purpose |
|-----|-------------|---------|
| `ER_RPC_URL` | `https://flash.magicblock.xyz` | Trading transaction submit |
| `BASE_RPC_URL` | `https://api.mainnet-beta.solana.com` | Setup + withdrawal submit (use a keyed RPC in production) |

**Blockhash TTL:** v2-built transactions expire in **~45s**. Rebuild via the API if expired; never replace the blockhash on partially-signed transactions.

---

## Environment Variable Map

| DOCS.md / prose | examples-v2 SDK | Role |
|-----------------|-----------------|------|
| `FLASH_API_URL` + `/v2` path | `FLASH_V2_BASE_URL` (`https://flashapi.trade/v2`) | REST API base (includes `/v2` suffix) |
| `SOLANA_RPC_URL` | `BASE_RPC_URL` | Base-chain RPC (setup, deposit, withdrawal) |
| `V2_RPC_URL` (DOCS placeholder at port `:8876`) | `ER_RPC_URL` (`https://flash.magicblock.xyz`) | Ephemeral Rollup RPC (trading) |

The SDK's `resolveNetwork()` reads `FLASH_V2_BASE_URL`, `ER_RPC_URL`, and `BASE_RPC_URL` from the environment (see `.env.example`).

---

## Account Lifecycle Order

**Authoritative order** (from `packages/flash-v2/src/lifecycle.ts` — runnable reference):

| Step | Endpoint | Chain | Notes |
|------|----------|-------|-------|
| 1 | `POST /v2/transaction-builder/init-basket` | Base | Create Basket PDA |
| 2 | `POST /v2/transaction-builder/init-deposit-ledger` | Base | Create deposit ledger |
| 3 | `POST /v2/transaction-builder/delegate-basket` | Base | Delegate to MagicBlock validator |
| 4 | `POST /v2/transaction-builder/deposit-direct` | Base | Fund ledger (`tokenMint` pubkey, not symbol) |
| 5+ | Trading endpoints | ER | See [Workflows/V2Trading.md](Workflows/V2Trading.md) |
| 9 | `POST /v2/transaction-builder/request-withdrawal` | Base | Start two-phase withdrawal |
| 10 | `POST /v2/transaction-builder/execute-withdrawal` | Base | Complete withdrawal to wallet |

**`delegate-basket` body:** `{ "payer": "<pubkey>", "owner": "<pubkey>" }` only. `commitFrequency` (**10000 ms**) and validator identity (**`MAS1Dt9…`**, MagicBlock validator) are **protocol-fixed server-side** — not configurable in the request (see `GOTCHAS.md` in examples-v2).

> **DOCS.md discrepancy (Q11):** DOCS.md §7638 documents a different first-time order: `init-deposit-ledger` → `init-basket` → `deposit-direct` → `delegate-basket`. The order above matches `lifecycle.ts` and is the sequence used by the reference SDK. The API does not validate ordering — chain state enforces prerequisites. Follow `lifecycle.ts` for new integrations.

See [Workflows/V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) for the full walkthrough.

---

## Error Handling

v2 has **three error channels** (normalized by `FlashV2Client.request()`):

| Channel | When | Shape |
|---------|------|-------|
| HTTP 400 | Trigger/limit builder validation | Plain-text body or `{ "error": "…" }` |
| HTTP 500 | Setup/withdrawal builder failures | Often empty body — check server logs |
| HTTP 200 + `err` | Trading compute failures | `{ "err": "…", …preview fields }` |

Always check `err` in HTTP 200 trading/preview responses before signing.

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success (check `err` field on trading endpoints) |
| `101` | WebSocket upgrade |
| `400` | Bad request / validation error / invalid pubkey |
| `404` | Resource not found (symbol, pool, account) |
| `429` | Too many requests (per-owner WebSocket limit) |
| `500` | Internal server error / blockhash fetch failed |
| `503` | Service unavailable (price missing, global connection limit) |

---

## Health

### `GET /v2/health`

Service health, cached account counts, and pool-config provenance.

**Response `200`:**

```json
{
  "status": "ok",
  "program": "magicblock",
  "accounts": {
    "pools": 1,
    "custodies": 6,
    "markets": 8,
    "baskets": 1200,
    "deposit_ledgers": 1300
  },
  "config": {
    "source": "cdn",
    "version": "5864c583de7b9d17c5571c53cd679f572b340dad",
    "env": "mainnet",
    "branch": "main",
    "publishedAt": "2026-06-03T10:00:00Z",
    "loadedAtUnix": 1717407600,
    "pools": 1,
    "markets": 8,
    "tokens": 6
  }
}
```

---

## Tokens

### `GET /v2/tokens`

All supported MagicBlock tokens — symbols, mint addresses, decimals, Token-2022 flag.

Use `mintKey` from this response for `deposit-direct` and withdrawal requests (**deposits = mint, trading = symbol**).

---

## Prices

### `GET /v2/prices`

All live oracle prices for tokens in the active v2 pool config.

### `GET /v2/prices/{symbol}`

Single-symbol price. Case-insensitive. **404** if symbol not in v2 config.

**Response fields:**

| Field | Type | Description |
|-------|------|-------------|
| `price` | number | Raw integer price (apply `exponent`) |
| `exponent` | number | Power-of-ten exponent |
| `confidence` | number | Always `0` for Pyth Lazer spot prices |
| `priceUi` | number | Human-readable price |
| `timestampUs` | number | Price timestamp (microseconds) |
| `marketSession` | string | Equity session indicator — see values below |

**`marketSession` values** (from `types.ts` / DOCS.md:8478): `"regular"`, `"preMarket"`, `"postMarket"`, `"overNight"`, `"closed"`. Some responses also use `"open"` (DOCS.md:7300). **`openapi.v2.json` (Q8)** declares the field as `string` without an enum — verify live `/v2/prices` responses for equity symbols.

---

## Pool Data

### `GET /v2/pool-data`

Aggregated pool statistics (TVL, utilization, LP price). Cached ~5s server-side.

### `GET /v2/pool-data/{pool_pubkey}`

Single pool by pubkey. **404** if unknown.

---

## Owner Snapshot & Streaming

### `GET /v2/owner/{owner}`

One-shot basket snapshot — the v2 read model. Same payload as the initial WebSocket `basket` frame.

**Key response fields (`BasketSnapshot`):**

| Field | Description |
|-------|-------------|
| `owner` | Wallet pubkey |
| `basketPubkey` | Basket PDA (`null` = not set up) |
| `basketData` | Raw basket account bytes (base64) |
| `positionMetrics` | Map keyed by market pubkey → enriched position metrics |
| `orderMetrics` | Map keyed by market pubkey → limit/TP/SL order metrics |

Position identity within metrics: `marketSymbol` + `sideUi` (`"Long"` / `"Short"`).

### `GET /v2/owner/{owner}/ws`

WebSocket stream. Two frame types:

| Frame | Payload | When |
|-------|---------|------|
| `{ "type": "basket", "data": BasketSnapshot }` | Full snapshot | On connect + basket account updates |
| `{ "type": "metrics", "data": Record<marketPk, PositionMetrics> }` | Position metrics only | Oracle ticks (no orders) |

Query param `updateIntervalMs` (default 1000, min 100, max 10000). Server Ping every 30s; closes if no Pong within 10s.

Detailed v2 WS docs: [WebSocketStreamingV2.md](WebSocketStreamingV2.md).

---

## Raw Accounts

v2 has **no** `/raw/perpetuals`, `/raw/positions`, or `/raw/orders`. Positions and orders live inside Baskets.

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/v2/raw/pools` | All pool accounts |
| `GET` | `/v2/raw/pools/{pubkey}` | Single pool |
| `GET` | `/v2/raw/custodies` | All custody accounts |
| `GET` | `/v2/raw/custodies/{pubkey}` | Single custody |
| `GET` | `/v2/raw/markets` | All market accounts |
| `GET` | `/v2/raw/markets/{pubkey}` | Single market |
| `GET` | `/v2/raw/baskets/{pubkey}` | Raw basket account (**basket PDA**, not owner) |

Returns Anchor-deserialized JSON: `{ "pubkey": "…", "account": { … } }`.

---

## Transaction Builder — Account Setup & Funds

All setup/withdrawal endpoints return `{ "transactionBase64": "…" }`. Sign and submit to **`BASE_RPC_URL`**.

### `POST /v2/transaction-builder/init-basket`

Creates the owner's Basket PDA.

```json
{ "owner": "<WALLET_PUBKEY>" }
```

### `POST /v2/transaction-builder/init-deposit-ledger`

Creates the owner's deposit-ledger PDA (collateral inbox).

```json
{ "owner": "<WALLET_PUBKEY>" }
```

### `POST /v2/transaction-builder/delegate-basket`

Delegates the basket to the MagicBlock Ephemeral Rollup validator.

```json
{
  "payer": "<FEE_PAYER_PUBKEY>",
  "owner": "<WALLET_PUBKEY>"
}
```

Only `payer` and `owner` are accepted. Commit frequency (10000 ms) and validator are fixed server-side.

### `POST /v2/transaction-builder/deposit-direct`

Transfers tokens from owner ATA into the platform vault / deposit ledger.

```json
{
  "owner": "<WALLET_PUBKEY>",
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "amount": "100.0"
}
```

| Field | Required | Description |
|-------|----------|-------------|
| `owner` | yes | Owner wallet pubkey |
| `tokenMint` | yes | SPL mint pubkey (from `GET /v2/tokens`) |
| `amount` | yes | UI decimal string |

Source ATA and token program are derived server-side from `owner` + `tokenMint`.

### `POST /v2/transaction-builder/request-withdrawal`

Starts a two-phase withdrawal (base chain).

```json
{
  "owner": "<WALLET_PUBKEY>",
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "amount": "12.5",
  "includeCustodySettlement": true
}
```

Wait ~30–90s for settlement before `execute-withdrawal`.

### `POST /v2/transaction-builder/execute-withdrawal`

Completes withdrawal to the owner's wallet (base chain).

```json
{
  "owner": "<WALLET_PUBKEY>",
  "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "includeCustodySettlement": true
}
```

Set `includeCustodySettlement: false` if settlement receipt already exists on-chain.

---

## Transaction Builder — Trading

All trading endpoints return preview fields + `transactionBase64`. Sign and submit to **`ER_RPC_URL`**.

Identify positions with **`marketSymbol` + `side`** (`"LONG"` or `"SHORT"`). No `positionKey`.

### `POST /v2/transaction-builder/open-position`

Open or increase a position. Supports MARKET and LIMIT orders with optional bundled TP/SL.

**Preview-only:** omit `owner` **or** pass `inputAmountUi: "0"` → `transactionBase64: null`.

```json
{
  "inputTokenSymbol": "USDC",
  "outputTokenSymbol": "SOL",
  "inputAmountUi": "11.0",
  "leverage": 5.0,
  "tradeType": "LONG",
  "orderType": "MARKET",
  "owner": "<WALLET_PUBKEY>",
  "slippagePercentage": "0.5",
  "takeProfit": "160.00",
  "stopLoss": "130.00"
}
```

| Field | Required | Description |
|-------|----------|-------------|
| `inputTokenSymbol` | yes | Collateral symbol (e.g. `"USDC"`) |
| `outputTokenSymbol` | yes | Market symbol (e.g. `"SOL"`) |
| `inputAmountUi` | yes | Collateral amount (UI string); `"0"` = liquidity probe |
| `leverage` | yes | Leverage multiplier |
| `tradeType` | yes | `"LONG"` or `"SHORT"` only — **no SWAP** |
| `orderType` | no | `"MARKET"` (default) or `"LIMIT"` |
| `limitPrice` | conditional | Required when `orderType: "LIMIT"` |
| `owner` | no | Omit for preview-only |
| `takeProfit` / `stopLoss` | no | Bundled trigger prices |
| `signer` / `sessionToken` | no | Session-key signing (optional) |

**Key response fields:** `newEntryPrice`, `newLiquidationPrice`, `entryFee`, `marginFeePercentage`, `outputAmountUi`, **`youRecieveUsdUi`**, `transactionBase64`. Swap fields always `null`.

**Limit orders:** place via this endpoint with `orderType: "LIMIT"` + `limitPrice`. Edit/cancel via dedicated endpoints below.

### `POST /v2/transaction-builder/close-position`

Close fully or partially. **`owner` required** (unlike open).

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "inputUsdUi": "0",
  "withdrawTokenSymbol": "USDC",
  "owner": "<WALLET_PUBKEY>"
}
```

| Field | Description |
|-------|-------------|
| `inputUsdUi` | USD notional to close; `"0"` or ≥97% of size = **full close** |
| `withdrawTokenSymbol` | Settlement token symbol |

### `POST /v2/transaction-builder/reverse-position`

Atomically close and open opposite side. **2% haircut** on close proceeds before reopening (`newCollateralUsd` is post-haircut).

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "leverage": 5.0,
  "owner": "<WALLET_PUBKEY>"
}
```

`side` is the **current** side; the new position is opposite.

---

## Transaction Builder — Collateral

Submit to **`ER_RPC_URL`**.

### `POST /v2/transaction-builder/add-collateral`

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "depositAmountUi": "50.0",
  "depositTokenSymbol": "USDC",
  "owner": "<WALLET_PUBKEY>"
}
```

### `POST /v2/transaction-builder/remove-collateral`

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "withdrawAmountUsdUi": "25.00",
  "withdrawTokenSymbol": "USDC",
  "owner": "<WALLET_PUBKEY>"
}
```

---

## Transaction Builder — Trigger & Limit Orders

Submit to **`ER_RPC_URL`**. Max **5 triggers per market per side** (v2). Validate prices client-side — API does not check oracle rules (on-chain **6057** `InvalidLimitPrice` if wrong).

### `POST /v2/transaction-builder/place-trigger-order`

Place one TP or SL (slots 0–4).

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "triggerPriceUi": "160.00",
  "sizeAmountUi": "0.5",
  "isStopLoss": false,
  "owner": "<WALLET_PUBKEY>"
}
```

### `POST /v2/transaction-builder/place-tp-sl`

Place TP and/or SL atomically (at least one required).

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "takeProfitUi": "170.00",
  "stopLossUi": "130.00",
  "sizeAmountUi": "0.5",
  "owner": "<WALLET_PUBKEY>"
}
```

### `POST /v2/transaction-builder/edit-trigger-order`

Edit a trigger slot. **Both** `triggerPriceUi` and `sizeAmountUi` required (no "keep existing").

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "orderId": 0,
  "isStopLoss": false,
  "triggerPriceUi": "165.00",
  "sizeAmountUi": "0.5",
  "owner": "<WALLET_PUBKEY>"
}
```

### `POST /v2/transaction-builder/cancel-trigger-order`

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "orderId": 255,
  "isStopLoss": false,
  "owner": "<WALLET_PUBKEY>"
}
```

| `orderId` | Meaning |
|-----------|---------|
| `0`–`4` | Cancel one trigger slot |
| **`255`** | Cancel **ALL** triggers for this market+side |

### `POST /v2/transaction-builder/edit-limit-order`

Edit a resting limit order. **Omitted or `"0"` fields mean keep existing** (opposite semantics from edit-trigger).

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "orderId": 0,
  "limitPriceUi": "140.00",
  "sizeAmountUi": "1.0",
  "owner": "<WALLET_PUBKEY>"
}
```

### `POST /v2/transaction-builder/cancel-limit-order`

Cancel a limit order (slot 0–4); frees reserved collateral.

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "orderId": 0,
  "owner": "<WALLET_PUBKEY>"
}
```

---

## Previews

Read-only math endpoints — no transaction built. Check `err` in HTTP 200.

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/v2/preview/limit-order-fees` | Entry price, fee, liquidation, borrow rate for a prospective limit order |
| `POST` | `/v2/preview/exit-fee` | Exit fee + exit price for closing part of a live position |
| `POST` | `/v2/preview/tp-sl` | Forward (price→PnL) or reverse (target→price) TP/SL math |
| `POST` | `/v2/preview/margin` | Effect of add/remove margin on leverage + liquidation |

---

## Program IDs

| Component | Pubkey |
|-----------|--------|
| v2 program (mainnet) | `FTv2RxXarPfNta45HTTMVaGvjzsGg27FXJ3hEKWBhrzV` |
| v2 program (devnet) | `FMTgsEDaPPfJi1PKD67McLTC5n833T4irbBP53LLxtvj` |
| Session keys (gpl_session) | `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5` |

Source: DOCS.md:7088–7089; `examples/tap-trade/lib/session.ts`.

---

## SDK Cross-Reference

The unpublished `flash-v2` TypeScript client (`examples-v2/packages/flash-v2`) maps 1:1 to these endpoints. See [SdkV2.md](SdkV2.md#appendix-a--clone--install-path) for install and usage.

| SDK method | REST path |
|------------|-----------|
| `health()` | `GET /health` |
| `tokens()` | `GET /tokens` |
| `prices()` / `price(symbol)` | `GET /prices` / `GET /prices/{symbol}` |
| `poolData()` | `GET /pool-data` |
| `owner(owner)` | `GET /owner/{owner}` |
| `initBasket()` … `executeWithdrawal()` | Matching `/transaction-builder/*` paths |
| `openPosition()` … `editLimitOrder()` | Matching `/transaction-builder/*` paths |
| `previewLimitOrderFees()` … `previewMargin()` | Matching `/preview/*` paths |

Paths are relative to `apiBase` (`https://flashapi.trade/v2`).
