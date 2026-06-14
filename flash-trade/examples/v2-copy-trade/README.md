# V2 Copy-Trade Bot

Snapshot-diff copy trading on Flash Trade **v2** — watch a leader wallet's basket and mirror opens, grows, shrinks, and closes sized to the follower's collateral.

This skill repo does **not** vendor the bot. Clone the official starter:

## Source

| Item | Location |
|------|----------|
| Monorepo | [github.com/flash-trade/examples-v2](https://github.com/flash-trade/examples-v2) |
| Bot | `examples/copy-trade/` |
| Entry point | `examples/copy-trade/src/index.ts` |

## What it teaches

- **No trades feed** — diff consecutive `basket` WebSocket frames (ignore `metrics`-only frames for event detection)
- **Proportional sizing** — scale leader deltas by collateral ratio; cap with `MAX_FOLLOW_USD`
- **Non-custodial** — follower signs with their own key; txs submit to ER RPC
- Dry-run by default; `--execute` for real mainnet mirroring

## Prerequisites

- [Bun](https://bun.sh) **≥ 1.1.0**
- Leader wallet pubkey to watch
- For `--execute`: follower keypair with funded v2 basket

## Run

From the cloned `examples-v2` repo root:

```bash
bun install
cd examples/copy-trade

# Dry-run — prints mirror intents, signs nothing
LEADER=<leader-pubkey> bun run dev

# Live execution on mainnet
LEADER=<leader-pubkey> FOLLOWER_KEYPAIR=~/.config/solana/follower.json bun run dev -- --execute
```

See `examples/copy-trade/.env.example` for optional env vars.

## Endpoints used

| Endpoint | Purpose |
|----------|---------|
| `GET /v2/owner/{leader}` + WS | Leader basket snapshots (diff source) |
| `GET /v2/owner/{follower}` | Follower collateral for ratio sizing |
| `POST /v2/transaction-builder/open-position` | Mirror opens / grows |
| `POST /v2/transaction-builder/close-position` | Mirror shrinks / closes (`"0"` = full close) |

## Further reading

- [SdkV2.md](../../SdkV2.md)
- [Gotchas.md](../../Gotchas.md) — WS frame types (§9), $11 rule (§16), full-close `"0"` (§18)
- [WebSocketStreamingV2.md](../../WebSocketStreamingV2.md)
