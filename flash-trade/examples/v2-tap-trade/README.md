# V2 Tap-Trade Demo (Session Keys)

One-tap perpetual trading on Flash Trade **v2** — a Next.js app with session keys, Ephemeral Rollup fills (~30–50 ms), and a live latency HUD.

This skill repo does **not** vendor the app. Clone the official starter:

## Source

| Item | Location |
|------|----------|
| Monorepo | [github.com/flash-trade/examples-v2](https://github.com/flash-trade/examples-v2) |
| App | `examples/tap-trade/` |
| Session keys deep-dive | `examples/tap-trade/SESSION-KEYS.md` |

## What you'll see

- Phantom / Solflare connect
- **Enable One-Click Trading** — account setup (session key + basket + ledger + delegate) behind one approval; **no USDC moves**
- Explicit **Deposit** / **Withdraw** with user-chosen amounts
- **SHORT** / **LONG** taps that fill on the ER with zero wallet popups after enable
- Live position stream + real submit→confirm latency metrics

## Prerequisites

- [Bun](https://bun.sh) **≥ 1.1.0**
- A free keyed RPC (Helius, Triton, etc.) for base-chain reads in the browser

## Run

From the cloned `examples-v2` repo root:

```bash
cp examples/tap-trade/.env.example examples/tap-trade/.env.local
# Edit .env.local — paste your RPC key into NEXT_PUBLIC_BASE_RPC

bun install
bun run tap-trade
# equivalent: bun run --cwd examples/tap-trade dev
```

Open [http://localhost:3000](http://localhost:3000).

**Flash v2 runs on Solana mainnet** — real funds; start small.

## Key concepts

- **Two RPCs:** trading txs → ER RPC; setup/deposit/withdraw → base RPC
- **Session keys:** client-minted `SessionTokenV2` PDA; no server-side session creation endpoint
- **Partially signed txs:** never modify API-returned blockhashes

## Further reading

- [SdkV2.md](../../SdkV2.md)
- [Gotchas.md](../../Gotchas.md) — especially consent-only fund flows (§19) and deposit ledger balance (§20)
- [WebSocketStreamingV2.md](../../WebSocketStreamingV2.md)
