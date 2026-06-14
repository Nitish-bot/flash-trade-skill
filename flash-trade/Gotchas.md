# Flash Trade v2 — Mandatory Agent Guardrails

**Mandate:** Agents implementing v2 MUST read and verify every item in this checklist **before** generating production code.

**Source:** [examples-v2/GOTCHAS.md](https://github.com/flash-trade/examples-v2/blob/main/GOTCHAS.md) (authoritative). SDK fixes live in `packages/flash-v2/src/guards.ts` and `errors.ts`.

**Related docs:** [ApiReferenceV2.md](ApiReferenceV2.md) · [SdkV2.md](SdkV2.md) · [Workflows/V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) · [Workflows/V2Trading.md](Workflows/V2Trading.md) · [ErrorReferenceV2.md](ErrorReferenceV2.md) · [WebSocketStreamingV2.md](WebSocketStreamingV2.md)

---

## Gotcha count (Q13)

| Source | Count |
|--------|-------|
| **`examples-v2/GOTCHAS.md`** | **22** numbered entries (§1–§22) |
| **`examples-v2/AGENTS.md`** | **18** ("18 documented sharp edges with fixes") |
| **This file** | **22** — all entries from GOTCHAS.md reproduced; none dropped |

**Discrepancy:** AGENTS.md predates or under-counts gotchas **#19–#22** (withdrawal two-phase, indexer PnL, first-fill surprises, latency accounting). The authoritative list is GOTCHAS.md with **22 items**. Treat AGENTS.md's "18" as stale for guardrail purposes.

---

## Never (non-negotiable)

- **Never swallow `err` in an HTTP 200 response** (v2 returns errors inside 200 bodies).
- **Never mix Ephemeral Rollup (ER) and base-chain RPC when submitting a transaction.**
- **Never bundle deposits into "Enable One-Click Trading".**
- **Never rename the field `youRecieveUsdUi`.**
- **Never display basket debits as wallet balance.**
- **Never render indexer PnL as product/realized PnL.**

---

## Guardrail checklist

| # | Symptom | Why | Fix | SDK / doc link |
|---|---------|-----|-----|----------------|
| **1** | Error handling works on one endpoint but silently misses failures on another | Three API error styles: trading/preview → **HTTP 200 + `err` in body**; trigger/limit → **HTTP 400 plain text**; setup/withdrawal → **HTTP 500 empty body** (reason in server logs only) | Normalize all three into one shape; branch on `FlashV2Error.channel` | `errors.ts` → `FlashV2Error`, `ErrorChannel`; [SdkV2.md](SdkV2.md) |
| **2** | `res.ok` is true, you proceed, and there is no transaction | Trading endpoints return failures like `"Position is empty"` or `"Swap not supported on MagicBlock"` as **HTTP 200** with `err` set | Always check `body.err` before signing; client throws via `assertNoErr()` | `errors.ts` → `assertNoErr()`; `FlashV2Client.request()` calls it automatically |
| **3** | API returns `transactionBase64` for limit/TP/SL — chain rejects with **6057 `InvalidLimitPrice`** | Backend does **zero** oracle-side trigger validation; program validates against live mark at execution | Validate client-side before build: **LONG → limit < mark, TP > mark, SL < mark** (SHORT mirrored) | `guards.ts` → `validateTriggerPrice()`; [ErrorReferenceV2.md](ErrorReferenceV2.md) §6057 |
| **4** | Request "98% partial close" — whole position disappears | Program treats `inputUsdUi` **≥ 97%** of position size or **`"0"`** as **FULL close** — different instruction; `lockAndUnsettledFeeUsd` only on partials | Use `isFullClose(closeUsd, sizeUsd)` before building; design close UIs around threshold | `guards.ts` → `FULL_CLOSE_THRESHOLD = 0.97`, `isFullClose()`; [V2Trading.md](Workflows/V2Trading.md) |
| **5** | Perfectly built transaction fails with blockhash/landing error | Trading txs: **ER blockhash** → submit **`ER_RPC_URL`** (`https://flash.magicblock.xyz`); setup/withdraw: **base blockhash** → submit **`BASE_RPC_URL`**. Mixing fails | Route per endpoint; never replace blockhash on partially-signed txs | `network.ts` → `erRpc`, `baseRpc`; `sign.ts` → `signAndSend(rpcUrl, …)`; [ApiReferenceV2.md](ApiReferenceV2.md#dual-rpc-routing) |
| **6** | `open-position` errors on a fresh wallet | Chain requires **init-basket → init-deposit-ledger → delegate-basket → deposit → trade → withdraw**. API exposes steps independently — **no ordering check** | Follow `lifecycle.ts` order; detect not set up: `owner(pubkey).basketPubkey == null` | `lifecycle.ts`; [V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) |
| **7** | PnL updates but orders/basket bytes freeze (or vice versa) | WS `/v2/owner/{owner}/ws` sends **`{type:"basket"}`** (full snapshot, on-chain change) and **`{type:"metrics"}`** (positions only, every oracle tick). Metrics **exclude orders** | Fold `metrics` into last `basket` state — never replace basket with metrics alone | `owner-stream.ts` → `subscribeOwner()`; [WebSocketStreamingV2.md](WebSocketStreamingV2.md) |
| **8** | HTTP **429** on 6th tab; odd refresh cadence across tabs | Hard limits: **5 connections/owner** (429), **10k global** (503); `updateIntervalMs` = **MIN** across owner's connections | One `subscribeOwner()` per owner per app; share state; 5s poll fallback on WS failure | `owner-stream.ts` → `subscribeOwner()` |
| **9** | No "create session" API endpoint; typos in session fields don't error | Session creation is **client-side** (gpl_session `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5` via gum-sdk); API only consumes `signer` + `sessionToken`. Malformed values **silently fall back** to owner signing | Validate session pubkeys before send; see tap-trade session flow | `examples/tap-trade/lib/session.ts`; [SdkV2.md](SdkV2.md) |
| **10** | Waiting for `swapInPriceUi`; codegen "fixes" field name and parsing breaks | V2 reuses V1 DTOs — **`swapInPriceUi` / `swapOutPriceUi` / `swapFeeUsdUi` always `null`** on MagicBlock; **`youRecieveUsdUi` is misspelled** in the API | Preserve typo in types; don't expect swap fields | `types.ts` → `OpenPositionResponse`; [ApiReferenceV2.md](ApiReferenceV2.md#v2-concepts) |
| **11** | `deposit-direct` 500s; wrong amount for exotic token | Setup/withdraw use **mint pubkey** (`tokenMint`); trading uses **symbols**. Unknown mints assume **6 decimals + legacy SPL** — wrong for Token-2022 | Resolve mints from `client.tokens()` (`isToken2022` flag); never hardcode mints | `FlashV2Client.tokens()`; [ApiReferenceV2.md](ApiReferenceV2.md) |
| **12** | Pass `commitFrequency`/`validatorKey` to delegate — nothing changes | Both **protocol-fixed server-side**: commitFrequency **10000 ms**, validator **`MAS1Dt9…`** (full pubkey not in openapi/types — truncated in `GOTCHAS.md`; verify on-chain if needed, Q2). Request is **`{ payer, owner }` only** | Send only `{ payer, owner }`; don't expect config fields to apply | `DelegateBasketRequest` in `types.ts`; [V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) step 3 |
| **13** | Edit wipes field you meant to keep (or keeps one you meant to change) | **`edit-trigger-order`**: **both** `triggerPriceUi` AND `sizeAmountUi` required (no keep-existing). **`edit-limit-order`**: **0/omitted = keep existing**. **`cancel-trigger-order` `orderId: 255`** = cancel **ALL** triggers for market+side | Read request type comments; use correct cancel intent | `types.ts` → `EditTriggerOrderRequest`, `EditLimitOrderRequest`, `CancelTriggerOrderRequest`; [ApiReferenceV2.md](ApiReferenceV2.md) |
| **14** | Position opens; TP/SL/limit placement fails on-chain | Triggers/limits require **> $10 collateral after entry fees** (`MIN_COLLATERAL_USD_AFTER_FEES = 10`). A "$10 position" drops below after fees | Open with **≥ $11** (`RECOMMENDED_MIN_COLLATERAL_USD = 11`) | `guards.ts` → `checkCollateralForTriggers()`, constants; [V2Trading.md](Workflows/V2Trading.md) |
| **15** | Reversed position ~2% smaller than close proceeds implied | `reverse-position` applies **2% haircut** to close proceeds before sizing opposite side (absorbs quote-vs-execution drift) | Expect it; `newCollateralUsd` in response is **post-haircut** | `ReversePositionResponse` in `types.ts`; openapi reverse-position summary |
| **16** | Omit `owner` everywhere because open allowed it — closes fail | **Only `open-position`** treats missing `owner` as preview-only (`transactionBase64: null`). Close/collateral/reverse **require `owner`**. Bonus: `inputAmountUi: "0"` on open = liquidity probe (`availableLiquidity` + borrow rate) | Quote deliberately via open without owner; pass `owner` on all other builders | `hello.ts`; `OpenPositionRequest` vs `ClosePositionRequest` in `types.ts` |
| **17** | User taps Enable and sees balance they never knowingly deposited | Bundling USDC deposit into "Enable One-Click Trading" is a **consent bug**. Enable = **setup only** (session + basket + ledger + delegate). Only disclosed transfer: **0.01 SOL** rent top-up to session key (recoverable on revoke). Deposits/withdrawals = explicit user-typed amount + dedicated approval | Copy tap-trade boundary: `lib/enable.ts` (setup), `lib/funds.ts` (funds). Label wallet vs basket vs margin | [V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md#consent-boundary-gotcha-17) |
| **18** | UI shows "money I never deposited"; wrong balance after withdraw | **Basket `debits` / `pendingCredits` are accounting lines, NOT balance** (only grow). **V2 state lives on ER** after delegate — base-chain `getProgramAccounts` sees almost nothing. Formula: `available = ledger.deposits − basket.debits + basket.pendingCredits`. **`ledger.deposits` is cumulative** (withdrawals don't decrement it) | Query **ER first**; never display debits as balance; net all three terms from same chain source. Ledger memcmp: discriminator **`9bYPoR9mRKo`** @0, owner @16 | `examples/tap-trade/lib/hooks.ts` → `useBasketBalance`; [ApiReferenceV2.md](ApiReferenceV2.md) |
| **19** | Execute withdrawal fails with **`0xbc4 AccountNotInitialized`** (settlement_receipt) | Two-phase: `request-withdrawal` → settlement **~30–90s** on base → `execute-withdrawal`. Early execute = **timing state, not failure** | Map to "settlement crossing from rollup"; poll **unsigned** `simulateTransaction({ sigVerify: false, replaceRecentBlockhash: true })` until pass, then **one** real signature — no retry popups | `examples/tap-trade/lib/funds.ts`; [V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) steps 9–10 |
| **20** | UI shows −$0.20 (−4%) while `positionMetrics.pnlWithFeeUsdUi` says −$11.43 (−229%) | Indexer values exits through `custody.pricing.tradeSpread` (~**10%** on SOL); leverage/liq degenerate when collateral − spread-loss ≤ 0. Product PnL uses mark price | Compute client-side: `pricePnl = (mark − entry)/entry × size × dir`; subtract fees; `leverage = size/collateral`; `liq ≈ entry × (1 ∓ collateral/size × 0.92)`. **Never render** `pnlWithFeeUsdUi` / `leverageUi` / `liquidationPriceUi` directly | `examples/tap-trade/lib/format.ts` → `computePositionView` |
| **21** | First fill: size ≠ collateral × leverage; instant red on new position; "30–50ms" not achieved remotely | (1) **Entry spread** reshapes size: buyingPower ÷ (1+spread) for longs. (2) Instant red ≈ **exit spread** on fresh position. (3) Confirm latency = **geography** (~300ms RTT distant vs tens of ms near validator) — ER CDN edge ≠ RPC origin | Display **effective** size/leverage; browser→ER direct (CORS `*`); optimistic UI + stream reconcile; dev-server inflates latency | [V2Trading.md](Workflows/V2Trading.md); openapi reverse-position 2% note |
| **22** | Polled submit→confirmed reads ~570–620ms; blamed on "slow rollup" | Measured warm ER origin ~**300ms RTT** from distant client; rollup executes in **tens of ms**. `confirmMs` includes **2× user network distance** | Split: `SendResult.sendMs` ≈ 1 wire trip; network ≈ **2×sendMs**; rollup ≈ **confirmMs − 2×sendMs**. Perceived speed from **stream**, not poll. Sub-50ms totals need infra **near ER validator region** | `sign.ts` → `SendResult` `{ signature, confirmMs, sendMs? }`; `owner-stream.ts` |

---

## Quick SDK reference

| Need | Import |
|------|--------|
| Normalize errors | `assertNoErr`, `FlashV2Error` from `flash-v2` |
| Trigger price check | `validateTriggerPrice({ side, kind, price, markPrice })` |
| Full vs partial close | `isFullClose(closeUsd, positionSizeUsd)` |
| Collateral for TP/SL | `checkCollateralForTriggers(collateralUsd, entryFeeUsd?)` |
| Dual-RPC submit | `signAndSend(flash.network.erRpc \| flash.network.baseRpc, tx64, keypair)` |
| Live state | `subscribeOwner({ owner, onUpdate })` |

Constants (`guards.ts`): `MIN_COLLATERAL_USD_AFTER_FEES = 10`, `RECOMMENDED_MIN_COLLATERAL_USD = 11`, `FULL_CLOSE_THRESHOLD = 0.97`.

---

## Before shipping v2 code

1. Read this entire checklist.
2. Read [SdkV2.md](SdkV2.md) for install and client surface.
3. Read [Workflows/V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) if touching setup/funds.
4. Read [Workflows/V2Trading.md](Workflows/V2Trading.md) if touching trades/triggers/limits.
5. Run `bun run typecheck` in examples-v2 after integration changes.

**Canonical upstream:** [github.com/flash-trade/examples-v2/GOTCHAS.md](https://github.com/flash-trade/examples-v2/blob/main/GOTCHAS.md)
