# Flash Trade Protocol Concepts

Core domain knowledge for developers integrating with Flash Trade. For encyclopedic detail (FLP compositions, pricing-engine parameters, margin tiers, FAF/Epoch 4 mechanics), see [ProtocolReference.md](ProtocolReference.md).

## Pool-to-Peer Model

All trades execute against shared liquidity pools — no orderbook, no counterparty matching. Traders open leveraged positions against pool liquidity, and LPs earn fees from trading activity.

```
Pool (e.g., Crypto.1)
├── Custody: USDC    (collateral, stable)
├── Custody: SOL     (target, volatile)
├── Custody: BTC     (target, volatile)
├── Custody: ETH     (target, volatile)
├── Market: SOL-Long   (target=SOL, collateral=USDC)
├── Market: SOL-Short  (target=SOL, collateral=USDC)
├── Market: BTC-Long   ...
└── ...
```

**Benefits:** Near-zero slippage for typical trade sizes, instant settlement (single transaction), deep liquidity from aggregated LP deposits.

## Key Entities

### Pool
A liquidity container holding multiple token custodies and defining tradable markets. Each pool has its own FLP/sFLP token pair for liquidity providers.

**User-facing FLP names** map to internal pool keys used by the SDK and API:

| User-facing | Internal key | Notes |
|-------------|--------------|-------|
| FLP.1 / sFLP.1 | `Crypto.1` | SOL, BTC, ETH, JitoSOL, ZEC, BNB |
| FLP.2 / sFLP.2 | `Virtual.1` | Forex, commodities, metals (synthetic) |
| FLP.3 / sFLP.3 | `Governance.1` | JUP, JTO, HYPE, PYTH, etc. |
| FLP.4 / sFLP.4 | `Community.1` | BONK, PENGU, PUMP |
| FLP.5 / sFLP.5 | `Community.2` | WIF |
| FLP.6 / sFLP.6 | — | **Deprecated** (Samo pool) |
| FLP.7 / sFLP.7 | `Trump.1` | FARTCOIN |
| FLP.8 / sFLP.8 | `Ore.1` | ORE |
| FLP.x / sFLP.x | `Equity.1` | Tokenized equities |

**LP fee share to providers** varies by pool (**70–95%** of protocol trading fees; Samo deprecated pool at 95%). See [ProtocolReference.md § LP fee shares](ProtocolReference.md#lp-fee-shares-by-pool).

Mint addresses and target/min/max asset ratios: [ProtocolReference.md § FLP pools](ProtocolReference.md#flp-pools-compositions-and-mints).

### Custody
A token's configuration within a pool — fees, oracle setup, pricing limits, borrow rates. Each custody has independent parameters.

### Market
A tradable pair within a pool. Defined by: target custody + collateral custody + side (Long/Short). Markets have individual permissions (open, close, collateral withdrawal, size change).

### Position
A leveraged trade. Key fields: owner, market, entry price, size (in target token), collateral (in collateral token), PnL, liquidation price.

- **PDA derivation:** `["position", owner, pool, custody, side_byte]` where side_byte: Long=1, Short=2
- **One position per market per side per wallet.** If you open a second trade on the same market+side, it merges into the existing position (averages entry price). Affects grid/DCA strategies — multiple limit orders for the same market+side merge as they fill.

### Order Account
Stores trigger orders (TP/SL) and limit orders per market per owner. **v1 limit:** max **5 TP + 5 SL** per wallet per Trading Account.

## Collateral & Leverage

**Leverage** = position size USD / collateral USD.

**Collateral rules:**
- **Shorts:** collateral is always **USDC** (all asset classes).
- **Longs:** collateral is the target token (or USDC/XAUt swapped in). See [ProtocolReference.md § Collateral](ProtocolReference.md#collateral-rules).
- **BTC & SOL max position size:** **$2M** (Crypto pool).
- **Minimum >$10 after fees** for positions needing limit/TP/SL — use **$11–12+** input.
- SOL longs use **JitoSOL** as underlying collateral on-chain.
- `addCollateral` = **token decimals**; `removeCollateral` = **USD** (6 decimals).

**Max maintenance leverage tiers** (liquidation threshold by asset class):

| Tier | Asset class | Max maintenance leverage |
|------|-------------|--------------------------|
| 500x | Crypto (Pool 1) | BTC, ETH, SOL, etc. |
| 400x | Synthetic (Pool 2) | FX, metals, commodities |
| 100x | Solana beta (Pool 3) | JUP, JTO, PYTH, etc. |
| 50x | Meme tokens (Pools 4–5) | BONK, WIF, PENGU, etc. |

Initial vs maintenance margins and pool-specific caps: [ProtocolReference.md § Margin](ProtocolReference.md#margin-and-liquidation).

## Market Hours

| Asset class | Hours (ET) |
|-------------|------------|
| **Crypto** | 24/7 |
| **US Equities** | Weekdays 9:30 AM – 4:00 PM; closed weekends/US holidays |
| **FX** | Sun 5 PM – Fri 5 PM; daily 60-min break at 5 PM |
| **Metals** | Sun 5 PM – Fri 5 PM; daily 60-min break; [CME holidays](https://www.cmegroup.com/tools-information/holiday-calendar.html) |
| **Commodities** | Sun 6 PM – Fri 5 PM; daily 60-min break; CME holidays |

Pool 2 (synthetic) blocks open/close and FLP.2 mint/burn when underlying markets are closed. Full table: [ProtocolReference.md § Market hours](ProtocolReference.md#market-hours).

## Pricing Engine (Summary)

Oracle-driven pricing with risk overlays. Full mechanics: [ProtocolReference.md § Pricing engine](ProtocolReference.md#pricing-engine).

| Mechanism | Purpose |
|-----------|---------|
| **High Volatility Flag** | EMA vs spot divergence exceeds class threshold → conservative collateral pricing; optional **volatility fee** on opens/size increases |
| **Close Only mode** | Larger divergence → opens blocked; closes/liquidations only |
| **Virtual PnL delay** | **30s** for FLP.1 & FLP.2 pools; **45s** for all others — positive PnL not realized on fast closes; negative PnL still realized |
| **Price-impact fee** | Recorded at open from oracle deviation; **charged on close** (reduces effective PnL) |
| **Max-profit cap** | `max_profit = size_usd × max_payoff_bps / 10000` — binds mainly on virtual/synthetic markets |
| **Size-based spread** | Wider entry/exit quotes as size scales toward ~$1M |

Live thresholds and fees are parameter-driven — the trade UI is authoritative for current values.

## Fee Structure

Fees are configured per custody and pool:

| Fee Type | Typical Range | Notes |
|----------|--------------|-------|
| Open/close | **5–20 bps** (0.05%–0.20%) | Varies by market/asset class |
| Hourly borrow | Variable | Utilization-based (Aave-style curve); 90% utilization cap |
| Swap | 10–30 bps | Ratio-dependent; **zero in Degen Mode** |
| LP deposit/withdraw | 0–30 bps | Underweight deposits = lower fee; USDC mint = 0 bps, burn = 15 bps |

Per-market fee tables: [ProtocolReference.md § Trading fees](ProtocolReference.md#trading-fees-by-pool).

**Fee discounts (VIP / $FAF stake):** up to **≤12%** off trading fees. Limited to **50 trading interactions per 24-hour rolling window** (opens/closes, TP/SL, limits) — exceeding forfeits discounts until the window resets.

**Referral rebates (protocol summary):** partner tiers **2.5% / 3% / 4% / 5.5% / 7.5% / 10%**; settlement to rebate vault **every 12h**; standard accounts capped at **1,000 USD / 24h**. Builder-code integration detail → [PartnerReferral.md](PartnerReferral.md).

## Degen Mode

Ultra-high leverage on **SOL, BTC, ETH** only:

| Property | Value |
|----------|-------|
| Leverage floor (UI slider) | **125x** minimum |
| Max leverage | **500x** (liquidation threshold) |
| Swap fees | **Zero** |
| VP/fee discounts | **Disabled** |
| Order types | **Market only** — no limit, TP, or SL |
| Exposure caps | Per-asset (e.g. SOL 450k, BTC 833k, ETH 375k USD) |

Cannot enter Degen via "remove collateral" from normal mode; can exit Degen to normal freely. Positions must close before mode switching.

## Virtual Tokens

Synthetic exposure without holding the underlying (forex, commodities, equities). Pool holds USDC (+ XAUt for Pool 2):

1. Trader deposits collateral (USDC for shorts; USDC or pool asset for longs)
2. Position tracks size/collateral in USD terms via Pyth oracle
3. PnL settled in USDC

**Tokenized equities (Equity.1 / FLP.x):** TSLAx, SPYx, CRCLx, MSTRx, NVDAx, AMZNx, AAPLx, AMDx. Trading uses **`x` suffix**; some docs use **`r` suffix** for intro tokens. DOCS fee table lists **`APPLx`** — typo for **`AAPLx`**.

**Identified by:** `Custody.is_virtual = true`

## Order Types

| Type | Execution | Collateral Requirement | Notes |
|------|-----------|----------------------|-------|
| Market | Immediate at oracle + slippage | Any amount | Default |
| Limit | Keeper at target price | >$10 after fees | Max 5 per market |
| Take-Profit | Keeper at trigger | >$10 after fees | Max 5 TP per wallet/Trading Account (v1) |
| Stop-Loss | Keeper at trigger | >$10 after fees | Max 5 SL per wallet/Trading Account (v1) |

**Not available in Degen Mode.** Keepers execute TP/SL/limit — latency possible in volatility.

## FAF Tokenomics (Summary)

**Mint:** `FAFxVxnkzZHMCodkWyoccgUNgVScqMw2mhhQBYDFjFAF`

| Benefit | Detail |
|---------|--------|
| **Revenue share** | **50%** of protocol fees → FAF stakers, paid in **USDC every 6 hours** |
| **Fee discounts** | Up to **12%** (VIP level); 50-interaction/24h cap |
| **Referral rebates** | Higher tiers at higher stake levels |
| **Governance** | FAFtarchy (futarchy) |

**Voltage Points (Epoch 4+):** hybrid rewards — staked FAF holders split **50% stake-based + 50% VP-based**; non-stakers earn VP-only (must register; effective VP × 0.5 penalty). Detail: [ProtocolReference.md § FAF & VP](ProtocolReference.md#faf-tokenomics-and-voltage-points).

SDK revenue claim: `getUserClaimableRevenueAmount` / `collectRevenue` — see [SdkReference.md](SdkReference.md).

## Composability

The Composability Program (`FSWAPViR8ny5K96hezav8jynVubP2dJ2L7SbKzds2hwm`) enables atomic multi-step flows:
- **Swap-and-Open:** `swapAndOpen`
- **Close-and-Swap:** `closeAndSwap`
- **Swap-and-Add-Collateral** / **Remove-Collateral-and-Swap**

## Oracle Pricing

**Pyth Network** oracles (Lazer for execution, Hermes fallback when closed):

- **Pyth Lazer:** ~200ms updates — trade execution
- **Internal backup oracle:** when confidence intervals are wide
- **Devnet:** stale/zero prices — mainnet only for production pricing

Oracle config per custody: `maxPriceAgeSec`, `maxConfBps`, `maxDivergenceBps`. Stale price → v1 error **6007** `StaleOraclePrice`.

## Privilege Levels

| Level | How to Get | Benefit |
|-------|-----------|---------|
| `None` | Default | Standard fees |
| `Stake` | Stake $FAF (level ≥ 1) | Trading fee discount |
| `Referral` | Referred by another user | Fee rebates on referred trades |

`Privilege.NFT` deprecated. SDK: `resolvePrivilegeAccounts()` — [SdkReference.md](SdkReference.md).

## Precision Constants

| Constant | Value | Purpose |
|----------|-------|---------|
| `BPS_DECIMALS` | 4 (10,000) | Basis points denominator |
| `PRICE_DECIMALS` | 6 | Oracle price precision |
| `USD_DECIMALS` | 6 | USD value precision ($1 = 1,000,000) |
| `LP_DECIMALS` | 6 | FLP token precision |
| `RATE_DECIMALS` | 9 | Borrow rate precision |

## Program IDs

| Program | Mainnet | Devnet |
|---------|---------|--------|
| Perpetuals | `FLASH6Lo6h3iasJKWDs2F8TkW2UKf3s15C8PMGuVfgBn` | `FTPP4jEWW1n8s2FEccwVfS9KCPjpndaswg7Nkkuz4ER4` |
| Composability | `FSWAPViR8ny5K96hezav8jynVubP2dJ2L7SbKzds2hwm` | `SWAP4AE4N1if9qKD7dgfQgmRBRv1CtWG8xDs4HP14ST` |
| Pyth Lazer | `pytd2yyk641x7ak7mkaasSJVXh6YYZnC7wTmtgAyxPt` | — |

## Global & Pool Permissions

Both the `Perpetuals` global account and each `Pool` have 13 boolean permission flags:

```
allowSwap, allowAddLiquidity, allowRemoveLiquidity, allowOpenPosition,
allowClosePosition, allowCollateralWithdrawal, allowSizeChange,
allowLiquidation, allowLpStaking, allowFeeDistribution,
allowUngatedTrading, allowFeeDiscounts, allowReferralRebates
```

When `allowUngatedTrading` is false, traders need an NFT or referral account (`InvalidAccess`, 6046).

Markets also have `MarketPermissions`: `allowOpenPosition`, `allowClosePosition`, `allowCollateralWithdrawal`, `allowSizeChange`.
