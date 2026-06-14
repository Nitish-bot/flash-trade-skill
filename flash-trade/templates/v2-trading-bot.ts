/**
 * Flash Trade v2 Trading Bot Template (TypeScript + Bun)
 *
 * Minimal skeleton: read prices, snapshot owner state, stream live basket updates.
 * Extend the strategy hook (`onBasketUpdate`) with your own open/close logic.
 *
 * REQUIRES the cloned flash-v2 SDK — NOT on npm:
 *   git clone https://github.com/flash-trade/examples-v2
 *   Depend via Bun workspace:* (inside monorepo) or file: (external project).
 *
 * See SdkV2.md "Appendix A — Clone & Install Path" in this skill for setup.
 *
 * Usage (inside examples-v2 or a project with flash-v2 linked):
 *   OWNER=<wallet-pubkey> bun run v2-trading-bot.ts
 *
 * For real trading, add signAndSend() calls — trading txs → network.erRpc,
 * setup/withdraw txs → network.baseRpc. Read Gotchas.md before submitting.
 */

import { Keypair } from "@solana/web3.js";
import { readFileSync } from "node:fs";
import {
  FlashV2Client,
  subscribeOwner,
  signAndSend,
  RECOMMENDED_MIN_COLLATERAL_USD,
  type OwnerStream,
} from "flash-v2";

// ─── Configuration ───────────────────────────────────────────────────────────

const OWNER = process.env.OWNER ?? "";
const MARKET = process.env.MARKET ?? "SOL";
const KEYPAIR_PATH = process.env.KEYPAIR_PATH; // optional — only for --submit flows

const flash = new FlashV2Client(); // mainnet defaults; see resolveNetwork() / MAINNET in SdkV2.md

function loadKeypair(): Keypair | undefined {
  if (!KEYPAIR_PATH) return undefined;
  const secret = Uint8Array.from(JSON.parse(readFileSync(KEYPAIR_PATH, "utf8")));
  return Keypair.fromSecretKey(secret);
}

// ─── Strategy hook ───────────────────────────────────────────────────────────

function onBasketUpdate(
  positions: Array<{ marketSymbol: string; sideUi: string; pnlWithFeeUsdUi: string }>,
  source: "basket" | "metrics" | "poll",
): void {
  console.log(
    `[${source}] ${positions.length} position(s):`,
    positions.map((p) => `${p.marketSymbol} ${p.sideUi} PnL $${p.pnlWithFeeUsdUi}`).join(" · ") || "(flat)",
  );
  // TODO: your strategy — e.g. compare mark to threshold, call flash.openPosition(), signAndSend(flash.network.erRpc, tx, keypair)
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  // 1) Read — no wallet needed
  const health = await flash.health();
  console.log("v2 API:", health.status, "| pools:", health.accounts.pools);

  const mark = await flash.price(MARKET);
  console.log(`${MARKET} = $${mark.priceUi}`);

  // 2) Quote — omit owner for preview-only (no transaction built)
  const quote = await flash.openPosition({
    inputTokenSymbol: "USDC",
    outputTokenSymbol: MARKET,
    inputAmountUi: RECOMMENDED_MIN_COLLATERAL_USD,
    leverage: 5,
    tradeType: "LONG",
  });
  console.log(
    `5x LONG preview: entry $${quote.newEntryPrice}, fee $${quote.entryFee}, liq $${quote.newLiquidationPrice}`,
  );

  if (!OWNER) {
    console.log("\nSet OWNER=<wallet pubkey> to stream live basket state.");
    console.log("Set KEYPAIR_PATH=<keypair.json> when you add signAndSend trading.");
    return;
  }

  // 3) One-shot snapshot (REST)
  const snapshot = await flash.owner(OWNER);
  const initial = Object.values(snapshot.positionMetrics ?? {});
  onBasketUpdate(initial, "poll");

  // 4) Live stream — merges basket + metrics frames correctly
  const stream: OwnerStream = subscribeOwner({
    owner: OWNER,
    updateIntervalMs: 2000,
    onUpdate: (snap, source) => {
      const positions = Object.values(snap.positionMetrics ?? {});
      onBasketUpdate(positions, source);
    },
    onStatus: (status, detail) => {
      if (detail) console.log(`WS ${status}: ${detail}`);
    },
  });

  // Example: submit a built tx (uncomment when KEYPAIR_PATH is set)
  // const keypair = loadKeypair();
  // const built = await flash.openPosition({ ... , owner: OWNER });
  // if (keypair && built.transactionBase64) {
  //   const { signature, confirmMs } = await signAndSend(flash.network.erRpc, built.transactionBase64, keypair);
  //   console.log(`confirmed on ER in ${confirmMs}ms → ${signature}`);
  // }

  process.on("SIGINT", () => {
    stream.close();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
