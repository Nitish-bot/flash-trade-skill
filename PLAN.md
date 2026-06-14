# Flash Trade Cursor Skill — Remediation Plan

**Purpose:** Bring the `flash-trade` Cursor skill (`/Users/gaylord/progmag/flash-trade-skill/flash-trade/`, mirrored at `~/.cursor/skills/flash-trade/`) up to date with the latest Flash Trade documentation, covering **both v1 (fully supported, mature REST/SDK/MCP)** and **v2 (MagicBlock Ephemeral Rollup, basket model, dual-RPC, unpublished `flash-v2` TS SDK)** as **co-equal, current generations**. This document is **plan-only** — no skill files are modified here. An executor (human or agent) should implement phases in order, check off tasks, and verify against live Swagger/API where noted.

**How to use this plan:**
1. Read §3 Goals & non-goals and §4 Key decisions before touching files.
2. Execute phases 1→10 in order (cheap v1 fixes first, then v2 depth, then validation).
3. For each task, apply the cited DOCS.md line range or `examples-v2` file; do not invent values.
4. After each phase, run the §12 acceptance checks for that phase.
5. Resolve §11 open questions against live API before marking Phase 10 complete.

---

## 2. Current State

### Skill file inventory

| File | Lines | Coverage today | Versions cited |
|------|-------|----------------|----------------|
| `SKILL.md` | 150 | Entry point: surfaces, quick start, intent router, critical rules, workflow routing | API `https://flashapi.trade`; v1-only framing |
| `ApiReference.md` | 1656 | v1 REST endpoints, DTOs, enums | v1 only |
| `SdkReference.md` | 323 | flash-sdk setup, client methods, ViewHelper, LP/staking | flash-sdk unpinned |
| `McpIntegration.md` | 163 | flash-trade-mcp v0.4.1, 30 tools, resources | Implies docs MCP (wrong) |
| `WebSocketStreaming.md` | 597 | v1 WS `/owner/{owner}/ws` (positions/orders) | v1 only |
| `TransactionFlow.md` | 771 | build → sign → submit lifecycle | ~60s blockhash (general Solana default) |
| `ProtocolConcepts.md` | 176 | pools, markets, fees, degen, program IDs | Stale symbols/fees/FAF |
| `ErrorReference.md` | 233 | 69 on-chain errors (6000–6068) + HTTP | v1 only |
| `Workflows/SetupIntegration.md` | 112 | v1 setup | — |
| `Workflows/QueryData.md` | 140 | v1 query patterns | — |
| `Workflows/BuildTransaction.md` | 189 | v1 tx build | — |
| `Workflows/ManagePositions.md` | 200 | v1 positions, triggers (wrong TP/SL limit) | — |
| `examples/api-quickstart/README.md` | 125 | v1 REST quickstart | — |
| `examples/websocket-bot/README.md` | 130 | v1 WS bot | — |
| `templates/api-trading-bot.py` | 190 | v1 Python template | — |

**Repo root:** `/Users/gaylord/progmag/flash-trade-skill/flash-trade/`  
**Authoritative docs:** `DOCS.md` (line refs below)  
**v2 reference implementation:** `/Users/gaylord/progmag/examples-v2` — SDK at [packages/flash-v2](https://github.com/flash-trade/examples-v2/tree/main/packages/flash-v2)

**On-chain (v1 mainnet):** Program `FLASH6Lo6h3iasJKWDs2F8TkW2UKf3s15C8PMGuVfgBn`  
**MCP:** `flash-trade-mcp` v0.4.1 (v1 transaction executor)

### Coverage gaps (summary)

| Area | v1 skill | v2 docs/examples | Gap |
|------|----------|------------------|-----|
| REST API | Full v1 | Full v2 basket lifecycle + dual-RPC | **Missing entire v2 REST** |
| SDK | flash-sdk (stale method names) | Unpublished `flash-v2` | **Missing v2 SDK path** |
| WebSocket | positions/orders | basket + metrics frames | **Missing v2 WS** |
| Errors | 69 codes | 112 codes (remapped) | **Missing v2 table** |
| MCP | Mischaracterized | v1 NL executor only; no v2 MCP | **Wrong role + no v2** |
| Protocol | Shallow | FLP pools, pricing engine, FAF, referrals | **Major depth missing** |
| CLI / addresses / llms.txt | None | Documented | **Missing** |

---

## 3. Goals & Non-Goals

### Goals (encode user clarifications)

1. **v1 and v2 are co-equal and both fully supported.** Never label v1 as deprecated, legacy, or sunset. The skill must teach **when to use which:**
   - **v1:** Mature REST + flash-sdk + MCP; classic `positionKey` model; supports **SWAP** collateral paths; single Solana RPC mental model.
   - **v2:** MagicBlock Ephemeral Rollup; basket PDA identity (`owner + marketSymbol + side`, no `positionKey`); dual-RPC (base vs ER); gasless/session-key UX; **no SWAP** on v2; limit-order edit/cancel via REST.

2. **MCP (`flash-trade-mcp`) stays v1.** Its job is to **execute transactions** the user describes in natural language (build → sign → send). It is **not** a documentation MCP. Plan must correct `McpIntegration.md` and state **no v2 MCP exists today**.

3. **Max scope:** Implement all phases — all new files, all in-place fixes, examples, validation.

4. **v2 SDK is unpublished but real.** Agents consume it by **cloning** [examples-v2](https://github.com/flash-trade/examples-v2) and depending on `packages/flash-v2` via Bun workspace or `file:` — not npm.

### Non-Goals

- Publishing `flash-v2` to npm (out of scope).
- Building a v2 MCP server (does not exist; note as open question).
- Changing on-chain programs or API behavior.
- Renaming API field `youRecieveUsdUi` (genuine misspelling; preserve in docs/types).

---

## 4. Key Decisions & Rationale

| Decision | Rationale |
|----------|-----------|
| **Dual-generation framing** | User clarified v1 ≠ legacy. Use parallel doc trees (`ApiReference.md` + `ApiReferenceV2.md`, etc.) and a v1/v2 router in `SKILL.md`. |
| **New files for v2 vs bloating v1 files** | Keeps v1 references stable for MCP/SDK users; avoids mixing basket lifecycle into `positionKey` docs. |
| **v2 SDK via clone + local dep** | No npm package; `flash-v2` ships raw `.ts` from `src/index.ts`. Bun (or TS-resolving bundler) required. Reconcile AGENTS.md contradiction: "no public V2 SDK" = **no npm**, not "no client". |
| **Phase order: v1 correctness → v2 REST → v2 SDK → gotchas → WS/errors → v1 SDK modernization → protocol → ancillary → examples → validation** | Cheap high-impact fixes first; v2 depth before optional protocol encyclopedia; validation last. |
| **`SKILL.md` intent router** | Add explicit routing table: SWAP needed? → v1. Session keys / MagicBlock / basket? → v2. MCP execution? → v1 only. |
| **Error split by program** | v1 table (6000–6068, program `FLASH6Lo6…`) unchanged; v2 new table (6000–6111, program `FTv2RxXarPfNta45HTTMVaGvjzsGg27FXJ3hEKWBhrzV`) with remapped numbers documented. |
| **Blockhash TTL split** | v1 ~60s (general Solana default, no DOCS.md citation); v2-built txs ~45s (DOCS.md:8012, 8795) — document both in `TransactionFlow.md`. |
| **GOTCHAS as first-class skill file** | 22 items in `GOTCHAS.md`/Appendix B → `Gotchas.md` agent guardrail checklist + cross-links to `guards.ts` in flash-v2 (count discrepancy: AGENTS.md says 18 — see §11 Q13). |

---

## 5. Audit — Discrepancies & Gaps

### 5.1 Critical discrepancies (wrong today)

| # | Issue | Skill says (wrong) | Correct | Skill file(s) | Source | Fix phase |
|---|-------|-------------------|---------|---------------|--------|-----------|
| D1 | Error codes | 69 codes 6000–6068 only | v2 has **112 codes 6000–6111** under `FTv2RxXarPfNta45HTTMVaGvjzsGg27FXJ3hEKWBhrzV`; remapped (e.g. StaleOraclePrice 6007→6005, MathOverflow 6003→6001, Pyth Lazer 6063→6098) | `ErrorReference.md` | DOCS.md ~8574–8848 | Phase 5 |
| D2 | Trigger limit | Max 5 TP or SL per market | **v1:** 5 TP + 5 SL per wallet/Trading Account (DOCS.md:5507, 5538). **v2:** max 5 per market per side (examples-v2 `client.ts` "max 5 per side"; errors 6052/6053 in v2 error table only, DOCS.md:8635) | `SKILL.md`, `ProtocolConcepts.md`, `Workflows/ManagePositions.md` | DOCS.md 5507, 5538 (v1); DOCS.md 8635 + examples-v2 `client.ts` (v2) | Phase 1, 2, 5 |
| D3 | Token naming | "FLASH token" | **$FAF** mint `FAFxVxnkzZHMCodkWyoccgUNgVScqMw2mhhQBYDFjFAF` | `SKILL.md`, `SdkReference.md`, `ProtocolConcepts.md` | DOCS.md 1833–1898 | Phase 1, 7 |
| D4 | Instant unstake | `unstakeTokenInstant` current | **3% instant FAF unstake REMOVED** → 90-day linear unlock | `SdkReference.md` | DOCS.md 1089 | Phase 1, 6 |
| D5 | Blockhash expiry | ~60s everywhere | v1 **~60s** (general Solana default); v2 txs **~45s** (DOCS.md:8012, 8795) | `TransactionFlow.md`, `SKILL.md` | DOCS.md 8012, 8795 (v2 only) | Phase 1, 5 |
| D6 | Limit edit/cancel | "not available via REST" | v2: `POST /v2/transaction-builder/edit-limit-order`, `cancel-limit-order` | `SKILL.md` | DOCS.md 7594–7632, 9043–9057 | Phase 1, 2 |
| D7 | SDK method names | `swapAndOpenPosition`, `closeAndSwapPosition` | **`swapAndOpen`**, **`closeAndSwap`** | `SdkReference.md` | DOCS.md 10550, 10610 | Phase 1, 6 |
| D8 | Equity symbols | TSLAr/SPYr/NVDAr | **TSLAx, SPYx, CRCLx, MSTRx, NVDAx, AMZNx, AAPLx** (collateral, DOCS.md:5245) + **AMDx** (fees list, DOCS.md:5422); note `r`(intro)/`x`(trading) suffix split; DOCS.md:5443 has **`APPLx` typo** (should be AAPLx) | `ProtocolConcepts.md` | DOCS.md 5245, 5422, 5443 | Phase 1 |
| D9 | maxDegenLeverage | Example "200.00" (skill artifact) | **500** max (per-custody dynamic); degen floor **125x**, max **500x** | `ApiReference.md` | DOCS.md 1337, 1316–1471 | Phase 1 |
| D10 | Open/close fees | "4–8 BPS" | **5–20 bps** by market | `ProtocolConcepts.md` | DOCS.md 5281–5444 | Phase 1, 7 |
| D11 | Rate limit | Not documented | **10 req/s**, HTTP 429 | `SKILL.md` | DOCS.md 6184 | Phase 1 |
| D12 | Pool naming | Internal only (Crypto.1, Virtual.1…) | Bridge **user-facing FLP.1–FLP.8/FLP.x** (DOCS.md:4656) + **internal keys** (`Crypto.1`, `Virtual.1`…, DOCS.md:10021 / 11579) with compositions + mints | `ProtocolConcepts.md`, `ApiReference.md` | DOCS.md 4656, 10021, 11579 | Phase 1, 7 |

### 5.2 Major gaps (missing entirely)

| # | Gap | Source | Fix phase |
|---|-----|--------|-----------|
| G1 | Entire v2 REST: basket PDA, lifecycle, dual-RPC, place-tp-sl atomic, cancel-trigger `orderId: 255`, v2 program IDs, `marketSession` on prices, no SWAP | DOCS.md 6979–8441, 8859–9115 | Phase 2 |
| G2 | v2 WebSocket basket + metrics (`Mb*Dto`) | DOCS.md 8291–8441 | Phase 5 |
| G3 | flash-sdk modernization: v15.16+, multi-pool `POOL_CONFIGS`, Lazer HTTP, privilege resolution, version gates, revenue/LP, earn-page REST | DOCS.md 9994–11430 | Phase 6 |
| G4 | Protocol depth: FLP pools/mints, LP fee shares, pricing engine, market hours, collateral caps, degen constraints, fee discounts, referral economics | DOCS.md 1316–1471, 4480–6037 | Phase 7 |
| G5 | Rust CLI `flash` binary | DOCS.md 9432–9991 | Phase 8 |
| G6 | Partner Referral Program | DOCS.md 11433–11504 | Phase 8 |
| G7 | On-Chain Address Directory (v1 at 11540–11719; **v2 program IDs at DOCS.md:7088–7089**) | DOCS.md 7088–7089, 11540–11719 | Phase 8 |
| G8 | Multi-editor MCP setup; llms.txt resources | DOCS.md 9118–9430, 11507–11521 | Phase 8 |
| G9 | FAF tokenomics, 50% revenue share, Epoch 4+ VP | DOCS.md 1833–2706 | Phase 7 |
| G10 | v2 examples pointing at examples-v2 repo | examples-v2 | Phase 9 |

---

## 6. Phased Plan

### Phase 1 — Critical v1 Correctness Fixes

**Priority:** P0 — low effort, high trust impact.  
**Source:** DOCS.md rows D2–D12 above.

#### `SKILL.md`
- [ ] Add REST rate limit: **10 requests/second**, HTTP **429** on exceed. (DOCS.md 6184)
- [ ] Fix trigger-order limit wording: **v1 only** — **5 TP + 5 SL per wallet per Trading Account** (not "5 TP or SL"). (DOCS.md 5507, 5538)
- [ ] Replace "FLASH token" with **$FAF** + mint `FAFxVxnkzZHMCodkWyoccgUNgVScqMw2mhhQBYDFjFAF`. (DOCS.md 1833–1898)
- [ ] Remove/improve claim that limit edit/cancel unavailable via REST — add note: **v1 REST may differ; v2 has edit/cancel limit-order endpoints**; link forward to `ApiReferenceV2.md`. (DOCS.md 7594–7632)
- [ ] Add v1 vs v2 **when-to-use** bullets (co-equal, not legacy). (User clarification §1)

#### `ProtocolConcepts.md`
- [ ] Fix equity symbols → TSLAx, SPYx, CRCLx, MSTRx, NVDAx, AMZNx, AAPLx (collateral, DOCS.md:5245) + AMDx (fees, DOCS.md:5422); note `r`(intro)/`x`(trading) suffix split; flag `APPLx` typo at DOCS.md:5443.
- [ ] Expand fee ranges: open/close **5–20 bps** by market (table by asset class). (DOCS.md 5281–5444)
- [ ] Fix trigger limits: **v1 only** — 5 TP + 5 SL per wallet/Trading Account. (DOCS.md 5507, 5538)
- [ ] Rename FLASH → $FAF throughout. (DOCS.md 1833–1898)
- [ ] Add FLP.1–FLP.8/FLP.x user-facing names (DOCS.md:4656) alongside internal pool keys (`Crypto.1`, `Virtual.1`…, DOCS.md:10021); note FLP.6 deprecated.

#### `Workflows/ManagePositions.md`
- [ ] Correct TP/SL cap documentation (**v1 only**: 5+5 per wallet/Trading Account). (DOCS.md 5507, 5538)
- [ ] Cross-link v1 error codes 6052/6053 (do not push per-market+side scoping or 6052/6053 into v1 if semantics differ).

#### `SdkReference.md`
- [ ] Rename methods: `swapAndOpenPosition` → `swapAndOpen`, `closeAndSwapPosition` → `closeAndSwap`. (DOCS.md 10550, 10610)
- [ ] Remove or strike through `unstakeTokenInstant` / 3% instant unstake; document **90-day linear unlock**. (DOCS.md 1089)
- [ ] Update FAF naming. (DOCS.md 1833–1898)

#### `ApiReference.md`
- [ ] Fix `maxDegenLeverage` example to reflect **500** dynamic per custody (not skill-artifact "200.00"). (DOCS.md 1337)

#### `TransactionFlow.md`
- [ ] Split blockhash guidance: **v1 ~60s** (general Solana default), **v2 ~45s** (DOCS.md:8012, 8795; forward ref to v2 section).

---

### Phase 2 — v2 REST API Coverage

**Priority:** P0 for v2 users.  
**New files:** `ApiReferenceV2.md`, `Workflows/V2SetupLifecycle.md`, `Workflows/V2Trading.md`

**Source:** DOCS.md 6979–8441, 8859–9115; examples-v2 `openapi.v2.json` (vendored full v2 API reference, AGENTS.md:30) for building/validating endpoint catalog

#### Create `ApiReferenceV2.md`
- [ ] Base URL: `https://flashapi.trade/v2` (verify live Swagger)
- [ ] Document **basket identity**: `owner + marketSymbol + side` (no `positionKey`)
- [ ] **Dual-RPC routing table** (values from examples-v2 `packages/flash-v2/src/network.ts`, `.env.example`, `AGENTS.md`; DOCS.md uses placeholder `V2_RPC_URL` at :8876):

| Operation class | Blockhash source | Submit RPC | Examples |
|-----------------|------------------|------------|----------|
| Setup / funds | Base chain | `BASE_RPC_URL` (`https://api.mainnet-beta.solana.com`) | init-basket, init-deposit-ledger, delegate-basket, deposit-direct |
| Trading | Ephemeral Rollup | `ER_RPC_URL` (`https://flash.magicblock.xyz`) | open/close/reverse, collateral, triggers, limits |
| Withdrawal | Base chain | `BASE_RPC_URL` | request-withdrawal, execute-withdrawal |

- [ ] **DOCS↔SDK RPC naming map:** DOCS.md env `SOLANA_RPC_URL` / `V2_RPC_URL` (:8876) ↔ examples-v2 `BASE_RPC_URL` / `ER_RPC_URL` (`network.ts`, `.env.example`)

- [ ] **Lifecycle endpoints** (strict order per examples-v2 `lifecycle.ts` — chain-enforced):
  1. `init-basket`
  2. `init-deposit-ledger`
  3. `delegate-basket` — body `{ payer, owner }` only; commitFrequency **10000ms** and validator **MAS1Dt9…** protocol-fixed
  4. `deposit-direct` — `tokenMint` pubkey (not symbol)
  5. Trade endpoints (symbols, not mints)
  6. `request-withdrawal` → `execute-withdrawal`

  **⚠️ Lifecycle order conflict:** `DOCS.md:7638` documents a **different** order: `init-deposit-ledger` → `init-basket` → `deposit-direct` → `delegate-basket`. The order above matches `examples-v2/.../lifecycle.ts`; true chain-enforcement must be verified (see §11 Q11).

- [ ] **v2 trigger limits:** max **5 per market per side** (examples-v2 `client.ts`); errors **6052/6053** in v2 error file only (DOCS.md:8635) — do not apply per-market+side scoping to v1 docs

- [ ] **Trading endpoints catalog:** open-position, close-position, reverse-position, add-collateral, remove-collateral, place-trigger-order, place-tp-sl (atomic), edit-trigger-order, cancel-trigger-order (`orderId: 255` = cancel all), edit-limit-order, cancel-limit-order
- [ ] **Read endpoints:** health, tokens, prices (note `marketSession`: `open`/`closed` plus `regular`/`preMarket`/`postMarket`/`overNight`/`closed`, DOCS.md:7300, 8478), price, poolData, owner, rawPools, rawBasket, etc.
- [ ] **Preview endpoints:** previewLimitOrderFees, previewExitFee, previewTpSl, previewMargin
- [ ] Document **no SWAP** on v2 (`swap*` fields always null)
- [ ] Preserve field name **`youRecieveUsdUi`** (misspelled)
- [ ] v2 program ID (mainnet): `FTv2RxXarPfNta45HTTMVaGvjzsGg27FXJ3hEKWBhrzV` (DOCS.md:7088); devnet: `FMTgsEDaPPfJi1PKD67McLTC5n833T4irbBP53LLxtvj` (DOCS.md:7089)
- [ ] Session keys program: `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5` (examples-v2 `examples/tap-trade/lib/session.ts`, `SESSION-KEYS.md`)

#### Create `Workflows/V2SetupLifecycle.md`
- [ ] Step-by-step from examples-v2 `lifecycle.ts` (10 steps, DRY-RUN default, `--submit` for mainnet)
- [ ] Detect setup state: `owner().basketPubkey == null`
- [ ] Consent boundary (gotcha #17): Enable = setup only; deposits/withdrawals explicit

#### Create `Workflows/V2Trading.md`
- [ ] open-position preview: omit `owner` OR `inputAmountUi: "0"` liquidity probe
- [ ] close ≥97% = full close (link `Gotchas.md` #4)
- [ ] reverse-position 2% haircut
- [ ] Trigger price rules (LONG: limit < mark, TP > mark, SL < mark)

#### Update `SKILL.md`
- [ ] Add v2 to surfaces list; link `ApiReferenceV2.md`
- [ ] Intent router row: basket/session/MagicBlock → v2

---

### Phase 3 — v2 SDK (`flash-v2`) Integration

**Priority:** P0 for TypeScript v2 builders.  
**New file:** `SdkV2.md`  
**Source:** examples-v2 `packages/flash-v2`, [GitHub tree](https://github.com/flash-trade/examples-v2/tree/main/packages/flash-v2)

#### Create `SdkV2.md`
- [ ] State clearly: **unpublished** (no npm); clone repo; see Appendix A
- [ ] Package facts: name `flash-v2`, v0.1.0, `main/types` = `src/index.ts`, no build emit, deps `@solana/web3.js ^1.98.2`, Bun workspaces
- [ ] **FlashV2Client** — 35 REST methods (incl. 4 previews) + 1 WS = 36 paths (list from CONTEXT; validate against `openapi.v2.json`)
- [ ] **Helpers:** `resolveNetwork()`, `MAINNET`, `assertNoErr()`, `FlashV2Error`, sign helpers (`decodeTransaction`, `signWithKeypair`, `signWithWallet`, `sendAndConfirm`, `signAndSend`)
- [ ] **Guards:** `checkCollateralForTriggers`, `validateTriggerPrice`, `isFullClose` (flat exports from `packages/flash-v2/src/index.ts`); constants `MIN_COLLATERAL_USD_AFTER_FEES=10`, `RECOMMENDED_MIN_COLLATERAL_USD=11`, `FULL_CLOSE_THRESHOLD=0.97` (`guards.ts`, `GOTCHAS.md`)
- [ ] **Streaming:** `subscribeOwner()` — merges basket + metrics frames
- [ ] **Env vars** from examples-v2 `.env.example` (`network.ts` defaults):
  - `FLASH_V2_BASE_URL=https://flashapi.trade/v2`
  - `ER_RPC_URL=https://flash.magicblock.xyz` (`network.ts` `erRpc`)
  - `BASE_RPC_URL=https://api.mainnet-beta.solana.com` (`network.ts` `baseRpc`; keyed RPC in prod)
  - `KEYPAIR_PATH` for lifecycle `--submit`
- [ ] **Examples map:**
  - `hello.ts` — price + quote, no wallet
  - `lifecycle.ts` — canonical 10-step walkthrough
  - `examples/tap-trade` — Next.js 15, session keys, consent
  - `examples/copy-trade` — snapshot-diff bot
  - `examples/_template` — starter
- [ ] Reconcile AGENTS.md: no npm SDK ≠ no typed client
- [ ] Root scripts: `bun install`, `bun run hello`, `bun run lifecycle`, `bun run typecheck`, `bun run tap-trade`

#### Update `SKILL.md`
- [ ] Add SdkV2.md to SDK surface; Bun requirement note

---

### Phase 4 — v2 GOTCHAS → Mandatory Agent Guardrails

**Priority:** P0 — prevents production bugs.  
**New file:** `Gotchas.md`  
**Source:** examples-v2 `GOTCHAS.md`, `packages/flash-v2/src/guards.ts`, `errors.ts`

#### Create `Gotchas.md`
- [ ] Copy all **22 gotchas** as agent guardrail checklist (see Appendix B)
- [ ] Each item: symptom → why → fix → SDK guard/function link
- [ ] Prominent rules:
  - Never swallow `err` in HTTP 200
  - Never mix ER/base RPC for submit
  - Never bundle deposits into "Enable One-Click Trading"
  - Never rename `youRecieveUsdUi`
  - Never display basket debits as balance
  - Never render indexer PnL as product PnL
- [ ] Cross-link from `SKILL.md` "Critical rules" and `SdkV2.md`

#### Update `SKILL.md`
- [ ] Add rule: "Before any v2 implementation, read `Gotchas.md`"

---

### Phase 5 — WebSocket & Errors (v1 + v2 Split)

**Priority:** P1  
**New files:** `WebSocketStreamingV2.md`, `ErrorReferenceV2.md`  
**Source:** DOCS.md 8291–8441, 8574–8848; examples-v2 `subscribeOwner`

#### `WebSocketStreaming.md` (v1 — in-place)
- [ ] Confirm v1 path `/owner/{owner}/ws` — positions + orders frames only
- [ ] Label explicitly as **v1**

#### Create `WebSocketStreamingV2.md`
- [ ] Endpoint: `/v2/owner/{owner}/ws`
- [ ] Frame types: `{type:"basket"}` full snapshot; `{type:"metrics"}` positions-only per tick (**no orders**)
- [ ] Merge strategy (metrics into last basket) — `subscribeOwner()` reference
- [ ] Limits: **5 conns/owner** (429), **10k global** (503); `updateIntervalMs` = MIN across owner conns
- [ ] WS keepalive: server sends **Ping** every **30s**; closes if no **Pong** within **10s** (DOCS.md:8404)
- [ ] One `subscribeOwner` per owner + 5s poll fallback
- [ ] `Mb*Dto` payload references (from DOCS.md 8291–8441)

#### `ErrorReference.md` (v1 — in-place)
- [ ] Header: applies to program `FLASH6Lo6h3iasJKWDs2F8TkW2UKf3s15C8PMGuVfgBn`, codes 6000–6068
- [ ] Add 6052/6053 trigger limit errors with **v1 semantics** (5 TP + 5 SL per wallet/Trading Account, DOCS.md:5507, 5538)

#### Create `ErrorReferenceV2.md`
- [ ] Program `FTv2RxXarPfNta45HTTMVaGvjzsGg27FXJ3hEKWBhrzV`
- [ ] Full table **6000–6111** (112 codes) from DOCS.md ~8574–8848; include **6052/6053** with **v2 semantics** (max per market per side, DOCS.md:8635)
- [ ] **Remapping table** vs v1 (StaleOraclePrice, MathOverflow, Pyth Lazer, etc.)
- [ ] HTTP error channels cross-link to `Gotchas.md` #1–2
- [ ] Withdrawal timing: `0xbc4 AccountNotInitialized` on settlement_receipt (gotcha #19)

#### `TransactionFlow.md`
- [ ] v2 section: 45s blockhash (DOCS.md:8012, 8795), dual-RPC submit rules (`network.ts`, `AGENTS.md`)
- [ ] Never replace blockhash on partially-signed txs (from AGENTS.md)

---

### Phase 6 — flash-sdk (v1) Modernization

**Priority:** P1  
**File:** `SdkReference.md` (major expand)  
**Source:** DOCS.md 9994–11430

- [ ] **v15.16+ migration** notes
- [ ] **Multi-pool:** `POOL_CONFIGS`, `getRequiredPoolConfig`, `getPoolConfigForMarket`
- [ ] **Pyth Lazer HTTP:** `getPrices`; env var **`LAZER_PROXY_URL`** (DOCS.md:10131); JS constant `LAZER_PROXY_BASE_URL` = `process.env.LAZER_PROXY_URL ?? 'https://pyth-lazer-proxy-3.dourolabs.app'` (DOCS.md:10174)
- [ ] **`resolvePrivilegeAccounts`**
- [ ] **`openPositionAuto`**
- [ ] **Version gates** (document minimum flash-sdk versions):
  - LP views ≥ 2.31.6
  - Revenue ≥ 2.52.1
  - `setLpTokenPrice` ≥ 3.1.10
- [ ] **`collectRevenue`**, **`getUserClaimableRevenueAmount`**
- [ ] **Earn-page REST:** `https://api.prod.flash.trade/earn-page/data`
- [ ] Keep corrected method names from Phase 1
- [ ] Pin or recommend flash-sdk version range in `SKILL.md` metadata (verify latest)

---

### Phase 7 — Protocol / Domain Depth

**Priority:** P1–P2  
**Files:** `ProtocolConcepts.md` (expand), optional `ProtocolReference.md` if >400 lines  
**Source:** DOCS.md 1316–1471, 4480–6037, 1833–2706

- [ ] **FLP.1–FLP.8 / FLP.x:** user-facing names + compositions (DOCS.md:4656); internal keys `Crypto.1`, `Virtual.1`… (DOCS.md:10021, 11579); FLP/sFLP mints, ratios; FLP.6 deprecated
- [ ] **Per-pool LP fee shares:** 70–95% (DOCS.md 4480+)
- [ ] **Pricing engine:** volatility flags, virtual PnL delay (30s pools 1&2, 45s others), price-impact fee on close, max-profit cap, size-based spread (DOCS.md 5281–5444)
- [ ] **Market hours** by asset class
- [ ] **Collateral rules:** shorts USDC; BTC/SOL **$2M cap**
- [ ] **Max maintenance leverage:** 500x / 400x / 100x / 50x tiers
- [ ] **Degen Mode:** 125x floor, zero swap fees, VP discounts disabled, no limit/TP/SL (DOCS.md 1316–1471)
- [ ] **Fee discounts:** ≤12%, 50 interactions/24h
- [ ] **Referral economics:** tiers **2.5% / 3% / 4% / 5.5% / 7.5% / 10%** (DOCS.md:11455–11460); settlement **every 12h** (DOCS.md:11479); **24h caps** — 1,000 USD standard (DOCS.md:11472–11473); detail in Phase 8 `PartnerReferral.md`
- [ ] **FAF tokenomics:** 50% revenue share every 6h, Epoch 4+ VP system (DOCS.md 1833–2706)

---

### Phase 8 — MCP, CLI, Referral, Addresses, llms.txt

**Priority:** P1–P2  
**New files:** `CliReference.md`, `PartnerReferral.md`, `OnChainAddresses.md`  
**Update:** `McpIntegration.md`, `SKILL.md`  
**Source:** DOCS.md 9118–9430, 9432–9991, 11433–11504, 11540–11719, 11507–11521

#### `McpIntegration.md` (rewrite framing)
- [ ] **Correct role:** v1 **natural-language transaction executor** (build → sign → send), NOT documentation MCP
- [ ] Stay on **v1** / flash-sdk paths
- [ ] State: **no v2 MCP** currently
- [ ] Keep v0.4.1 / 30 tools (verify latest version — §11)
- [ ] **Multi-editor setup** (DOCS.md 9118–9430):
  - **Cursor:** `mcpServers` key (DOCS.md:9304)
  - **VS Code:** `servers` key (DOCS.md:9275)
  - Windsurf, Cline, OpenClaw: respective config
  - ChatGPT & Claude.ai: **unsupported**

#### Create `CliReference.md`
- [ ] Rust `flash` binary: keys, config, perps, orders, earn (DOCS.md 9432–9991)

#### Create `PartnerReferral.md`
- [ ] Builder codes, tiers **2.5% / 3% / 4% / 5.5% / 7.5% / 10%**, settlement **every 12h**, **24h caps** (1,000 USD standard) (DOCS.md 11433–11504)

#### Create `OnChainAddresses.md`
- [ ] v1 program IDs, mints, pool/custody/market pubkeys (DOCS.md 11540–11719); **v2 program IDs** mainnet + devnet (DOCS.md:7088–7089)

#### Update `SKILL.md`
- [ ] Link llms.txt / llms-full.txt resources (DOCS.md 11507–11521)

---

### Phase 9 — Examples, Templates, Metadata

**Priority:** P2  
**Source:** examples-v2; existing examples/

- [ ] Add `examples/v2-lifecycle/README.md` — points to clone examples-v2, run `bun run lifecycle`
- [ ] Add `examples/v2-tap-trade/README.md` — points to `examples/tap-trade`
- [ ] Add `examples/v2-copy-trade/README.md` — points to `examples/copy-trade`
- [ ] Add `templates/v2-trading-bot.ts` — minimal FlashV2Client + subscribeOwner skeleton
- [ ] Update repo `README.md` / `skills.sh.json` with v2 files, co-equal framing, flash-v2 clone instructions
- [ ] Version metadata: API base, MCP version (verify), flash-sdk pin recommendation

---

### Phase 10 — Validation & Consistency Sweep

**Priority:** P0 before declaring done.

- [ ] **Terminology pass:** no "legacy/deprecated" for v1; $FAF not FLASH; FLP names bridged
- [ ] **Cross-link pass:** every v2 doc links Gotchas.md + SdkV2.md + Appendix A
- [ ] **Intent router test:** SKILL.md routes SWAP→v1, session/basket→v2, MCP→v1
- [ ] **Error split:** v1 errors only in ErrorReference.md; v2 only in ErrorReferenceV2.md
- [ ] **Blockhash:** ~60s v1 (general Solana default), 45s v2 (DOCS.md-sourced) — no contradictions
- [ ] **Trigger limits:** v1 = 5 TP + 5 SL per wallet/Trading Account; v2 = max 5 per market per side — no cross-generation bleed
- [ ] **Field typo:** `youRecieveUsdUi` preserved everywhere
- [ ] **Rate limit** documented in SKILL.md
- [ ] Run skill through sample agent prompts (open v2 position, MCP swap open v1, WS subscribe both gens)
- [ ] Resolve all §11 open questions against live Swagger

---

## 7. Proposed Final Skill File Tree

```
flash-trade/
├── SKILL.md                          # Entry + v1/v2 intent router (EDIT)
├── ApiReference.md                   # v1 REST (EDIT)
├── ApiReferenceV2.md                 # v2 REST + dual-RPC (NEW)
├── SdkReference.md                   # flash-sdk v1 (EDIT, expand Phase 6)
├── SdkV2.md                          # flash-v2 unpublished SDK (NEW)
├── Gotchas.md                        # 22 v2 agent guardrails (NEW)
├── McpIntegration.md                 # v1 NL executor, not docs (EDIT)
├── WebSocketStreaming.md             # v1 WS (EDIT, label v1)
├── WebSocketStreamingV2.md           # v2 basket/metrics WS (NEW)
├── TransactionFlow.md                # v1 + v2 blockhash/RPC (EDIT)
├── ProtocolConcepts.md               # Shared concepts + depth (EDIT)
├── ProtocolReference.md              # Optional deep encyclopedia if Concepts overflows (NEW, P2)
├── ErrorReference.md                 # v1 6000–6068 (EDIT)
├── ErrorReferenceV2.md               # v2 6000–6111 + remap table (NEW)
├── CliReference.md                   # Rust flash CLI (NEW)
├── PartnerReferral.md                # Referral program (NEW)
├── OnChainAddresses.md               # Program IDs, mints, PDAs (NEW)
├── Workflows/
│   ├── SetupIntegration.md           # v1 (EDIT minor)
│   ├── QueryData.md                  # v1 (EDIT minor)
│   ├── BuildTransaction.md           # v1 (EDIT minor)
│   ├── ManagePositions.md            # v1 (EDIT Phase 1)
│   ├── V2SetupLifecycle.md           # v2 setup (NEW)
│   └── V2Trading.md                  # v2 trading (NEW)
├── examples/
│   ├── api-quickstart/README.md      # v1 (KEEP)
│   ├── websocket-bot/README.md       # v1 (KEEP)
│   ├── v2-lifecycle/README.md        # NEW pointer
│   ├── v2-tap-trade/README.md        # NEW pointer
│   └── v2-copy-trade/README.md       # NEW pointer
└── templates/
    ├── api-trading-bot.py            # v1 (KEEP)
    └── v2-trading-bot.ts             # NEW
```

**Organization rationale:**
- **Parallel V2 files** (`*V2.md`) keep v1 stable for MCP and existing integrations.
- **`Gotchas.md`** is standalone because agents must read it before v2 code generation.
- **`OnChainAddresses.md`** centralizes pubkeys cited across API, SDK, and CLI docs.
- **Workflows split by generation** avoids mixing `positionKey` and basket lifecycle steps.

---

## 8. Per-File Change Matrix

| File | Change summary | Priority | Phase | Source ref |
|------|----------------|----------|-------|------------|
| `SKILL.md` | v1/v2 router, rate limit, FAF, trigger limits, surfaces list, Gotchas rule, llms.txt | P0 | 1,2,4,8,9 | DOCS.md 6184, 5507, 1833; user clarifications |
| `ProtocolConcepts.md` | Symbols, fees, FAF, FLP names (user-facing + internal keys), protocol depth | P0–P1 | 1,7 | DOCS.md 5245, 5281, 4656, 10021, 1316 |
| `Workflows/ManagePositions.md` | 5 TP + 5 SL | P0 | 1 | DOCS.md 5507, 5538 |
| `SdkReference.md` | Method renames, unstake removal, modernization | P0–P1 | 1,6 | DOCS.md 10550, 1089, 9994 |
| `ApiReference.md` | maxDegenLeverage, FLP bridge | P0 | 1,7 | DOCS.md 1337, 4656, 10021 |
| `TransactionFlow.md` | ~60s v1 (general Solana) / 45s v2 blockhash, v2 RPC, partial sign rule | P0 | 1,5 | DOCS.md 8012, 8795 (v2); AGENTS.md; examples-v2 `network.ts` |
| `ApiReferenceV2.md` | Full v2 REST catalog | P0 | 2 | DOCS.md 6979–9115; examples-v2 `openapi.v2.json` |
| `Workflows/V2SetupLifecycle.md` | 10-step lifecycle + consent | P0 | 2 | examples-v2 lifecycle.ts; DOCS.md 6979+ |
| `Workflows/V2Trading.md` | Trading + preview semantics | P0 | 2 | DOCS.md 7594+; GOTCHAS.md |
| `SdkV2.md` | flash-v2 client surface | P0 | 3 | examples-v2 packages/flash-v2 |
| `Gotchas.md` | 22 guardrails | P0 | 4 | examples-v2 GOTCHAS.md |
| `WebSocketStreaming.md` | Label v1 | P1 | 5 | DOCS.md (v1 WS) |
| `WebSocketStreamingV2.md` | basket/metrics WS | P0 | 5 | DOCS.md 8291–8441 |
| `ErrorReference.md` | v1 scope header, 6052/6053 (v1 semantics) | P1 | 5 | DOCS.md 5507, 5538 |
| `ErrorReferenceV2.md` | 112 codes + remap; 6052/6053 v2 semantics | P0 | 5 | DOCS.md 8574–8848, 8635 |
| `McpIntegration.md` | NL executor, v1 only, multi-editor | P0 | 8 | User clarification; DOCS.md 9118 |
| `CliReference.md` | Rust flash CLI | P2 | 8 | DOCS.md 9432–9991 |
| `PartnerReferral.md` | Referral tiers 2.5–10%, 12h settlement, 24h caps | P2 | 8 | DOCS.md 11433–11504 |
| `OnChainAddresses.md` | Address directory; v2 IDs at DOCS.md:7088–7089 | P1 | 8 | DOCS.md 7088–7089, 11540–11719 |
| `examples/v2-*/README.md` | Pointers to examples-v2 | P2 | 9 | examples-v2 |
| `templates/v2-trading-bot.ts` | TS starter | P2 | 9 | SdkV2.md |
| `ProtocolReference.md` | Optional deep dive | P2 | 7 | DOCS.md 4480–6037 |

---

## 9. Appendix A — Use the Unpublished v2 SDK

> **Canonical source:** [https://github.com/flash-trade/examples-v2/tree/main/packages/flash-v2](https://github.com/flash-trade/examples-v2/tree/main/packages/flash-v2)

There is **no npm package**. The v2 TypeScript client is real, typed, and ships as **raw `.ts`** (no build step, no `dist/`).

### Clone

```bash
git clone https://github.com/flash-trade/examples-v2.git
cd examples-v2
bun install
bun run typecheck   # quality gate: tsc --noEmit
```

**Requirements:** Bun ≥ 1.1.0 (runs TS natively). Alternatively use a TS-resolving bundler (e.g. Next.js 15).

### Consume inside the monorepo (Bun workspace)

`package.json`:
```json
{
  "dependencies": {
    "flash-v2": "workspace:*"
  }
}
```

Workspaces root (`examples-v2/package.json`): `"workspaces": ["packages/*", "examples/*"]`

### Consume from an external project (`file:` dep)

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

Package entry: `packages/flash-v2/src/index.ts` (`"main"` / `"types"` / `exports["."]` all point here).

### Environment variables

```bash
# .env.example from examples-v2 (defaults in packages/flash-v2/src/network.ts)
FLASH_V2_BASE_URL=https://flashapi.trade/v2
ER_RPC_URL=https://flash.magicblock.xyz          # trading submit (network.erRpc)
BASE_RPC_URL=https://api.mainnet-beta.solana.com # setup/withdraw (network.baseRpc; use keyed RPC in prod)
KEYPAIR_PATH=./keypair.json                      # lifecycle --submit only
```

Browser (tap-trade) equivalents:
- `NEXT_PUBLIC_FLASH_NETWORK`
- `NEXT_PUBLIC_BASE_RPC`
- `NEXT_PUBLIC_ER_RPC`
- `NEXT_PUBLIC_FLASH_API_BASE`

### Program IDs

| Item | Value |
|------|-------|
| Flash V2 program (mainnet) | `FTv2RxXarPfNta45HTTMVaGvjzsGg27FXJ3hEKWBhrzV` (DOCS.md:7088) |
| Flash V2 program (devnet) | `FMTgsEDaPPfJi1PKD67McLTC5n833T4irbBP53LLxtvj` (DOCS.md:7089) |
| Session keys (gpl_session) | `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5` (examples/tap-trade/lib/session.ts, SESSION-KEYS.md) |
| MagicBlock validator (delegate) | `MAS1Dt9…` (full pubkey — verify §11) |
| Commit frequency | **10000 ms** (protocol-fixed) |
| USDC mint | **Not hardcoded** — resolve via `client.tokens()` |

### 10-step canonical lifecycle order

Chain-enforced per examples-v2 `lifecycle.ts`; API does not validate ordering:

1. `initBasket` → base RPC  
2. `initDepositLedger` → base RPC  
3. `delegateBasket` → base RPC (`{ payer, owner }` only)  
4. `depositDirect` → base RPC (`tokenMint` pubkey)  
5. `openPosition` → ER RPC  
6. `placeTpSl` → ER RPC  
7. `owner` (read state)  
8. `closePosition` → ER RPC  
9. `requestWithdrawal` → base RPC  
10. `executeWithdrawal` → base RPC  

**⚠️ Lifecycle order conflict:** `DOCS.md:7638` documents `init-deposit-ledger` → `init-basket` → `deposit-direct` → `delegate-basket` (different from above). Verify which order is chain-enforced (see §11 Q11).

Run interactively: `bun run lifecycle` (DRY-RUN default); `bun run lifecycle -- --submit` for real mainnet txs.

Detect "not set up": `owner(pubkey).basketPubkey == null`

### Dual-RPC submit table

(Source: examples-v2 `packages/flash-v2/src/network.ts`, `.env.example`, `AGENTS.md`)

| Step | Build blockhash | Submit to |
|------|-----------------|-----------|
| init-basket, init-deposit-ledger, delegate-basket, deposit-direct | Base | `BASE_RPC_URL` |
| open, close, reverse, collateral, triggers, limits | Ephemeral Rollup | `ER_RPC_URL` |
| request-withdrawal, execute-withdrawal | Base | `BASE_RPC_URL` |

**Mixing ER-built tx with base RPC (or vice versa) fails.**

### Quick scripts

```bash
bun run hello        # price + quote, no wallet
bun run lifecycle    # full walkthrough
bun run tap-trade    # Next.js hero app
bun run typecheck    # tsc --noEmit
```

---

## 10. Appendix B — v2 GOTCHAS Guardrail Checklist

**Mandate:** Agents implementing v2 MUST verify every item before generating production code. Fixes live in `packages/flash-v2/src/guards.ts` and `errors.ts` where noted.

| # | Guardrail | Concrete values / rule | SDK / fix |
|---|-----------|------------------------|-----------|
| 1 | **Three error channels** | HTTP 200 + `err` body; HTTP 400 plaintext; HTTP 500 empty body | Normalize to `FlashV2Error.channel` (`errors.ts`) |
| 2 | **`err` inside HTTP 200** | `res.ok` can be true with no transaction | Always `assertNoErr(body)` / branch on `body.err` |
| 3 | **No API oracle validation on triggers** | Chain rejects **6057 `InvalidLimitPrice`** | `validateTriggerPrice()` (`guards.ts`): LONG → limit < mark, TP > mark, SL < mark |
| 4 | **97% full-close threshold** | `inputUsdUi` ≥ **97%** of size OR `"0"` = FULL close | `FULL_CLOSE_THRESHOLD=0.97`; `isFullClose()` (`guards.ts`) |
| 5 | **Two chains, one flow** | Trading → ER blockhash + **ER RPC**; setup/withdraw → base blockhash + **base RPC** | `network.erRpc` / `network.baseRpc` (`network.ts`); never mix |
| 6 | **Lifecycle strict order** | init-basket → init-deposit-ledger → delegate-basket → deposit → trade → withdraw (`lifecycle.ts`; **conflicts with DOCS.md:7638** — see §11 Q11) | Detect: `owner().basketPubkey == null` |
| 7 | **WS two frame types** | `basket` (full) + `metrics` (positions only, **no orders**) | Merge metrics into last basket; `subscribeOwner()` |
| 8 | **WS connection limits** | **5** conns/owner (429); **10k** global (503); `updateIntervalMs` = MIN across owner conns | One `subscribeOwner` per owner; 5s poll fallback |
| 9 | **Session keys client-side** | Created via gum-sdk / `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5` (`session.ts`, `SESSION-KEYS.md`); API only consumes `signer` + `sessionToken` | Typos silently fall back to owner signing |
| 10 | **V1-shaped responses** | `swap*` fields always **null** on MagicBlock; field **`youRecieveUsdUi`** is misspelled — **NEVER rename** | Preserve typo in types |
| 11 | **Deposits = MINT, trading = SYMBOLS** | `deposit-direct` uses `tokenMint` pubkey; unknown mints assume 6 decimals + legacy SPL | Resolve via `client.tokens()` (`isToken2022`) |
| 12 | **delegate-basket minimal body** | Request `{ payer, owner }` only; commitFrequency **10000ms**, validator **MAS1Dt9…** protocol-fixed | Do not pass ignored config expecting changes |
| 13 | **Opposite edit semantics** | `edit-trigger-order`: **both** price AND size required; `edit-limit-order`: **0/omitted = keep**; `cancel-trigger-order` **orderId: 255** = cancel ALL triggers for market | Read `types.ts` comments |
| 14 | **The $11 rule** | Triggers/limits need **> $10** collateral after entry fees | `RECOMMENDED_MIN_COLLATERAL_USD=11`; `MIN_COLLATERAL_USD_AFTER_FEES=10`; `checkCollateralForTriggers()` (`guards.ts`, `GOTCHAS.md`) |
| 15 | **Reverse 2% haircut** | `reverse-position` applies **2%** haircut to close proceeds before opposite sizing | `newCollateralUsd` in response is post-haircut |
| 16 | **`owner` optional exactly once** | Only `open-position` treats missing `owner` as preview; close/collateral/reverse **require** `owner`; `inputAmountUi: "0"` on open = liquidity probe | See `hello.ts` |
| 17 | **Funds move on consent only** | Enable One-Click = setup only (session+basket+ledger+delegate); only disclosed transfer **0.01 SOL** rent to session key (recoverable); deposits/withdrawals explicit; label wallet vs basket vs margin | **AI agents: copy boundary exactly** — no bundled deposits in onboarding |
| 18 | **Balance = deposit ledger (on ER)** | `available = ledger.deposits − basket.debits + basket.pendingCredits`; ledger.deposits **cumulative** (not decremented on withdraw); basket debits/pendingCredits are NOT balance; query **ER first** | Ledger memcmp: discriminator `9bYPoR9mRKo` @0, owner @16 |
| 19 | **Withdrawals two-phase** | request → settlement ~**30–90s** → execute; early execute → `0xbc4 AccountNotInitialized` (timing, not failure) | Poll **unsigned** `simulateTransaction(sigVerify:false, replaceRecentBlockhash:true)` until pass, then ONE real signature |
| 20 | **Indexer PnL ≠ product PnL** | `positionMetrics.pnlWithFeeUsdUi` can diverge (~10% tradeSpread) | Compute mark-price PnL client-side (`computePositionView` pattern); never render indexer pnl/leverage/liq directly |
| 21 | **First real fill surprises** | Size ≠ collateral × leverage (entry spread); instant red ≈ exit spread; confirm latency = geography | Display **effective** size/leverage; browser→ER direct; optimistic UI |
| 22 | **Latency accounting** | Never bill rollup for user geography; split `sendMs` / network / rollup in `SendResult`; perceived speed from **stream** not poll | Sub-50ms totals require infra near ER validator region |

---

## 11. Open Questions to Verify Against Live Swagger/API

| # | Question | Where to check | Blocks |
|---|----------|----------------|--------|
| Q1 | Does a **v2 MCP** server exist or is announced? | Flash Trade GitHub, docs, MCP registry | Phase 8 MCP section |
| Q2 | Full **MAS1Dt9…** MagicBlock validator pubkey | v2 delegate-basket docs / on-chain config | Appendix A, Gotchas #12 |
| Q3 | Latest **flash-trade-mcp** version vs documented **0.4.1** | npm / GitHub releases | McpIntegration.md, SKILL.md metadata |
| Q4 | Are v1 **QueryData** paths with and without `/raw` both valid? | Live Swagger `/v1/...` | Workflows/QueryData.md |
| Q5 | Exact **v2 REST path prefixes** for all transaction-builder endpoints | `https://flashapi.trade/v2` Swagger | ApiReferenceV2.md |
| Q6 | Current **flash-sdk** recommended pin / latest stable | npm `flash-sdk` | SdkReference.md, SKILL.md |
| Q7 | Complete **v2 error code 6000–6111** table matches DOCS.md after recent deploys | API error docs + program IDL | ErrorReferenceV2.md |
| Q8 | **marketSession** enum values on prices endpoint — plan cites `open`/`closed` + `regular`/`preMarket`/`postMarket`/`overNight`/`closed` (DOCS.md:7300, 8478); confirm live responses match | v2 `/prices` response | ApiReferenceV2.md |
| Q9 | **Earn-page** REST schema stability | `https://api.prod.flash.trade/earn-page/data` | SdkReference.md |
| Q10 | **llms.txt** / **llms-full.txt** canonical URLs | Flash Trade docs site | SKILL.md resources |
| Q11 | Which **lifecycle order** is canonical/chain-enforced — `DOCS.md:7638` (init-deposit-ledger → init-basket → deposit-direct → delegate-basket) vs examples-v2 `lifecycle.ts` (init-basket → init-deposit-ledger → delegate-basket → deposit-direct)? | DOCS.md:7638; examples-v2 `lifecycle.ts` | ApiReferenceV2.md, V2SetupLifecycle.md, Appendix A |
| Q12 | Is **`https://flash.magicblock.xyz`** the canonical production ER RPC per official docs/Swagger? (DOCS.md uses placeholder `V2_RPC_URL` at :8876; examples-v2 `network.ts` hardcodes magicblock URL) | DOCS.md:8876; examples-v2 `network.ts`, `.env.example` | ApiReferenceV2.md, SdkV2.md, Appendix A |
| Q13 | **GOTCHAS count** of record — **18** (AGENTS.md:28) vs **22** (GOTCHAS.md / plan Appendix B)? | examples-v2 `AGENTS.md`, `GOTCHAS.md` | Gotchas.md, Phase 4 |
| Q14 | Does **`youRecieveUsdUi`** actually appear in live v2 responses? (documented in v1 DTO section; v2 may differ) | Live v2 Swagger/API responses | ApiReferenceV2.md, SdkV2.md |

---

## 12. Acceptance Criteria / Definition of Done

### Global

- [ ] **v1 and v2 framed as co-equal** everywhere; zero "legacy/deprecated" language for v1
- [ ] **MCP documented as v1 NL transaction executor**; not a docs server; no v2 MCP claimed
- [ ] **All 12 audit discrepancies (D1–D12)** resolved in targeted files
- [ ] **All 10 major gaps (G1–G10)** have corresponding new or expanded files
- [ ] **22 GOTCHAS** present in `Gotchas.md` (Appendix B) and referenced from `SKILL.md`
- [ ] **Appendix A** clone/install path works: `bun install` + `bun run typecheck` in examples-v2
- [ ] Field **`youRecieveUsdUi`** preserved (not "fixed")
- [ ] **§11 open questions** either resolved in docs or explicitly marked "verify at implementation time"

### Per-phase exit checks

| Phase | Done when |
|-------|-----------|
| 1 | Trigger limits v1 (5+5 per wallet/Trading Account) + v2 (5 per market per side); FAF naming; method renames; rate limit; fees 5–20 bps; symbols fixed; unstake corrected |
| 2 | `ApiReferenceV2.md` lists full lifecycle + dual-RPC + no SWAP; limit edit/cancel documented |
| 3 | `SdkV2.md` + Appendix A enable external `file:` consumption; links to GitHub packages/flash-v2 |
| 4 | `Gotchas.md` has all 22 items with concrete values |
| 5 | v1/v2 WS and error files split; v2 has 112 codes; blockhash ~60s v1 (general Solana) / 45s v2 |
| 6 | SdkReference covers multi-pool, Lazer, version gates, revenue |
| 7 | ProtocolConcepts covers FLP pools, pricing engine, degen, FAF tokenomics |
| 8 | MCP corrected; CLI, referral, addresses, llms.txt linked |
| 9 | v2 example READMEs point to examples-v2; metadata updated |
| 10 | Consistency sweep passes; sample agent prompts succeed |

### File count target

- **New files:** 11–13 (`ApiReferenceV2.md`, `SdkV2.md`, `Gotchas.md`, `WebSocketStreamingV2.md`, `ErrorReferenceV2.md`, `CliReference.md`, `PartnerReferral.md`, `OnChainAddresses.md`, `Workflows/V2SetupLifecycle.md`, `Workflows/V2Trading.md`, 3× v2 example READMEs, `templates/v2-trading-bot.ts`; optional `ProtocolReference.md`)
- **Edited files:** 10+ existing skill files per change matrix §8

### Executor handoff

An implementer can execute Phases 1–10 **without re-reading DOCS.md** except to resolve §11 items against live Swagger. All concrete values in this plan trace to **DOCS.md line ranges OR examples-v2 files** cited in §5–§6 and appendices.

---

*Plan version: 2026-06-14. Authoritative user clarifications baked in. Plan-only — no skill files modified.*
