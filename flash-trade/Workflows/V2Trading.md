# V2 Trading Workflow

Trading patterns for Flash Trade **v2** after account setup and delegation. Prerequisites: completed [V2SetupLifecycle.md](V2SetupLifecycle.md) steps 1–4.

**Mandatory:** [Gotchas.md](../Gotchas.md) · SDK: [SdkV2.md](../SdkV2.md#appendix-a--clone--install-path)

All trading transactions: build via REST → sign → submit to **`ER_RPC_URL`** (`https://flash.magicblock.xyz`).

Position identity: **`(owner, marketSymbol, side)`** — there is no `positionKey`.

---

## Open Position

### Preview / quote (no transaction)

Two equivalent preview techniques:

**Option A — omit `owner`:**

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/open-position" \
  -H "Content-Type: application/json" \
  -d '{
    "inputTokenSymbol": "USDC",
    "outputTokenSymbol": "SOL",
    "inputAmountUi": "11.0",
    "leverage": 5,
    "tradeType": "LONG",
    "orderType": "MARKET"
  }'
```

**Option B — liquidity probe with `inputAmountUi: "0"`:**

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/open-position" \
  -H "Content-Type: application/json" \
  -d '{
    "inputTokenSymbol": "USDC",
    "outputTokenSymbol": "SOL",
    "inputAmountUi": "0",
    "leverage": 5,
    "tradeType": "LONG",
    "orderType": "MARKET",
    "owner": "<WALLET_PUBKEY>"
  }'
```

Preview responses include `newEntryPrice`, `entryFee`, `newLiquidationPrice`, `marginFeePercentage`, and **`youRecieveUsdUi`**. `transactionBase64` is `null`.

### Live open (with transaction)

Include `owner` with a real `inputAmountUi` (≥ **$11** recommended if placing TP/SL after open):

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/open-position" \
  -H "Content-Type: application/json" \
  -d '{
    "inputTokenSymbol": "USDC",
    "outputTokenSymbol": "SOL",
    "inputAmountUi": "11.0",
    "leverage": 5,
    "tradeType": "LONG",
    "orderType": "MARKET",
    "owner": "<WALLET_PUBKEY>",
    "slippagePercentage": "0.5"
  }'
```

Sign and submit to **`ER_RPC_URL`**. Always check `err` in the response before signing.

### Increase size

Call `open-position` again on the same `marketSymbol` + `side` — the API increases the existing basket position.

### Limit orders

Same endpoint with `orderType: "LIMIT"` and `limitPrice`:

```json
{
  "orderType": "LIMIT",
  "limitPrice": "140.00",
  ...
}
```

Edit via `POST /v2/transaction-builder/edit-limit-order`. Cancel via `POST /v2/transaction-builder/cancel-limit-order`.

### No SWAP

v2 does **not** support `tradeType: "SWAP"`. Collateral must match the market's supported tokens. Swap fields in responses are always `null`.

---

## Close Position

Identify by `marketSymbol` + `side` (not `positionKey`).

### Full close (≥97% threshold)

The program treats **`inputUsdUi: "0"`** or any amount **≥ 97%** of position size as a **FULL close** (`FULL_CLOSE_THRESHOLD = 0.97` in `guards.ts`).

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/close-position" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "inputUsdUi": "0",
    "withdrawTokenSymbol": "USDC",
    "owner": "<WALLET_PUBKEY>"
  }'
```

Full closes return `newLiquidationPrice: "0"` and omit partial-close fee fields.

### Partial close

Pass `inputUsdUi` below 97% of live position size (from `owner().positionMetrics`):

```json
{
  "marketSymbol": "SOL",
  "side": "LONG",
  "inputUsdUi": "50.00",
  "withdrawTokenSymbol": "USDC",
  "owner": "<WALLET>"
}
```

Preview exit fees first: `POST /v2/preview/exit-fee`.

---

## Reverse Position

Atomically close current side and open opposite. Applies a **2% haircut** on close proceeds before sizing the new position (`newCollateralUsd` in response is post-haircut).

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/reverse-position" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "leverage": 5,
    "owner": "<WALLET_PUBKEY>"
  }'
```

`side` = **current** side. Response includes `closeSettledPnl`, `newSide`, `newEntryPrice`, `newCollateralUsd`.

---

## Collateral Management

### Add collateral (reduce leverage)

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/add-collateral" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "depositAmountUi": "50.0",
    "depositTokenSymbol": "USDC",
    "owner": "<WALLET_PUBKEY>"
  }'
```

### Remove collateral

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/remove-collateral" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "withdrawAmountUsdUi": "25.00",
    "withdrawTokenSymbol": "USDC",
    "owner": "<WALLET_PUBKEY>"
  }'
```

Preview: `POST /v2/preview/margin` with `"action": "ADD"` or `"REMOVE"`.

---

## Trigger Orders (TP/SL)

### Collateral guard

Triggers and limits require **> $10 collateral after entry fees**. Use ≥ **$11** (`RECOMMENDED_MIN_COLLATERAL_USD`). Check with `checkCollateralForTriggers()` from `guards.ts`.

### Trigger price rules

The API **does not validate** trigger/limit prices against the oracle. Wrong prices fail on-chain with **6057** (`InvalidLimitPrice`). Validate client-side with `validateTriggerPrice()`:

| Side | Limit | Take-Profit | Stop-Loss |
|------|-------|-------------|-----------|
| **LONG** | price **<** mark | price **>** mark | price **<** mark |
| **SHORT** | price **>** mark | price **<** mark | price **>** mark |

```typescript
// guards.ts rules (LONG example)
validateTriggerPrice({ side: "LONG", kind: "tp", price: 170, markPrice: 160 }); // ok
validateTriggerPrice({ side: "LONG", kind: "sl", price: 150, markPrice: 160 }); // ok
validateTriggerPrice({ side: "LONG", kind: "tp", price: 150, markPrice: 160 }); // → 6057
```

### Place single trigger

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/place-trigger-order" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "triggerPriceUi": "170.00",
    "sizeAmountUi": "0.5",
    "isStopLoss": false,
    "owner": "<WALLET_PUBKEY>"
  }'
```

### Place TP + SL atomically

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/place-tp-sl" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "takeProfitUi": "170.00",
    "stopLossUi": "130.00",
    "sizeAmountUi": "0.5",
    "owner": "<WALLET_PUBKEY>"
  }'
```

### Edit / cancel triggers

- **Edit:** both `triggerPriceUi` and `sizeAmountUi` required.
- **Cancel one:** `orderId` 0–4.
- **Cancel all for market+side:** `orderId: 255`.

Max **5 triggers per market per side** (v2). Errors **6052** / **6053** when limit exceeded.

### Preview TP/SL

```bash
curl -X POST "$FLASH_V2_BASE_URL/preview/tp-sl" \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "forward",
    "marketSymbol": "SOL",
    "side": "LONG",
    "owner": "<WALLET_PUBKEY>",
    "triggerPriceUi": "170.00"
  }'
```

Modes: `forward`, `reverse_pnl`, `reverse_roi`.

---

## Limit Order Management

Place: `open-position` with `orderType: "LIMIT"`.

Edit (0/omitted = keep existing field):

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/edit-limit-order" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "orderId": 0,
    "limitPriceUi": "135.00",
    "owner": "<WALLET_PUBKEY>"
  }'
```

Cancel:

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/cancel-limit-order" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "orderId": 0,
    "owner": "<WALLET_PUBKEY>"
  }'
```

Preview fees: `POST /v2/preview/limit-order-fees`.

---

## Read Position State

After submitting trades, read state from the basket snapshot — not from the trade response (brief lag possible):

```bash
curl "$FLASH_V2_BASE_URL/owner/<WALLET_PUBKEY>"
```

Key fields in `positionMetrics` (keyed by market pubkey):
- `marketSymbol`, `sideUi`, `sizeUsdUi`, `collateralUsdUi`
- `pnlWithFeeUsdUi`, `leverageUi`, `liquidationPriceUi`

For production UIs, compute display PnL client-side (indexer metrics can diverge ~10% — see GOTCHAS in examples-v2).

---

## Session Keys (Optional)

For gasless UX, create session keys client-side (`KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5`) and pass on trading requests:

```json
{
  "owner": "<WALLET>",
  "signer": "<SESSION_SIGNER_PUBKEY>",
  "sessionToken": "<SESSION_TOKEN_ACCOUNT>"
}
```

Session keys sign trading txs on the ER; deposits still require owner wallet. See `examples/tap-trade/SESSION-KEYS.md`.

---

## Bot Strategy Pattern

```
loop:
  1. GET /v2/prices/{symbol}     → mark price + marketSession
  2. GET /v2/owner/{wallet}      → positions + orders
  3. Evaluate strategy
  4. If trade needed:
     a. POST /v2/transaction-builder/{action} → preview + tx
     b. Check err field; validate trigger prices if applicable
     c. Sign and submit to ER_RPC_URL
     d. Confirm via owner snapshot or WS
```

Blockhash expiry ~45s — rebuild if expired. Never replace blockhash on partially-signed txs.

---

## References

- Setup: [V2SetupLifecycle.md](V2SetupLifecycle.md)
- Endpoints: [ApiReferenceV2.md](../ApiReferenceV2.md)
- Guards source: `examples-v2/packages/flash-v2/src/guards.ts`
- Runnable demo: `bun run lifecycle` in examples-v2
