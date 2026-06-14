# V2 Setup & Lifecycle Workflow

Step-by-step walkthrough for Flash Trade **v2** account setup, funding, trading, and withdrawal. Mirrors `examples-v2/packages/flash-v2/src/lifecycle.ts`.

**Mandatory:** [Gotchas.md](../Gotchas.md) · SDK: [SdkV2.md](../SdkV2.md#appendix-a--clone--install-path)

**Prerequisites:** HTTP client, Solana keypair for signing, two RPC endpoints (base + ER). See [ApiReferenceV2.md](../ApiReferenceV2.md) for endpoint details.

---

## Modes

| Mode | Command | Behavior |
|------|---------|----------|
| **Dry run (default)** | `bun run lifecycle` | Builds every transaction; **nothing signed or sent** |
| **Live mainnet** | `KEYPAIR_PATH=./keypair.json bun run lifecycle -- --submit` | Signs and submits **real transactions** |

Use a throwaway wallet with small amounts for `--submit`. Real funds.

---

## Detect Setup State

Before running setup steps, check whether the wallet is already initialized:

```bash
curl "https://flashapi.trade/v2/owner/<WALLET_PUBKEY>"
```

| `basketPubkey` | Meaning |
|----------------|---------|
| `null` | **Not set up** — run steps 1–4 |
| present | Basket exists — skip init steps as appropriate |

---

## Consent Boundary (Gotcha #17)

**"Enable One-Click Trading" / onboarding flows = setup and delegation ONLY.**

Allowed in onboarding:
- `init-basket`, `init-deposit-ledger`, `delegate-basket`
- Session-key creation (0.01 SOL rent top-up — recoverable on revoke)

**Never bundle in onboarding:**
- `deposit-direct` (user must explicitly approve a disclosed amount)
- `request-withdrawal` / `execute-withdrawal`
- Any trade (`open-position`, etc.)

Deposits and withdrawals require explicit user action with a typed amount and dedicated wallet approval. See `examples/tap-trade/lib/funds.ts`.

---

## Lifecycle Map

```
BASE CHAIN (BASE_RPC_URL)              EPHEMERAL ROLLUP (ER_RPC_URL)
─────────────────────────              ─────────────────────────────
0. health, tokens, price (reads)
1. init-basket            ┐
2. init-deposit-ledger    │ one-time setup
3. delegate-basket        ┘
4. deposit-direct  ─────────────────▶  5. open-position
                                       6. place-tp-sl
                                       7. owner snapshot (read)
                                       8. close-position
9. request-withdrawal ◀── settle ~30–90s
10. execute-withdrawal
```

> **Order note:** This sequence matches `lifecycle.ts`. DOCS.md §7638 lists a different init order — follow `lifecycle.ts` for new integrations. See [ApiReferenceV2.md](../ApiReferenceV2.md#account-lifecycle-order).

---

## Step 0 — Verify API (reads, no wallet)

```bash
export FLASH_V2_BASE_URL="https://flashapi.trade/v2"
export BASE_RPC_URL="https://api.mainnet-beta.solana.com"
export ER_RPC_URL="https://flash.magicblock.xyz"

# Health
curl "$FLASH_V2_BASE_URL/health"

# Live price (check marketSession for equities)
curl "$FLASH_V2_BASE_URL/prices/SOL"

# Token mints (needed for deposit)
curl "$FLASH_V2_BASE_URL/tokens"
```

Resolve USDC mint from tokens response for step 4.

---

## Step 1 — Init Basket (base chain)

Creates the owner's Basket PDA (holds all positions + orders).

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/init-basket" \
  -H "Content-Type: application/json" \
  -d '{ "owner": "<WALLET_PUBKEY>" }'
```

Response: `{ "transactionBase64": "…" }` → decode, sign with owner, submit to **`BASE_RPC_URL`**.

---

## Step 2 — Init Deposit Ledger (base chain)

Creates the collateral inbox (deposit ledger PDA).

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/init-deposit-ledger" \
  -H "Content-Type: application/json" \
  -d '{ "owner": "<WALLET_PUBKEY>" }'
```

Submit to **`BASE_RPC_URL`**.

---

## Step 3 — Delegate Basket (base chain)

Hands the basket to the MagicBlock Ephemeral Rollup validator.

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/delegate-basket" \
  -H "Content-Type: application/json" \
  -d '{
    "payer": "<WALLET_PUBKEY>",
    "owner": "<WALLET_PUBKEY>"
  }'
```

- Body is **`{ payer, owner }` only** — no `commitFrequency` or validator fields.
- Protocol-fixed: commit frequency **10000 ms**, validator **`MAS1Dt9…`** (MagicBlock; full pubkey not in SDK sources — verify on-chain if needed).

Submit to **`BASE_RPC_URL`**.

---

## Step 4 — Deposit Direct (base chain)

Fund the deposit ledger. Uses **mint pubkey**, not symbol.

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/deposit-direct" \
  -H "Content-Type: application/json" \
  -d '{
    "owner": "<WALLET_PUBKEY>",
    "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    "amount": "15.0"
  }'
```

Submit to **`BASE_RPC_URL`**. After delegation, the ER clones delegated state — allow a brief propagation before trading.

---

## Step 5 — Open Position (ER)

First trade. Requires ≥ **$11** collateral for TP/SL eligibility after fees.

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

Check preview fields (`newEntryPrice`, `entryFee`, `newLiquidationPrice`). Sign and submit to **`ER_RPC_URL`**.

Trading details: [V2Trading.md](V2Trading.md).

---

## Step 6 — Place TP/SL Bracket (ER)

Optional. Validate trigger prices against mark before building (see [V2Trading.md](V2Trading.md)).

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/place-tp-sl" \
  -H "Content-Type: application/json" \
  -d '{
    "marketSymbol": "SOL",
    "side": "LONG",
    "takeProfitUi": "170.00",
    "stopLossUi": "130.00",
    "sizeAmountUi": "0.1",
    "owner": "<WALLET_PUBKEY>"
  }'
```

Submit to **`ER_RPC_URL`**.

---

## Step 7 — Read Live State

```bash
curl "$FLASH_V2_BASE_URL/owner/<WALLET_PUBKEY>"
```

Inspect `positionMetrics`, `orderMetrics`, `basketPubkey`. For streaming, use `GET /v2/owner/{owner}/ws` — see [WebSocketStreamingV2.md](../WebSocketStreamingV2.md).

---

## Step 8 — Close Position (ER)

Full close: `inputUsdUi: "0"` or ≥97% of position size.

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

Submit to **`ER_RPC_URL`**.

---

## Step 9 — Request Withdrawal (base chain)

Two-phase withdrawal — step 1 of 2.

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/request-withdrawal" \
  -H "Content-Type: application/json" \
  -d '{
    "owner": "<WALLET_PUBKEY>",
    "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    "amount": "1.0",
    "includeCustodySettlement": true
  }'
```

Submit to **`BASE_RPC_URL`**. Wait ~30–90s for settlement.

---

## Step 10 — Execute Withdrawal (base chain)

```bash
curl -X POST "$FLASH_V2_BASE_URL/transaction-builder/execute-withdrawal" \
  -H "Content-Type: application/json" \
  -d '{
    "owner": "<WALLET_PUBKEY>",
    "tokenMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    "includeCustodySettlement": true
  }'
```

Submit to **`BASE_RPC_URL`**. Funds arrive in the owner's ATA (WSOL if withdrawing SOL — unwrap if needed).

---

## Reference Implementation

Run the canonical walkthrough locally:

```bash
git clone https://github.com/flash-trade/examples-v2.git
cd examples-v2
bun install
bun run lifecycle              # dry run
bun run lifecycle -- --submit  # live (needs KEYPAIR_PATH)
```

Environment variables: see `examples-v2/.env.example` and [ApiReferenceV2.md](../ApiReferenceV2.md#environment-variable-map).

---

## Next Steps

- Trading patterns: [V2Trading.md](V2Trading.md)
- Full endpoint catalog: [ApiReferenceV2.md](../ApiReferenceV2.md)
- TypeScript client: [SdkV2.md](../SdkV2.md#appendix-a--clone--install-path)
