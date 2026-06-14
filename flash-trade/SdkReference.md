# Flash Trade TypeScript SDK Reference (v1)

Advanced integration path using **`flash-sdk`** (v1) for direct on-chain interaction. Use this when you need full control over transaction construction, custom program composition, or client-side computation.

> **v2 client:** MagicBlock / basket flows use the unpublished `flash-v2` package — see [SdkV2.md](SdkV2.md). This document is **v1 flash-sdk only**.

**Recommended minimum:** `flash-sdk >= 3.1.10` (highest documented version gate in DOCS.md). DOCS.md does not pin a single canonical npm "latest" — see open question **Q6** in [PLAN.md](../PLAN.md) for confirmation against [npm flash-sdk](https://www.npmjs.com/package/flash-sdk).

**For most integrations, the [REST API](ApiReference.md) is simpler.** Use the SDK when you need:
- Client-side transaction building (no API dependency)
- Custom instruction composition with other Solana programs
- Direct on-chain view queries (ViewHelper / simulateTransaction views)
- Composability flows (`swapAndOpen`, `closeAndSwap`)
- Multi-pool routing across all mainnet FLP pools

## v15.16+ Migration Notes

If upgrading from older flash-sdk releases:

| Change | Before | After (v15.16+) |
|--------|--------|-----------------|
| **Pricing** | `@pythnetwork/client` / Pythnet RPC | [Pyth Lazer](https://pyth.network/lazer) HTTP proxy via `getPrices()` — no `@pythnetwork/client` dependency |
| **Pool selection** | Hardcoded `Crypto.1` | `POOL_CONFIGS` array + `getRequiredPoolConfig` / `getPoolConfigForMarket` |
| **Fee discounts** | Manual `Privilege.None` | `resolvePrivilegeAccounts()` auto-picks Stake / Referral / None per wallet |
| **Trade signatures** | `(poolConfig, Privilege.None)` | `(poolConfig, privilege, tokenStakeAccount, userReferralAccount)` triplet |

Pool definitions ship in `node_modules/flash-sdk/dist/PoolConfig.json`.

## Version Gates

Some helpers require minimum flash-sdk versions (from DOCS.md):

| Feature | Minimum version | Methods |
|---------|-----------------|---------|
| LP amount/fee **view** helpers | **≥ 2.31.6** | `getAddLiquidityAmountAndFeeView`, `getAddCompoundingLiquidityAmountAndFeeView`, `getRemoveLiquidityAmountAndFeeView`, `getRemoveCompoundingLiquidityAmountAndFeeView` |
| **Revenue** (FAF fee share) | **≥ 2.52.1** | `getUserClaimableRevenueAmount`, `collectRevenue` |
| **`setLpTokenPrice`** (keeper / composability CPI) | **≥ 3.1.10** | `setLpTokenPrice` |

Install at or above the highest gate you need: `npm install flash-sdk@^3.1.10`.

## Setup

### Install

```bash
npm install flash-sdk @coral-xyz/anchor @solana/web3.js @solana/spl-token
```

### Environment Variables

```env
RPC_URL=https://your-mainnet-rpc.example.com
ANCHOR_WALLET=./localPublicKey.json
# Optional — defaults to https://pyth-lazer-proxy-3.dourolabs.app
LAZER_PROXY_URL=https://your-own-lazer-proxy.example.com
```

`ANCHOR_WALLET` is consumed by `AnchorProvider.local`. Read-only simulations use the wallet pubkey; transactions require SOL for fees/rent.

### Multi-Pool Configuration

**Mainnet pools** (load every pool you might trade against — the SDK auto-routes per trade):

| Pool name      | a.k.a. | Notable markets             |
| -------------- | ------ | --------------------------- |
| `Crypto.1`     | flp.1  | BTC, ETH, SOL, ZEC, JitoSOL |
| `Virtual.1`    | flp.2  | Virtuals                    |
| `Governance.1` | flp.3  | HYPE, JUP, JTO              |
| `Community.1`  | flp.4  | BONK, PENGU, PUMP           |
| `Community.2`  | flp.5  | WIF                         |
| `Trump.1`      | flp.7  | FARTCOIN                    |
| `Ore.1`        | flp.8  | ORE                         |
| `Remora.1`     | flp.r  | Remora                      |
| `Equity.1`     | flp.x  | SPY and other equities      |

**Devnet:** `devnet.1` through `devnet.5`.

All mainnet pools share the same program IDs. One `PerpetualsClient` serves every pool — the per-trade `poolConfig` scopes each instruction.

```typescript
import { PerpetualsClient, PoolConfig, Side, Privilege, isVariant } from "flash-sdk";
import { AnchorProvider, BN } from "@coral-xyz/anchor";
import { Connection, PublicKey } from "@solana/web3.js";

const connection = new Connection(process.env.RPC_URL!);
const provider = new AnchorProvider(connection, wallet, {
  commitment: "processed",
  preflightCommitment: "processed",
  skipPreflight: true,
});

export const MAINNET_POOL_NAMES = [
  "Crypto.1", "Virtual.1", "Governance.1", "Community.1", "Community.2",
  "Trump.1", "Ore.1", "Remora.1", "Equity.1",
] as const;

export const POOL_CONFIGS: PoolConfig[] = MAINNET_POOL_NAMES.map((n) =>
  PoolConfig.fromIdsByName(n, "mainnet-beta")
);

const client = new PerpetualsClient(
  provider,
  POOL_CONFIGS[0].programId,
  POOL_CONFIGS[0].perpComposibilityProgramId,
  POOL_CONFIGS[0].fbNftRewardProgramId,
  POOL_CONFIGS[0].rewardDistributionProgram.programId,
  { prioritizationFee: 10_000 },
);
```

### Pool Routing Helpers

```typescript
/** Pool that has a market for `targetSymbol` on the given `side`. */
export const getRequiredPoolConfig = (targetSymbol: string, side: Side): PoolConfig => {
  for (const config of POOL_CONFIGS) {
    const targetToken = config.tokens.find((t) => t.symbol === targetSymbol);
    if (!targetToken) continue;
    const market = config.markets.find(
      (m) =>
        m.targetMint.equals(targetToken.mintKey) &&
        isVariant(m.side, "long") === isVariant(side, "long")
    );
    if (market) return config;
  }
  throw new Error(`No pool with ${targetSymbol} market for side`);
};

/** Pool that owns a position's market account (checks `marketsDeprecated` too). */
export const getPoolConfigForMarket = (marketPk: PublicKey): PoolConfig => {
  for (const config of POOL_CONFIGS) {
    if (
      config.markets.find((m) => m.marketAccount.equals(marketPk)) ||
      config.marketsDeprecated.find((m) => m.marketAccount.equals(marketPk))
    ) {
      return config;
    }
  }
  throw new Error(`No pool contains market ${marketPk.toBase58()}`);
};

const poolConfig = getRequiredPoolConfig("SOL", Side.Long);
await client.loadAddressLookupTable(poolConfig);
```

**Critical:** Always call `loadAddressLookupTable()` (or `getOrLoadAddressLookupTable()`) before any operation. Transactions fail without ALTs.

## Pyth Lazer HTTP Pricing

Every trade needs fresh oracle prices. flash-sdk v15.16+ uses the Pyth Lazer HTTP proxy — one GET returns prices for every token across every pool.

```typescript
import { BN, OraclePrice, PoolConfig } from "flash-sdk";

export const LAZER_PROXY_BASE_URL =
  process.env.LAZER_PROXY_URL ?? "https://pyth-lazer-proxy-3.dourolabs.app";

export const getPrices = async (): Promise<
  Map<string, { price: OraclePrice; emaPrice: OraclePrice }>
> => {
  const lazerIdToTokens = new Map<number, PoolConfig["tokens"][number][]>();
  for (const config of POOL_CONFIGS) {
    for (const token of config.tokens) {
      const list = lazerIdToTokens.get(token.lazerId) ?? [];
      list.push(token);
      lazerIdToTokens.set(token.lazerId, list);
    }
  }

  const feedParams = Array.from(lazerIdToTokens.keys())
    .map((id) => `price_feed_ids=${id}`)
    .join("&");
  const response = await fetch(`${LAZER_PROXY_BASE_URL}/v1/latest_price?${feedParams}`);
  if (!response.ok) throw new Error(`Lazer latest_price HTTP ${response.status}`);
  const json = await response.json();

  const priceMap = new Map<string, { price: OraclePrice; emaPrice: OraclePrice }>();
  for (const feed of json.priceFeeds) {
    const matched = lazerIdToTokens.get(feed.priceFeedId);
    if (!matched) continue;
    const priceOracle = new OraclePrice({
      price: new BN(feed.price),
      exponent: new BN(feed.exponent),
      confidence: new BN(feed.confidence.toString()),
      timestamp: new BN(Math.floor(feed.feedUpdateTimestamp / 1_000_000)),
    });
    for (const token of matched) {
      priceMap.set(token.symbol, { price: priceOracle, emaPrice: priceOracle });
    }
  }
  return priceMap;
};
```

Set `LAZER_PROXY_URL` in production instead of the public default proxy.

## Privilege Accounts (Referral & Stake)

Every trade accepts `(privilege, tokenStakeAccount, userReferralAccount)` for fee discounts:

| `Privilege` | When | `tokenStakeAccount` | `userReferralAccount` |
|-------------|------|---------------------|------------------------|
| `Privilege.Stake` | Active FAF stake (level ≥ 1) | Trader's `token_stake` PDA | Trader's `referral` PDA |
| `Privilege.Referral` | Referred by another user | **Referrer's** stake PDA | Trader's `referral` PDA |
| `Privilege.None` | Default | `PublicKey.default` | `PublicKey.default` |

`Privilege.NFT` is deprecated. PDA seeds: `['referral', wallet]`, `['token_stake', wallet]`.

```typescript
import { Privilege, Referral, TokenStake } from "flash-sdk";

const resolvePrivilegeAccounts = async (trader: PublicKey) => {
  const userReferralAccountPk = PublicKey.findProgramAddressSync(
    [Buffer.from("referral"), trader.toBuffer()], POOL_CONFIGS[0].programId,
  )[0];
  const userTokenStakeAccountPk = PublicKey.findProgramAddressSync(
    [Buffer.from("token_stake"), trader.toBuffer()], POOL_CONFIGS[0].programId,
  )[0];

  const [referralInfo, tokenStakeInfo] = await connection.getMultipleAccountsInfo([
    userReferralAccountPk, userTokenStakeAccountPk,
  ]);

  if (tokenStakeInfo) {
    const tokenStake = client.program.coder.accounts.decode<TokenStake>("tokenStake", tokenStakeInfo.data);
    if (tokenStake.level >= 1) {
      return { privilege: Privilege.Stake, tokenStakeAccount: userTokenStakeAccountPk, userReferralAccount: userReferralAccountPk };
    }
  }
  if (referralInfo) {
    const referral = client.program.coder.accounts.decode<Referral>("referral", referralInfo.data);
    return { privilege: Privilege.Referral, tokenStakeAccount: referral.refererTokenStakeAccount, userReferralAccount: userReferralAccountPk };
  }
  return { privilege: Privilege.None, tokenStakeAccount: PublicKey.default, userReferralAccount: PublicKey.default };
};
```

## openPositionAuto

Dispatches to `openPosition` (direct collateral) or `openPositionWithSwap` / `swapAndOpen` (swap needed):

```typescript
const openPositionAuto = async (
  inputTokenSymbol: string, outputTokenSymbol: string,
  inputAmount: string, side: Side, leverage: number,
) => {
  const poolConfig = getRequiredPoolConfig(outputTokenSymbol, side);
  const inputToken = poolConfig.tokens.find((t) => t.symbol === inputTokenSymbol);
  if (!inputToken) throw new Error(`${inputTokenSymbol} not in pool ${poolConfig.poolName}`);
  const outputToken = poolConfig.tokens.find((t) => t.symbol === outputTokenSymbol)!;
  const directMarket = poolConfig.markets.find(
    (m) => m.targetMint.equals(outputToken.mintKey) &&
      m.collateralMint.equals(inputToken.mintKey) &&
      isVariant(m.side, "long") === isVariant(side, "long"),
  );
  return directMarket
    ? openPosition(inputTokenSymbol, outputTokenSymbol, inputAmount, side, leverage)
    : openPositionWithSwap(inputTokenSymbol, outputTokenSymbol, inputAmount, side, leverage);
};

await openPositionAuto("SOL", "SOL", "0.1", Side.Long, 3);      // no swap
await openPositionAuto("USDC", "TRUMP", "25", Side.Long, 2);   // swapAndOpen
```

---

## Position Management

> Snippets below use simplified `Privilege.None` for brevity. In production, call `resolvePrivilegeAccounts()` and pass the full triplet.

### Open Position

```typescript
const { instructions, additionalSigners } = await client.openPosition(
  "SOL",                                          // target symbol
  "USDC",                                         // collateral symbol
  { price: new BN(150_000_000), exponent: -6 },   // max entry price (slippage)
  new BN(100_000_000),                             // 100 USDC collateral (6 decimals)
  new BN(1_000_000_000),                           // 1 SOL size (9 decimals)
  Side.Long,
  poolConfig,
  Privilege.None,
);
const sig = await client.sendTransaction(instructions, additionalSigners);
```

**Gotchas:**
- `priceWithSlippage` = worst acceptable entry price. Above oracle for longs, below for shorts.
- `sizeAmount` uses **target token decimals** (SOL=9, BTC=8), NOT USD.
- Leverage = sizeUsd / collateralUsd. Enforced on-chain against custody limits.
- Fetch prices via `getPrices()` before computing slippage and size.

### Close Position

```typescript
const { instructions, additionalSigners } = await client.closePosition(
  "SOL", "USDC",
  { price: new BN(140_000_000), exponent: -6 },  // min exit price (below oracle for longs)
  Side.Long, poolConfig, Privilege.None,
);
```

For close + swap to a different output token, use `closeAndSwap` (see Composability).

### Increase / Decrease Size

```typescript
// Increase
const { instructions } = await client.increaseSize(
  "SOL", "USDC", priceWithSlippage,
  new BN(500_000_000),  // add 0.5 SOL to size
  Side.Long, poolConfig, Privilege.None,
);

// Decrease
const { instructions } = await client.decreaseSize(
  "SOL", "USDC", priceWithSlippage,
  new BN(500_000_000),  // remove 0.5 SOL from size
  Side.Long, poolConfig, Privilege.None,
);
```

## Collateral

```typescript
// Add collateral (token decimals)
const { instructions } = await client.addCollateral(
  "SOL", "USDC",
  new BN(50_000_000),  // 50 USDC (6 decimals)
  Side.Long, poolConfig, Privilege.None,
);

// Remove collateral (USD value, 6 decimals)
const { instructions } = await client.removeCollateral(
  "SOL", "USDC",
  new BN(25_000_000),  // $25 USD
  Side.Long, poolConfig, Privilege.None,
);
```

**Note:** `addCollateral` = token decimals. `removeCollateral` = USD decimals. This asymmetry is intentional.

## Trigger Orders (TP/SL)

```typescript
// Place take-profit
const { instructions } = await client.placeTriggerOrder(
  "SOL", "USDC", Side.Long,
  {
    triggerPrice: { price: new BN(200_000_000), exponent: -6 },
    deltaSizeAmount: new BN(500_000_000),  // close 0.5 SOL at trigger
    isStopLoss: false,                      // false=TP, true=SL
  },
  poolConfig, Privilege.None,
);

// Edit trigger order
await client.editTriggerOrder("SOL", "USDC", Side.Long, {
  orderId: 0,  // index 0-4
  triggerPrice: { price: new BN(210_000_000), exponent: -6 },
  deltaSizeAmount: new BN(500_000_000),
  isStopLoss: false,
}, poolConfig, Privilege.None);

// Cancel trigger order
await client.cancelTriggerOrder("SOL", "USDC", Side.Long, {
  orderId: 0,
  isStopLoss: false,
}, poolConfig, Privilege.None);
```

## Limit Orders

```typescript
// Place limit order
const { instructions } = await client.placeLimitOrder(
  "SOL", "USDC", Side.Long,
  {
    limitPrice: { price: new BN(140_000_000), exponent: -6 },
    sizeAmount: new BN(1_000_000_000),
    reserveAmount: new BN(100_000_000),         // USDC collateral reserved
    stopLossPrice: { price: new BN(0), exponent: 0 },   // optional
    takeProfitPrice: { price: new BN(0), exponent: 0 },  // optional
  },
  poolConfig, Privilege.None,
);

// Cancel limit order (set sizeAmount=0)
await client.editLimitOrder("SOL", "USDC", Side.Long, {
  orderId: 0,
  limitPrice: { price: new BN(0), exponent: 0 },
  sizeAmount: new BN(0),  // size=0 signals cancellation
  stopLossPrice: { price: new BN(0), exponent: 0 },
  takeProfitPrice: { price: new BN(0), exponent: 0 },
}, poolConfig, Privilege.None);
```

## Composability (Atomic Multi-Step)

```typescript
// Swap token to collateral + open position (single transaction)
const { instructions } = await client.swapAndOpen(
  "SOL",   // target (same as output market)
  "ETH",   // target
  "USDC",  // collateral / input after swap
  priceWithSlippage, inputAmount, sizeAmount,
  Side.Long, poolConfig, Privilege.None,
);

// Close position + swap proceeds (single transaction)
const { instructions } = await client.closeAndSwap(
  "ETH", "USDC", "SOL",  // target, collateral, output
  priceWithSlippage, Side.Long, poolConfig, Privilege.None,
);

// Swap + add collateral
const { instructions } = await client.swapAndAddCollateral(
  "SOL", "ETH", "USDC", amountIn,
  Side.Long, poolConfig, Privilege.None,
);

// Remove collateral + swap
const { instructions } = await client.removeCollateralAndSwap(
  "ETH", "USDC", "SOL", collateralDeltaUsd,
  Side.Long, poolConfig, Privilege.None,
);
```

## View Helpers (Read-Only Queries)

On-chain view queries that return pricing and PnL data without modifying state:

```typescript
import { ViewHelper } from "flash-sdk";
const viewHelper = new ViewHelper(connection, provider);

// Entry price and fees for a potential position
const { entryPrice, feeUsd } = await viewHelper.getEntryPriceAndFee(
  "SOL", "USDC", collateralAmount, sizeAmount, Side.Long, poolConfig
);

// Exit price and fees for closing
const { price, feeUsd } = await viewHelper.getExitPriceAndFee(
  "SOL", "USDC", Side.Long, poolConfig
);

// Current PnL
const { profit, loss } = await viewHelper.getPnl("SOL", "USDC", Side.Long, poolConfig);

// Full position data
const posData = await viewHelper.getPositionData("SOL", "USDC", Side.Long, poolConfig);

// Liquidation price
const liqPrice = await viewHelper.getLiquidationPrice("SOL", "USDC", Side.Long, poolConfig);

// Whether position is currently liquidatable
const isLiq = await viewHelper.getLiquidationState("SOL", "USDC", Side.Long, poolConfig);

// Oracle price
const oraclePrice = await viewHelper.getOraclePrice("SOL", poolConfig);

// Swap quote
const { amountOut, feeIn, feeOut } = await viewHelper.getSwapAmountAndFees(
  "USDC", "SOL", amountIn, poolConfig
);

// LP token price
const lpPrice = await viewHelper.getLpTokenPrice(poolConfig);

// Pool AUM
const aumUsd = await viewHelper.getAssetsUnderManagement(poolConfig);
```

For live mark prices in hot paths, prefer `getPrices()` (Lazer HTTP) over repeated view simulations.

## Liquidity Provision

Requires **flash-sdk ≥ 2.31.6** for LP amount/fee view helpers.

```typescript
// Quote min LP out before add (flash-sdk >= 2.31.6)
const { amount: minLpAmountOut, fee } = await client.getAddLiquidityAmountAndFeeView(
  usdcInputAmount, poolConfig.poolAddress, usdcCustody.custodyAccount, poolConfig,
);

// Add liquidity and auto-stake (sFLP)
const { instructions } = await client.addLiquidityAndStake(
  "USDC", amountIn, minLpOut, poolConfig, Privilege.None,
);

// Add compounding liquidity (FLP) — use getAddCompoundingLiquidityAmountAndFeeView (>= 2.31.6)
const { instructions } = await client.addCompoundingLiquidity(
  "USDC", amountIn, minCompoundingOut, poolConfig, Privilege.None,
);

// Remove liquidity — use getRemoveLiquidityAmountAndFeeView / getRemoveCompoundingLiquidityAmountAndFeeView
const { instructions } = await client.removeLiquidity(
  "USDC", lpAmountIn, minAmountOut, poolConfig, Privilege.None,
);

// On-chain LP prices
const stakedLpPrice = await client.getStakedLpTokenPrice(poolConfig.poolAddress, poolConfig);
const compoundingLpPrice = await client.getCompoundingLPTokenPrice(poolConfig.poolAddress, poolConfig);
```

**Tip:** LP fees depend on pool token ratios. Depositing an underweight token gets a fee discount.

### setLpTokenPrice (keeper-only, ≥ 3.1.10)

Normal users do not call this — protocol keepers invoke it to update LP token price data. Included for composability-layer integrators:

```typescript
// flash-sdk >= 3.1.10
const { instructions, additionalSigners } = await client.setLpTokenPrice(poolConfig);
```

## Earn-Page REST (LP prices, all pools)

Quick alternative to on-chain LP price reads — returns JSON with a `pools` array for every FLP pool:

```
GET https://api.prod.flash.trade/earn-page/data
```

No authentication required. Schema stability is open question **Q9** — verify against live `https://api.prod.flash.trade/earn-page/data` before hard-coding field shapes.

## Staking

```typescript
// FLP staking
await client.depositStake("USDC", depositAmount, poolConfig);
await client.unstakeInstant("USDC", unstakeAmount, poolConfig);
await client.unstakeRequest("USDC", unstakeAmount, poolConfig);
await client.withdrawStake("USDC", poolConfig);
await client.collectStakeFees("USDC", poolConfig);

// $FAF token staking (fee discounts + referral rebates; mint FAFxVxnkzZHMCodkWyoccgUNgVScqMw2mhhQBYDFjFAF)
await client.depositTokenStake(depositAmount, poolConfig);
await client.collectTokenReward(poolConfig);
// FAF unstaking: 90-day linear unlock only — instant unstake (formerly 3% fee) has been removed.

// Referrals
await client.createReferral(poolConfig);
await client.collectRebate(poolConfig);
```

## Revenue (FAF fee share, ≥ 2.52.1)

A slice of protocol fees is distributed to wallets with FAF staked. Revenue is **FAF-scoped, not pool-scoped** — `tokenVault` and `revenueTokenAccount` are shared across mainnet pools, so any pool config works as anchor (`Crypto.1` is canonical in examples).

```typescript
import { BN_ZERO, nativeToUiDecimals, USD_DECIMALS } from "flash-sdk";

const REVENUE_ANCHOR = PoolConfig.fromIdsByName("Crypto.1", "mainnet-beta");
const REVENUE_TOKEN_SYMBOL = "USDC";

// Read-only: how much USDC the wallet can claim (native BN, 6 decimals)
await client.loadAddressLookupTable(REVENUE_ANCHOR);
const revenueAmount = await client.getUserClaimableRevenueAmount(
  REVENUE_ANCHOR,
  walletPubkey, // defaults to connected wallet
);
console.log(nativeToUiDecimals(revenueAmount, USD_DECIMALS), "USDC");

// Claim: sweeps eligible balance to wallet's USDC ATA
if (revenueAmount.lte(BN_ZERO)) return;

const { instructions, additionalSigners } = await client.collectRevenue(
  walletPubkey,
  REVENUE_TOKEN_SYMBOL,
  REVENUE_ANCHOR,
  true, // createUserATA — auto-create receiving USDC ATA if missing
);
```

Wallets without FAF stake (or zero eligible amount) see `revenueAmount == 0`.

## Compute Budget

Flash Trade transactions need higher compute budgets:

| Operation | Recommended CU |
|-----------|---------------|
| Open/Close Position | 600,000 |
| Increase/Decrease Size | 600,000 |
| Add/Remove Collateral | 400,000 |
| Trigger/Limit Orders | 400,000 |
| Swap-and-Open / Close-and-Swap | 800,000 |
| Add/Remove Liquidity | 400,000 |
| Claim Revenue | 200,000 |

```typescript
import { ComputeBudgetProgram } from "@solana/web3.js";
const cuIx = ComputeBudgetProgram.setComputeUnitLimit({ units: 600_000 });
```

## Production Hardening

1. **Always load ALTs** before any operation
2. **Set priority fees** via `client.setPrioritizationFee(fee)`
3. **Fetch Lazer prices** via `getPrices()` — stale oracle causes on-chain **6007** `StaleOraclePrice` ([ErrorReference.md](ErrorReference.md))
4. **Use slippage protection** — 1-3% from oracle for market orders
5. **Monitor pool utilization** — high utilization = higher borrow rates + potential 6032
6. **Handle keeper latency** — trigger/limit orders execute asynchronously
7. **Check permissions** — pools and markets can disable operations
8. **Use VersionedTransaction** — Flash Trade requires V0 transactions with ALTs
9. **Use `POOL_CONFIGS` + routing helpers** — never hardcode pool addresses or assume `Crypto.1`
10. **Degen Mode guard** — check `PricingParams` before attempting >100x leverage
11. **Resolve privileges** — call `resolvePrivilegeAccounts()` so FAF stake / referral discounts apply

## Resources

- [flash-sdk on NPM](https://www.npmjs.com/package/flash-sdk) — recommended `>= 3.1.10` (Q6: confirm latest stable)
- [Flash Trade SDK GitHub](https://github.com/flash-trade/flash-trade-sdk)
- [Flash Trade Docs](https://docs.flash.trade)
- [Flash Trade Audit Reports](https://github.com/flash-trade/Audits)
