# Flash Trade Protocol Reference

Deep protocol encyclopedia for integrators. For a concise overview, see [ProtocolConcepts.md](ProtocolConcepts.md).

Sources: DOCS.md protocol architecture (4480–6037), Degen Mode (1316–1471), FAF tokenomics (1833–2706).

---

## FLP Pools — Compositions and Mints

### User-facing ↔ internal key map

| FLP / sFLP | Internal (`PoolConfig`) | Pool type |
|------------|-------------------------|-----------|
| FLP.1 | `Crypto.1` | Crypto asset-backed |
| FLP.2 | `Virtual.1` | Synthetic (FX, metals, commodities) |
| FLP.3 | `Governance.1` | Solana DeFi / governance tokens |
| FLP.4 | `Community.1` | Meme (multi-asset) |
| FLP.5 | `Community.2` | WIF-only |
| FLP.6 | — | **Deprecated** (Samo) |
| FLP.7 | `Trump.1` | FARTCOIN |
| FLP.8 | `Ore.1` | ORE |
| FLP.x | `Equity.1` | Tokenized equities |

Also: `Remora.1` (internal) — LP-only RWA pool (USDC).

### Token mints (mainnet)

| Token | Mint address |
|-------|--------------|
| FLP.1 | `NUZ3FDWTtN5SP72BsefbsqpnbAY5oe21LE8bCSkqsEK` |
| FLP.2 | `AbVzeRUss8QJYzv2WDizDJ2RtsD1jkVyRjNdAzX94JhG` |
| FLP.3 | `4PZTRNrHnxWBqLRvX5nuE6m1cNR8RqB4kWvVYjDkMd2H` |
| FLP.4 | `EngqvevoQ8yaNdtxY7sSh5J7NF74k3cDKi9v9pHi5H3B` |
| FLP.5 | `Ab6K8anKSwAz8VXJPVvAVjPQMJNoVhwzfF7FtAB5PNW9` |
| sFLP.1 | `9Fzv4s5t2bNwwJoeeywMwypop3JegsuDb1eDbMnPr4TX` |
| sFLP.2 | `CrdMPbjooMmz6RoVgUnczWoeZka2QF14pikcCTpzRMxz` |
| sFLP.3 | `6afu2XRPMg8JAhzBsJ9DXsQRCFhkzbC4UaFMZepm6AHb` |
| sFLP.4 | `GnxdTsSQNQ3FF72nTyWo4SUt59Tt1MqDkRRfoPtKjMvJ` |
| sFLP.5 | `EsdayVbDQYQdy54TQh5iASMTkCzmhxsx6MpCvyrtYaUZ` |

FLP.6–8 and FLP.x mints: verify on [docs contract-address page](https://docs.flash.trade) before mainnet use — DOCS lists FLP.7/8/x names without full mint table entries in the excerpted section.

**FLP vs sFLP:** FLP auto-compounds fees into token price hourly; sFLP pays USDC rewards hourly (manual claim). Both earn up to **90%** of pool fee share (actual share per pool below).

### Target / min / max asset ratios

**FLP.1 (Crypto)** — JitoSOL 23.50% (14–45%), BTC 22.50% (15–40%), USDC 45% (15–55%), SOL 3% (0.10–45%), ETH 3% (1–12%), ZEC 3% (1–12%).

**FLP.2 (Synthetic / Virtual)** — USDC 75% (0.10–100%), XAUt 25% (0.01–100%).

**FLP.3 (Governance)** — USDC 30% (10–80%), HYPE 15% (10–30%), JUP 25% (15–40%), JTO 25% (15–40%), RAY 5% (3–20%).

**FLP.4 (Community)** — PUMP 30%, BONK 20%, PENGU 20%, USDC 30% (each min 0.01%, max 100%).

**FLP.5 (WIF)** — WIF 70%, USDC 30%.

**FLP.6 (Samo)** — **Deprecated.** SAMO 70%, USDC 30%.

**FLP.7 (FARTCOIN)** — FARTCOIN 70%, USDC 30%.

**FLP.8 (ORE)** — ORE 70%, USDC 30%.

**FLP.x (Equities)** — SPYx 50% (10–95%), USDC 50% (10–95%).

Dynamic mint/burn fees incentivize deposits that move ratios toward targets. USDC LP mint fee = **0 bps**; USDC burn = **15 bps** fixed.

---

## LP Fee Shares by Pool

Percentage of protocol trading fees routed to LPs (remainder to protocol):

| Pool (DOCS name) | FLP | LP fee share |
|------------------|-----|--------------|
| Crypto | FLP.1 | **70%** |
| Stable / Synthetic | FLP.2 | **70%** |
| Solana DeFi | FLP.3 | **70%** |
| Meme (multi) | FLP.4 | **80%** |
| WIF | FLP.5 | **80%** |
| Samo | FLP.6 | **95%** (deprecated) |
| Fart | FLP.7 | **80%** |
| Ore | FLP.8 | **90%** |
| Equities | FLP.x | **80%** |

Range across active pools: **70–95%**. Fees distribute to LPs hourly (sFLP as USDC claim; FLP compounded into token price).

Earn-page APR display: 7-day rolling average default; hover shows prior-day annualized return. REST: `GET https://api.prod.flash.trade/earn-page/data`.

---

## Market Hours

| Asset class | Trading hours (ET) | Exceptions |
|-------------|-------------------|------------|
| **Crypto** | 24/7 | None |
| **US Equities** | Weekdays 9:30 AM – 4:00 PM | Weekends, US holidays, extraordinary events |
| **FX** | Sun 5 PM – Fri 5 PM | Daily 60-min break at 5 PM; trades through most US holidays |
| **Metals** | Sun 5 PM – Fri 5 PM | Daily 60-min break; [CME holiday calendar](https://www.cmegroup.com/tools-information/holiday-calendar.html) |
| **Commodities** | Sun 6 PM – Fri 5 PM | Daily 60-min break; CME holidays |

**Pool 2 impact:** When synthetic underlying markets are closed, users **cannot open/close positions** or **mint/burn FLP.2/sFLP.2**. Crypto (Pool 1) trades 24/7.

Equity tokens carry additional xStocks regulatory restrictions (not marketed to US persons).

---

## Collateral Rules

### Short positions
**All shorts across every asset class use USDC collateral.**

### Long positions (selected)

| Pool | Long collateral options | Size cap |
|------|-------------------------|----------|
| FLP.1 Crypto | USDC or pool tokens (SOL, BTC, ETH, JitoSOL, ZEC) | **BTC & SOL max $2M** position size |
| FLP.2 Synthetic | USDC or XAUt | Virtual PnL / max-payoff rules apply |
| FLP.3 Solana DeFi | USDC or pool tokens (JUP, JTO, RAY, KMNO, PYTH, …) | — |
| FLP.4 Meme | USDC or pool tokens (PUMP, PENGU, BONK) | — |
| FLP.5 WIF | USDC or WIF | — |
| FLP.7 FARTCOIN | USDC or FARTCOIN | — |
| FLP.8 ORE | USDC or ORE | — |
| FLP.x Equities | USDC or equity tokens (TSLAx, SPYx, …) | — |

Non-native collateral is swapped on-chain (swap fee applies). SOL positions settle against **JitoSOL** custody internally.

---

## Margin and Liquidation

### Max maintenance leverage by asset class

Used in liquidation-price calculation:

| Tier | Pool / class | Max maintenance leverage |
|------|--------------|--------------------------|
| **500x** | Crypto (Pool 1) | BTC, ETH, SOL, ZEC, BNB |
| **400x** | Synthetic (Pool 2) | FX, metals, oil/gas |
| **100x** | Solana beta (Pool 3) | JUP, JTO, PYTH, HYPE, … |
| **50x** | Meme (Pools 4–5) | BONK, WIF, PENGU, PUMP, … |

### Initial vs maintenance margin (selected)

| Pool | Min init. margin | Min maint. margin | Typical max init. leverage |
|------|------------------|-------------------|----------------------------|
| Crypto | 1% of size | 0.2% of size | 100x (500x Degen) |
| Synthetic | 1% of size | 0.5% of size | 100x (200x at liquidation) |
| Solana beta | 2% of size | 1.0% of size | 50x / 100x |

**Liquidation:** when collateral crosses maintenance threshold. Remaining maintenance margin is not returned. Flash runs keeper liquidations; pool serves as counterparty (no external insurance fund required for settlement).

**Unsettled obligations:** close fee + accrued borrow fee reduce effective collateral continuously.

---

## Pricing Engine

Primary reference: Pyth reported price vs EMA.

### 1. Volatility flag & close-only mode

**High Volatility Flag** — EMA vs spot exceeds class threshold:

| Asset class | HV flag threshold (approx.) |
|-------------|----------------------------|
| Crypto majors | ~2% |
| Metals | 0.66% |
| Forex | 0.33% |
| Crude oil | 2.2% |
| Natural gas | 0.6% |
| Solana DeFi & meme | ~5% |
| Tokenized equities | 11.7% |

**Close Only mode** — larger thresholds (e.g. crypto ~5%, metals ~1.1%, forex ~0.55%): only closes, liquidations, and liquidity removal allowed.

During HV flag:
- Collateral valued using **lower bound of Pyth confidence interval**
- Opens/closes use conservative pricing (maximize liabilities, minimize assets for traders)
- **Volatility-based fee** on opens and size increases (DOCS also notes **~10 bps flat** in margin-engine docs; live bps vary by asset — check trade UI)

Wide confidence alone (>1% of price) with HV flag off → may trigger backup oracle; wide CI **with** HV flag → close-only.

### 2. Virtual PnL delay

Anti-MEV / oracle-latency protection on **fast closes**:

| Pools | Delay window |
|-------|--------------|
| **FLP.1 & FLP.2** (Crypto + Synthetic) | **30 seconds** |
| **All other pools** | **45 seconds** |

If closed before the window expires: **positive PnL is not realized**; **negative PnL is still realized**.

### 3. Price-impact fee

- Recorded at **position open** from deviation between execution price and Pyth oracle at entry
- **Charged on close** regardless of profit/loss (deducted from margin)
- Does **not** affect liquidation-price maintenance margin calculation
- Scales down on partial close (50% close → 50% of recorded impact remaining)

### 4. Max-profit cap

```
max_profit = size_usd × max_payoff_bps / 10000
```

Long max-profit price: `entry + max_profit/size`; short: `entry - max_profit/size`.

Most binding on **virtual/synthetic** markets (USDC-backed). Synthetic pool docs note **10× collateral** max payoff example for some assets. Live `max_payoff_bps` per market → trade UI.

### 5. Size-based spread

Spread widens continuously as trade size approaches ~**$1,000,000**. Reflected in quoted entry/exit before submit. Thinner markets = wider range.

---

## Degen Mode

Assets: **SOL, BTC, ETH** only.

| Parameter | Value |
|-----------|-------|
| Minimum leverage (slider floor) | **125x** |
| Maximum leverage / liq threshold | **500x** |
| Swap fees | **0%** (zero) |
| VP / VIP fee discounts | **Disabled** |
| Limit / TP / SL | **Not supported** |
| Order type | Market only |

Per-asset caps (DOCS examples): SOL max position 100k / exposure 450k; BTC 250k / 833k; ETH 100k / 375k (USD).

**Transitions:** cannot enter Degen by removing collateral from normal mode; can exit Degen → normal freely; must close positions before switching modes.

---

## Trading Fees by Pool

Open/close fees vary by market (representative samples from DOCS):

**Pool 1 Crypto:** SOL/BTC/ETH ~0.051% (0.045% with max VIP); ZEC 0.2%; BNB 0.1%.

**Pool 2 Synthetic:** FX ~0.030%; metals ~0.10%; commodities ~0.150%.

**Pool 3 Solana DeFi:** HYPE 0.150%; JUP/JTO/PYTH ~0.11%; KMNO 0.2%.

**Pools 4+ Meme:** PUMP/PENGU/BONK/WIF/FARTCOIN ~0.12%; SAMO 0.17% (deprecated).

**Pool X Equities:** TSLAx/SPYx/NVDAx/AMDx/AMZNx/AAPLx ~0.10% (DOCS typo **APPLx**).

Margin fees: utilization-based; step rate increases above ~72% utilization; **90% pool utilization cap**.

Swap fees: formula `SwapFee_paying + BaseFee_paying` (Pool 1) or includes receiving leg (Pool 3+); parameters in DOCS fee section.

---

## Fee Discounts and VIP

From $FAF staking / VIP levels:

- **Maximum trading fee discount: ≤12%**
- **Interaction cap:** **50 trading interactions per 24-hour rolling window** (opens, closes, TP/SL, limits). Exceeding forfeits all discounts until window resets.

Degen Mode: discounts **disabled**.

---

## Referral Economics (Protocol Level)

Full builder-code integration → [PartnerReferral.md](PartnerReferral.md).

| Tier | FAF staked | Rebate rate |
|------|------------|-------------|
| 1 | 20,000 | **2.5%** |
| 2 | 40,000 | **3%** |
| 3 | 100,000 | **4%** |
| 4 | 200,000 | **5.5%** |
| 5 | 1,000,000 | **7.5%** |
| 6 (Builder code) | Team-assigned | **10%** |

- Rebates accrue as `claimable_rebate_usd` on `token_stake`; settled to `rebate_vault` **every 12 hours**
- **24h caps:** standard referral accounts **1,000 USD**; builder codes custom per partner
- If referred user stakes **>40,000 FAF**, referral rewards for that user are **disabled**

---

## FAF Tokenomics and Voltage Points

**Token:** $FAF — mint `FAFxVxnkzZHMCodkWyoccgUNgVScqMw2mhhQBYDFjFAF`, supply 1B.

### Revenue sharing

- **50%** of all protocol fees → FAF stakers (pro-rata by stake)
- **50%** retained by protocol
- Paid in **USDC every 6 hours**; claim anytime via staking UI / SDK `collectRevenue`

### Staking benefits (summary)

| Benefit | Detail |
|---------|--------|
| Revenue share | 50% of fees, USDC / 6h |
| First-year rewards | 96M FAF (9.6% supply) staking emissions |
| Fee discounts | Up to 12% |
| Referral rebates | Tiered by stake level |
| Governance | FAFtarchy futarchy proposals |

Unstaking: **90-day linear unlock** (instant unstake removed).

### Voltage Points — Epoch 4+ (current)

Hybrid reward system (replaces legacy yield booster → converted to revenue share via governance):

**VP earning rates:**

| Activity | Staked FAF | Non-staked (registered) |
|----------|------------|-------------------------|
| Trading volume | 1 VP / $10 | 0.5 VP / $10 |
| LP fees earned | 100 VP / $1 | 100 VP / $1 |
| Referral rebates | 400 VP / $1 | 400 VP / $1 |

**Staked holders:** `Final = (Stake-Based × 50%) + (VP-Based × 50%)`

**Non-stakers:** VP-based only; `Effective VP = Earned VP × 0.5` (50% penalty); **must register** for VP program.

Minimum: VP > 0 required for epoch rewards.

Degen Mode: VP multiplier boost mentioned in DOCS marketing copy; **fee discounts disabled** in Degen.

---

## Related Docs

- [ProtocolConcepts.md](ProtocolConcepts.md) — concise overview
- [SdkReference.md](SdkReference.md) — flash-sdk revenue & pool routing
- [PartnerReferral.md](PartnerReferral.md) — builder codes & integration
- [ErrorReference.md](ErrorReference.md) — on-chain error codes
