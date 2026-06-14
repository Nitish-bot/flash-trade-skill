# CLI Reference

The **`flash`** binary is a Rust CLI for trading on Flash Trade v1 from the terminal — open positions, manage orders, provide liquidity, and check prices. All transactions are **signed locally**; private keys never leave your machine.

Source and build instructions: [flash-trade/flash-trade-MCP](https://github.com/flash-trade/flash-trade-MCP) (`cli/` subdirectory). Requires Rust, Git, and access to the private `flash-contracts-closed` repo for a full build.

---

## Install and Build

```bash
git clone https://github.com/flash-trade/flash-trade-MCP.git
cd flash-trade-MCP/cli
cargo build --release
./target/release/flash --help
```

Optional: copy to PATH (`sudo cp target/release/flash /usr/local/bin/flash` on macOS/Linux).

Verify setup:

```bash
flash --version
flash keys show main
flash price SOL          # Pyth Hermes — does not use your RPC
flash perps markets
flash perps positions    # first command that hits your RPC
```

---

## Command Groups

### `flash keys` — wallet management

| Command | Purpose |
|---------|---------|
| `flash keys add <name> --file <path>` | Import existing Solana keypair JSON |
| `flash keys generate <name>` | Generate new random wallet |
| `flash keys use <name>` | Set active wallet for all commands |
| `flash keys list` | List saved wallets |
| `flash keys show <name>` | Print wallet public key |
| `flash keys delete <name>` | Remove wallet from keystore |

Keys stored under platform config dir (`~/Library/Application Support/flash/` macOS, `~/.config/flash/` Linux, `%APPDATA%\flash\` Windows) with `0o600` permissions.

### `flash config` — settings

| Command | Purpose |
|---------|---------|
| `flash config list` | Show current settings |
| `flash config set <key> <value>` | Change a setting |
| `flash config reset` | Reset to defaults |

| Setting | Default | Purpose |
|---------|---------|---------|
| `cluster` | `mainnet-beta` | Solana network |
| `rpc_url` | (auto) | Primary RPC endpoint |
| `default_slippage_bps` | `100` | Slippage tolerance (100 = 1%) |
| `priority_fee` | `100000` | Priority fee in microlamports |
| `output_format` | `table` | `table` or `json` |
| `rpc_failover` | `on` | Auto-fallback when primary RPC fails |
| `rpc_fallbacks` | (none) | Comma-separated backup RPC URLs |

Examples:

```bash
flash config set rpc_url https://your-rpc.com
flash config set rpc_fallbacks https://backup-1.com,https://backup-2.com
flash config set rpc_failover off
flash config set default_slippage_bps 50
flash config set priority_fee 200000
```

### `flash price` — oracle prices

```bash
flash price SOL
flash price BTC
flash price SOL --watch    # live updates every 5s (Ctrl+C to stop)
```

Pyth feeds are **mainnet only** — devnet shows stale/zero prices.

### `flash perps` — perpetual trading

| Command | Purpose |
|---------|---------|
| `flash perps markets` | List all markets |
| `flash perps market <SYMBOL>` | Market details |
| `flash perps positions` | All open positions with live PnL |
| `flash perps position <PUBKEY>` | Single position details |
| `flash perps portfolio` | Aggregated summary across positions |
| `flash perps open <SYMBOL> long\|short <USD> --leverage N` | Open position (prompts for confirmation) |
| `flash perps close <PUBKEY>` | Close full position |
| `flash perps decrease <PUBKEY> <USD>` | Partial close by USD size |
| `flash perps increase <PUBKEY> <USD>` | Add size |
| `flash perps add-collateral <PUBKEY> <AMT>` | Add collateral (token units, not USD) |
| `flash perps remove-collateral <PUBKEY> <AMT>` | Remove collateral |

Examples:

```bash
flash perps open SOL long 20 --leverage 5
flash perps open BTC short 50 --leverage 3
flash perps close <PUBKEY>
flash perps decrease <PUBKEY> 10
flash perps add-collateral <PUBKEY> 5
```

Every trade shows a preview and requires typing `y` to confirm.

### `flash orders` — limits and triggers

| Command | Purpose |
|---------|---------|
| `flash orders list` | All orders |
| `flash orders limit <SYMBOL> long\|short <USD> --price N --leverage N` | Place limit order |
| `flash orders trigger <POSITION_PUBKEY> --type tp\|sl --price N` | Place TP or SL |
| `flash orders cancel <ORDER_PUBKEY> --type tp\|sl` | Cancel one trigger |
| `flash orders cancel-all <SYMBOL>` | Cancel all triggers for a market |

Examples:

```bash
flash orders limit SOL long 50 --price 120 --leverage 3
flash orders trigger <POSITION_PUBKEY> --type tp --price 200
flash orders trigger <POSITION_PUBKEY> --type sl --price 80
flash orders cancel <ORDER_PUBKEY> --type tp
flash orders cancel-all SOL
```

### `flash earn` — liquidity and FLP staking

| Command | Purpose |
|---------|---------|
| `flash earn pools` | List available pools |
| `flash earn add-liquidity <POOL> USDC <AMT>` | Deposit USDC into pool |
| `flash earn remove-liquidity <POOL> USDC <AMT>` | Withdraw from pool |
| `flash earn stake <POOL> <AMT>` | Stake FLP tokens |
| `flash earn unstake <POOL> <AMT> --instant` | Instant unstake (pays fee) |
| `flash earn claim <POOL>` | Collect staking rewards |

Examples:

```bash
flash earn add-liquidity Crypto.1 USDC 100
flash earn remove-liquidity Crypto.1 USDC 50
flash earn stake Crypto.1 100
flash earn unstake Crypto.1 100 --instant
flash earn claim Crypto.1
```

---

## Operational Notes

- **Minimum collateral >$10** after fees for limit orders, TP, and SL — use **$11–12+** when attaching triggers later.
- **SOL positions use JitoSOL** as underlying on-chain collateral automatically.
- **RPC failover** is on by default; first failover prints a one-time warning.
- **Collateral amounts** for add/remove are in the position's collateral **token** (USDC for shorts, SOL for SOL/SOL longs) — check `flash perps position <PUBKEY>` before submitting.

### Common RPC errors

| Error | Fix |
|-------|-----|
| `401 Unauthorized` | Rotate RPC API key, `flash config set rpc_url <new-url>` |
| `403 Forbidden` | Provider may block `getProgramAccounts` — upgrade plan |
| `429 Too Many Requests` | Use dedicated RPC |
| `Keypair 'X' not found` | `flash keys list` then `flash keys use <name>` |

See also: [OnChainAddresses.md](OnChainAddresses.md) for program and pool pubkeys.
