# V2 Account Lifecycle Walkthrough

End-to-end Flash Trade **v2** account setup and trading on MagicBlock Ephemeral Rollup — init basket, delegate, deposit, trade, withdraw.

This skill repo does **not** vendor the source. Clone the official starter and run the canonical walkthrough:

## Source

| Item | Location |
|------|----------|
| Monorepo | [github.com/flash-trade/examples-v2](https://github.com/flash-trade/examples-v2) |
| Walkthrough script | `packages/flash-v2/src/lifecycle.ts` |
| Typed client | `packages/flash-v2/` |

## Prerequisites

- [Bun](https://bun.sh) **≥ 1.1.0** (`curl -fsSL https://bun.sh/install | bash`)

## Run

```bash
git clone https://github.com/flash-trade/examples-v2.git
cd examples-v2
bun install

# Dry-run (default) — builds every tx, signs nothing, no wallet needed
bun run lifecycle

# Real mainnet submission — THROWAWAY wallet with small amounts only
KEYPAIR_PATH=~/.config/solana/throwaway.json bun run lifecycle -- --submit
```

### Environment overrides (optional)

| Variable | Default | Purpose |
|----------|---------|---------|
| `MARKET` | `SOL` | Market symbol for the demo trade |
| `COLLATERAL` | `USDC` | Collateral token |
| `DEPOSIT_UI` | `15` | Ledger funding amount (UI) |
| `OPEN_UI` | `11` | Open size (UI); use ≥ $11 for TP/SL headroom |

## What it teaches

The lifecycle script walks the **two-chain model**:

- **Base chain** — `init-basket`, `init-deposit-ledger`, `delegate-basket`, `deposit-direct`, `request-withdrawal`, `execute-withdrawal`
- **Ephemeral Rollup** — `open-position`, TP/SL, `close-position`

Dry-run mode uses a generated throwaway pubkey and only **builds** unsigned transactions. `--submit` signs with `KEYPAIR_PATH` and sends to the correct RPC per step.

## Further reading

- [SdkV2.md](../../SdkV2.md) — install via `workspace:*` or `file:`
- [Gotchas.md](../../Gotchas.md) — mandatory v2 guardrails
- [Workflows/V2SetupLifecycle.md](../../Workflows/V2SetupLifecycle.md) — lifecycle narrative
