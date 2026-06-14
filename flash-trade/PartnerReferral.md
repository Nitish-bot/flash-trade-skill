# Partner Referral Program

A referral rebate system that rewards partners, trading interfaces, and integrators who drive trading volume to Flash Trade through **builder codes**.

Protocol-level summary also appears in [ProtocolReference.md](ProtocolReference.md#referral-economics-protocol-level).

---

## Overview

When users trade through a partner's front-end, trading interface, or integration, the partner earns a **percentage rebate on trading fees**. Builder codes are assigned to partner accounts and tracked on-chain via the **`token_stake`** account. Each trade routed through a partner's builder code calculates and attributes the rebate at execution time.

The system covers all order types (market, limit, trigger). Anti-spoofing protections ensure rebates go only to the legitimate referring partner.

---

## Rebate Tiers

Partners earn rebates based on FAF staking in their `token_stake` account. Builder code accounts receive a higher rate than standard tiers.

| Tier | Staking requirement | Rebate rate |
|------|---------------------|-------------|
| 1 | 20,000 FAF | **2.5%** |
| 2 | 40,000 FAF | **3%** |
| 3 | 100,000 FAF | **4%** |
| 4 | 200,000 FAF | **5.5%** |
| 5 | 1,000,000 FAF | **7.5%** |
| 6 (Builder code) | Assigned by Flash team | **10%** |

> If a **referred user** stakes above **40,000 FAF**, referral rewards for that user are **disabled**.

---

## 24-Hour Rebate Caps

Rebates are subject to a rolling **24-hour cap**:

| Account type | 24-hour rebate cap |
|--------------|-------------------|
| Standard referral accounts | **1,000 USD** |
| Builder code accounts | Custom (set per partner) |

Once the cap is reached within a 24-hour window, trades still execute normally but **no further rebate credits** accrue until the window resets.

---

## Rebate Distribution

1. Rebates accrue per qualifying trade as **`claimable_rebate_usd`** on the partner's `token_stake` account.
2. **Every 12 hours**, accrued rebates are **settled** from the pool into the separate **`rebate_vault`** ([OnChainAddresses.md](OnChainAddresses.md)).
3. Partners **collect** rebates from the vault at any time after settlement.

Rebates are denominated in **USD**.

---

## Getting Started

1. **Contact the Flash team** to request a builder code.
2. **Receive your builder code** — assigned and tier configured manually.
3. **Integrate the builder code** by passing it when constructing trade instructions.
4. **Earn rebates** on qualifying trades routed through your code.

---

## Integration

Pass the builder code as a parameter when constructing trade instructions. The protocol validates the code on-chain and handles rebate attribution automatically.

For SDK usage, see the Flash Rust SDK and `perpetuals_client.rs` reference in the upstream docs.

---

## FAQ

**Who is eligible?** Any partner app, trading interface, or integrator building on Flash. Builder codes require contacting the Flash team.

**How is my tier determined?** Standard tiers follow FAF staked in `token_stake`. Builder codes get a custom tier from the team.

**Can I upgrade?** Stake more FAF to move through standard tiers. For a builder code with a custom rate, contact the Flash team.

**When do I receive rebates?** Per-trade accrual; settlement to `rebate_vault` **every 12 hours**; collect from the vault anytime after settlement.
