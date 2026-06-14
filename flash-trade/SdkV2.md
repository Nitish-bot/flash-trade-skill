# Flash Trade v2 TypeScript SDK (`flash-v2`)

Typed client for the Flash Trade **v2** REST API on MagicBlock Ephemeral Rollup. Ships as **raw TypeScript** — no build step, no `dist/`.

**Status: unpublished — not on npm.** There is no `npm install flash-v2`. The client is real and lives in the [examples-v2](https://github.com/flash-trade/examples-v2) monorepo at `packages/flash-v2/`.

> **Reconciling AGENTS.md:** `examples-v2/AGENTS.md` says "no public V2 SDK" — that means **no npm package**, not "no client exists." This repo *is* the typed client; consume it via clone + Bun workspace or `file:` dependency.

For REST endpoint details, see [ApiReferenceV2.md](ApiReferenceV2.md). For workflows, see [V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) and [V2Trading.md](Workflows/V2Trading.md). **Mandatory guardrails:** [Gotchas.md](Gotchas.md).

---

## Package Facts

From `packages/flash-v2/package.json`:

| Field | Value |
|-------|-------|
| Name | `flash-v2` |
| Version | `0.1.0` |
| Entry | `src/index.ts` (`main`, `types`, `exports["."]`) |
| Build | **None** — ships raw `.ts`; Bun runs it natively |
| Dependency | `@solana/web3.js ^1.98.2` |
| Runtime | **Bun ≥ 1.1.0** (workspace root `engines.bun`) |

---

## Appendix A — Clone & Install Path

### Clone + quality gate

```bash
git clone https://github.com/flash-trade/examples-v2.git
cd examples-v2
bun install
bun run typecheck   # quality gate: tsc --noEmit across all workspaces
```

**Requirements:** Bun ≥ 1.1.0. Alternatively use a TS-resolving bundler (e.g. Next.js 15).

### Inside the monorepo (Bun workspace)

`package.json`:

```json
{
  "dependencies": {
    "flash-v2": "workspace:*"
  }
}
```

Workspace root (`examples-v2/package.json`): `"workspaces": ["packages/*", "examples/*"]`

### External project (`file:` dependency)

```json
{
  "dependencies": {
    "flash-v2": "file:../path/to/examples-v2/packages/flash-v2"
  }
}
```

```bash
bun install
```

### Import (no build step)

```typescript
import {
  FlashV2Client,
  subscribeOwner,
  signAndSend,
  assertNoErr,
  resolveNetwork,
  MAINNET,
  validateTriggerPrice,
  isFullClose,
  checkCollateralForTriggers,
} from "flash-v2";
```

Package entry: `packages/flash-v2/src/index.ts`.

---

## Environment Variables

From `examples-v2/.env.example` (defaults in `packages/flash-v2/src/network.ts` via `resolveNetwork()`):

| Variable | Default | Purpose |
|----------|---------|---------|
| `FLASH_V2_BASE_URL` | `https://flashapi.trade/v2` | REST API base (includes `/v2` suffix) |
| `ER_RPC_URL` | `https://flash.magicblock.xyz` | Submit **trading** transactions |
| `BASE_RPC_URL` | `https://api.mainnet-beta.solana.com` | Submit **setup + withdrawal** transactions (use keyed RPC in prod) |
| `KEYPAIR_PATH` | — | Required for `lifecycle --submit` only |

Browser (tap-trade) equivalents: `NEXT_PUBLIC_FLASH_API_BASE`, `NEXT_PUBLIC_ER_RPC`, `NEXT_PUBLIC_BASE_RPC`.

---

## `FlashV2Client`

Constructor: `new FlashV2Client(config?: Partial<NetworkConfig>)`. Exposes `flash.network` (`apiBase`, `erRpc`, `baseRpc`).

**Method count:** **35 REST methods** on `FlashV2Client` + **`subscribeOwner()`** WebSocket helper = **36 API paths** (matches `client.ts` header and `openapi.v2.json` `/v2/*` paths).

All paths are relative to `network.apiBase` (`https://flashapi.trade/v2`).

### Reads (14 methods)

| Method | REST | Submit RPC |
|--------|------|------------|
| `health()` | `GET /health` | — |
| `tokens()` | `GET /tokens` | — |
| `prices()` | `GET /prices` | — |
| `price(symbol)` | `GET /prices/{symbol}` | — |
| `poolData()` | `GET /pool-data` | — |
| `poolDataByPool(poolPubkey)` | `GET /pool-data/{pool_pubkey}` | — |
| `owner(owner)` | `GET /owner/{owner}` | — |
| `rawPools()` | `GET /raw/pools` | — |
| `rawPool(pubkey)` | `GET /raw/pools/{pubkey}` | — |
| `rawCustodies()` | `GET /raw/custodies` | — |
| `rawCustody(pubkey)` | `GET /raw/custodies/{pubkey}` | — |
| `rawMarkets()` | `GET /raw/markets` | — |
| `rawMarket(pubkey)` | `GET /raw/markets/{pubkey}` | — |
| `rawBasket(basketPubkey)` | `GET /raw/baskets/{pubkey}` | — |

### Account setup & funds (4 methods → `network.baseRpc`)

| Method | REST |
|--------|------|
| `initBasket(req)` | `POST /transaction-builder/init-basket` |
| `initDepositLedger(req)` | `POST /transaction-builder/init-deposit-ledger` |
| `delegateBasket(req)` | `POST /transaction-builder/delegate-basket` |
| `depositDirect(req)` | `POST /transaction-builder/deposit-direct` |

### Trading (5 methods → `network.erRpc`)

| Method | REST |
|--------|------|
| `openPosition(req)` | `POST /transaction-builder/open-position` |
| `closePosition(req)` | `POST /transaction-builder/close-position` |
| `reversePosition(req)` | `POST /transaction-builder/reverse-position` |
| `addCollateral(req)` | `POST /transaction-builder/add-collateral` |
| `removeCollateral(req)` | `POST /transaction-builder/remove-collateral` |

### Triggers & limits (6 methods → `network.erRpc`)

| Method | REST |
|--------|------|
| `placeTriggerOrder(req)` | `POST /transaction-builder/place-trigger-order` |
| `placeTpSl(req)` | `POST /transaction-builder/place-tp-sl` |
| `editTriggerOrder(req)` | `POST /transaction-builder/edit-trigger-order` |
| `cancelTriggerOrder(req)` | `POST /transaction-builder/cancel-trigger-order` |
| `editLimitOrder(req)` | `POST /transaction-builder/edit-limit-order` |
| `cancelLimitOrder(req)` | `POST /transaction-builder/cancel-limit-order` |

### Withdrawal (2 methods → `network.baseRpc`)

| Method | REST |
|--------|------|
| `requestWithdrawal(req)` | `POST /transaction-builder/request-withdrawal` |
| `executeWithdrawal(req)` | `POST /transaction-builder/execute-withdrawal` |

### Previews (4 methods — no transaction)

| Method | REST |
|--------|------|
| `previewLimitOrderFees(req)` | `POST /preview/limit-order-fees` |
| `previewExitFee(req)` | `POST /preview/exit-fee` |
| `previewTpSl(req)` | `POST /preview/tp-sl` |
| `previewMargin(req)` | `POST /preview/margin` |

`FlashV2Client.request()` calls `assertNoErr()` on all responses — HTTP 200 + `err` body throws `FlashV2Error`.

---

## Signing Helpers

From `src/sign.ts`. Transactions from the API are **partially signed** — never replace the blockhash.

| Export | Purpose |
|--------|---------|
| `decodeTransaction(base64)` | Base64 → `VersionedTransaction` |
| `signWithKeypair(base64, keypair)` | Fill owner/payer signature slot |
| `signWithWallet(base64, signer)` | Wallet-adapter compatible signing |
| `sendAndConfirm(rpcUrl, tx, opts?)` | Submit + poll confirmation; returns `{ signature, confirmMs, sendMs? }` |
| `signAndSend(rpcUrl, base64, keypair, opts?)` | Keypair sign + submit + confirm one-liner |

**Submit routing:** trading → `flash.network.erRpc`; setup/withdrawal → `flash.network.baseRpc`.

```typescript
const flash = new FlashV2Client();
const built = await flash.openPosition({ ...req, owner });
const { signature, confirmMs } = await signAndSend(
  flash.network.erRpc,
  built.transactionBase64!,
  keypair,
);
```

---

## Network & Errors

From `src/network.ts` and `src/errors.ts`:

| Export | Purpose |
|--------|---------|
| `MAINNET` | Default `NetworkConfig` constant |
| `resolveNetwork()` | Env-aware config (`FLASH_V2_BASE_URL`, `ER_RPC_URL`, `BASE_RPC_URL`) |
| `NetworkConfig` | `{ name, apiBase, erRpc, baseRpc }` type |
| `FlashV2Error` | Normalized API error with `channel` |
| `assertNoErr(endpoint, body)` | Throw on HTTP 200 + `err` field |
| `ErrorChannel` | `"body-err"` \| `"http-400"` \| `"http-500"` \| `"http-other"` |

---

## Guards

From `src/guards.ts`. Call **before signing** — the API does not validate trigger prices or full-close semantics.

| Constant / Function | Value / Purpose |
|---------------------|-----------------|
| `MIN_COLLATERAL_USD_AFTER_FEES` | **10** — on-chain minimum after entry fees for TP/SL/limit |
| `RECOMMENDED_MIN_COLLATERAL_USD` | **11** — practical floor that clears the $10 rule |
| `FULL_CLOSE_THRESHOLD` | **0.97** — ≥97% of size (or `0`) = full close |
| `checkCollateralForTriggers(collateralUsd, entryFeeUsd?)` | Returns `{ ok, remaining, reason? }` |
| `validateTriggerPrice({ side, kind, price, markPrice })` | LONG: limit/SL < mark, TP > mark (SHORT mirrored). Wrong → on-chain **6057** |
| `isFullClose(closeUsd, positionSizeUsd)` | Detect full vs partial close intent |
| `PriceKind` | `"limit"` \| `"tp"` \| `"sl"` |

---

## Streaming: `subscribeOwner()`

From `src/owner-stream.ts`. WebSocket path: `/v2/owner/{owner}/ws`.

```typescript
const stream = subscribeOwner({
  owner: walletPubkey,
  updateIntervalMs: 1000,
  onUpdate: (snapshot, source) => {
    // source: "basket" | "metrics" | "poll"
    console.log(snapshot.positionMetrics);
  },
  onStatus: (status, detail) => { /* connecting | open | polling | closed */ },
});

// later
stream.close();
```

**Merge behavior:**
- `basket` frames → full snapshot (positions + orders + raw bytes)
- `metrics` frames → position metrics only, **folded into** the last basket (orders stay from last basket)
- Reconnect with backoff (1s/2s/4s); after 3 failures, polls `GET /owner/{owner}` every 5s and retries WS every 30s
- Limit: **5 connections per owner** (HTTP 429) — one `subscribeOwner` per owner

Returns `OwnerStream` with `current` (latest merged snapshot) and `close()`.

---

## Types

`export type * from "./types.ts"` re-exports all request/response interfaces.

Notable v2 response fields:
- **`youRecieveUsdUi`** — intentionally misspelled; matches backend (do not rename)
- `swapInPriceUi`, `swapOutPriceUi`, `swapFeeUsdUi` — always `null` on v2 (no SWAP)

See `OpenPositionRequest`, `BasketSnapshot`, `PriceInfo`, `TokenInfo`, etc. in `src/types.ts`.

---

## Examples Map

| Example | Path | Purpose | Run |
|---------|------|---------|-----|
| **hello** | `packages/flash-v2/src/hello.ts` | Live price + open-position quote, **no wallet** | `bun run hello` |
| **lifecycle** | `packages/flash-v2/src/lifecycle.ts` | Full 10-step account walkthrough; DRY-RUN default | `bun run lifecycle` / `bun run lifecycle -- --submit` |
| **tap-trade** | `examples/tap-trade/` | Next.js tap-trading UI, session keys, consent boundaries | `bun run tap-trade` |
| **copy-trade** | `examples/copy-trade/` | Leader/follower mirror bot via snapshot diff | `LEADER=<pk> bun run dev` (in example dir) |
| **_template** | `examples/_template/` | Starter: price + quote + `subscribeOwner` | `bun run dev` (in example dir) |

### Workspace root scripts

From `examples-v2/package.json`:

```bash
bun install          # workspace install
bun run hello        # price + quote, no wallet
bun run lifecycle    # full walkthrough (dry run)
bun run typecheck    # tsc --noEmit (quality gate)
bun run tap-trade    # Next.js dev server
```

---

## Quick Start

```typescript
import { FlashV2Client, signAndSend } from "flash-v2";
import { Keypair } from "@solana/web3.js";

const flash = new FlashV2Client();

// Read — no wallet
const sol = await flash.price("SOL");
console.log(sol.priceUi, sol.marketSession);

// Quote — omit owner
const quote = await flash.openPosition({
  inputTokenSymbol: "USDC",
  outputTokenSymbol: "SOL",
  inputAmountUi: "11",
  leverage: 5,
  tradeType: "LONG",
});
console.log(quote.newEntryPrice, quote.entryFee, quote.youRecieveUsdUi);

// Trade — include owner, submit to ER
const keypair = Keypair.generate(); // use real keypair
const open = await flash.openPosition({
  inputTokenSymbol: "USDC",
  outputTokenSymbol: "SOL",
  inputAmountUi: "11",
  leverage: 5,
  tradeType: "LONG",
  owner: keypair.publicKey.toBase58(),
});
if (open.transactionBase64) {
  await signAndSend(flash.network.erRpc, open.transactionBase64, keypair);
}
```

---

## Dual-RPC Submit Reference

| Operation | Submit to |
|-----------|-----------|
| `initBasket`, `initDepositLedger`, `delegateBasket`, `depositDirect` | `network.baseRpc` |
| `openPosition`, `closePosition`, `reversePosition`, `addCollateral`, `removeCollateral`, trigger/limit methods | `network.erRpc` |
| `requestWithdrawal`, `executeWithdrawal` | `network.baseRpc` |

Mixing ER-built tx with base RPC (or vice versa) fails.

Lifecycle order and setup detection: [V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md).

---

## Related Docs

| File | Content |
|------|---------|
| [ApiReferenceV2.md](ApiReferenceV2.md) | Full v2 REST endpoint catalog |
| [Workflows/V2SetupLifecycle.md](Workflows/V2SetupLifecycle.md) | 10-step setup walkthrough |
| [Workflows/V2Trading.md](Workflows/V2Trading.md) | Trading patterns, guards usage |
| [Gotchas.md](Gotchas.md) | Mandatory v2 agent guardrails (22 items) |
| [examples-v2/GOTCHAS.md](https://github.com/flash-trade/examples-v2/blob/main/GOTCHAS.md) | Upstream source (mirrored in skill) |

**Canonical repo:** [github.com/flash-trade/examples-v2/tree/main/packages/flash-v2](https://github.com/flash-trade/examples-v2/tree/main/packages/flash-v2)
