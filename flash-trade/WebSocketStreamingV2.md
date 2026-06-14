# WebSocket Streaming (v2)

> **API generation:** v2 Builder API. WebSocket path: `GET /v2/owner/{owner}/ws`. For v1 streaming (`GET /owner/{owner}/ws` with separate `positions` / `orders` frames), see [WebSocketStreaming.md](WebSocketStreaming.md).

Real-time streaming of a wallet's entire v2 trading state — positions and orders — as a single **basket snapshot**. Unlike v1 (which streams separate `positions` and `orders` arrays), v2 ships raw basket bytes plus precomputed per-market metrics. Decode `basketData` with the v2 client SDK.

**Before implementing:** [Gotchas.md](Gotchas.md) (WS frame merge, connection limits). SDK: [SdkV2.md](SdkV2.md#appendix-a--clone--install-path).

There are two ways to read the snapshot:

- **One-shot HTTP:** `GET /v2/owner/{owner}` — initial loads or environments that cannot hold a WebSocket.
- **Live WebSocket:** `GET /v2/owner/{owner}/ws` — live source of truth.

---

## 1. WebSocket Endpoint

### Connection

```
GET /v2/owner/{owner}/ws
```

**URL construction:** Replace the `http(s)://` scheme of the Builder API endpoint with `ws(s)://`, then append the path.

```
wss://flashapi.trade/v2/owner/bRXn4PPnUCLKP3kdHbX6FFQFpw2AhFzBVMgo4ZaWvtfb/ws?updateIntervalMs=1000
```

The server responds with HTTP `101 Switching Protocols` to upgrade the connection.

### Path Parameters

| Parameter | Type   | Required | Description                              |
|-----------|--------|----------|------------------------------------------|
| `owner`   | string | Yes      | Owner wallet public key (base58-encoded) |

### Query Parameters

| Parameter          | Type | Required | Default | Description                                                      |
|--------------------|------|----------|---------|------------------------------------------------------------------|
| `updateIntervalMs` | u64  | No       | `1000`  | Metrics recompute interval (ms). Clamped to `[100, 10000]`. When multiple connections share an owner, the server uses the **MIN** `updateIntervalMs` across that owner's active connections. |

---

## 2. Message Protocol

The server sends two JSON message types, distinguished by the `type` field:

| `type`     | When sent                                                                 | Contents                                      |
|------------|---------------------------------------------------------------------------|-----------------------------------------------|
| `"basket"` | On connect (after first computed snapshot), then on every on-chain basket account change (gRPC-driven) | Full snapshot: raw basket bytes + `positionMetrics` + `orderMetrics` |
| `"metrics"` | On every oracle tick at `updateIntervalMs`                               | **Positions only** — per-market `positionMetrics`; **no orders**, no basket bytes |

> **Critical:** `metrics` frames refresh PnL, leverage, and liquidation without re-shipping basket bytes or order metrics. You must **merge** `metrics` into the last `basket` snapshot — never replace your full state with a `metrics`-only frame.

### `basket` — full snapshot

```json
{
  "type": "basket",
  "data": {
    "owner": "bRXn4PPnUCLKP3kdHbX6FFQFpw2AhFzBVMgo4ZaWvtfb",
    "basketPubkey": "…",
    "basketData": "base64-encoded-raw-basket-bytes…",
    "positionMetrics": { "<marketPubkey>": { /* MbPositionMetricsDto */ } },
    "orderMetrics": { "<marketPubkey>": { /* MbOrderMetricsDto */ } }
  }
}
```

### `metrics` — positions-only tick

```json
{
  "type": "metrics",
  "data": { "<marketPubkey>": { /* MbPositionMetricsDto */ } }
}
```

> **Decoding the basket.** `basketData` is the raw on-chain basket account (base64). Decode it with the v2 client SDK to get native `PositionMeta[]` / `OrderMeta[]`. The `positionMetrics` / `orderMetrics` maps provide UI-ready strings so you do not have to recompute PnL, leverage, or price formatting.

### Snapshot Payload (`MbBasketSnapshotDto`)

| Field             | Type                        | Description                                                                 |
|-------------------|-----------------------------|-----------------------------------------------------------------------------|
| `owner`           | string                      | Owner wallet pubkey                                                         |
| `basketPubkey`    | string?                     | Basket PDA (derived from owner)                                             |
| `basketData`      | string?                     | Base64 raw basket bytes. `null` if the basket has not been ingested yet     |
| `positionMetrics` | map\<marketPubkey, metrics> | Per-position derived metrics; only active-pool positions with non-zero size |
| `orderMetrics`    | map\<marketPubkey, orders>  | Per-market order metrics; only markets with a non-empty limit/TP/SL slot    |

---

## 3. Merge Strategy (`subscribeOwner`)

The recommended client pattern is **`subscribeOwner()`** from `packages/flash-v2/src/owner-stream.ts`:

1. **First `basket` frame** establishes base state (`basketData`, `positionMetrics`, `orderMetrics`).
2. **`metrics` frames** fold updated position numbers into that base — refresh only keys already present in the last basket's `positionMetrics`; do not introduce positions the basket has not established (guards against stale metrics resurrecting just-closed positions).
3. **Reconnect:** exponential backoff (1s → 2s → 4s) for up to 3 attempts.
4. **Fallback:** after 3 failed reconnects, poll `GET /v2/owner/{owner}` every **5 seconds** and retry the WebSocket every **30 seconds**.

```typescript
import { subscribeOwner } from "flash-v2"; // unpublished — see SdkV2.md

const stream = subscribeOwner({
  owner,
  updateIntervalMs: 1000,
  onUpdate: (snapshot, source) => {
    // source: "basket" | "metrics" | "poll"
    render(snapshot.positionMetrics, snapshot.orderMetrics, source);
  },
  onStatus: (status, detail) => console.log(status, detail),
});

// later: stream.close()
```

See [Gotchas.md](Gotchas.md) gotcha **#7** (WS frame merge) and **#8** (connection limits / shared `updateIntervalMs`).

---

## 4. Connection Limits & Keepalive

Shared with the v1 API.

| Limit                 | Value    | Error on exceed |
|-----------------------|----------|-----------------|
| Per-owner connections | **5**    | HTTP **429** — `"per-owner connection limit reached"` |
| Global connections    | **10,000** | HTTP **503** — `"global connection limit reached"` |

Limits are checked **before** the WebSocket upgrade. When an owner has multiple connections, effective `updateIntervalMs` = **MIN** across that owner's connections (each clamped to `[100, 10000]`).

### Server Keepalive

- **Ping interval:** Every **30 seconds**, the server sends a WebSocket `Ping` frame.
- **Pong timeout:** If the client does not respond with a `Pong` within **10 seconds**, the server sends a `Close` frame and terminates the connection.
- Standard WebSocket clients (browsers, `tokio-tungstenite`, `websockets` for Python) respond to Ping automatically. No client-side code needed for Pong unless you use a low-level library.

### Connection Behavior

- On connect, the server waits for the first computed snapshot, then sends one full `basket` message — guaranteeing the client has basket bytes before any `metrics`-only ticks arrive.
- `basket` messages are re-sent whenever the basket account changes on-chain.
- `metrics` messages are sent on the oracle-tick cadence (`updateIntervalMs`).
- The client does not need to send any messages after connecting.

---

## 5. Recommended Pattern

| Rule | Rationale |
|------|-----------|
| **One `subscribeOwner()` per owner per app** | Hard limit of 5 connections per owner (429 on excess). Share state across tabs/components. |
| **Merge `metrics` into last `basket`** | Orders and basket bytes only update on `basket` frames. Treating `metrics` as a full snapshot leaves orders stale. |
| **5s poll fallback on WS failure** | `subscribeOwner()` polls `GET /v2/owner/{owner}` every 5s after reconnect exhaustion; retries WS every 30s. |
| **Default `updateIntervalMs: 1000`** | Good balance of PnL refresh vs bandwidth. Server clamps to `[100, 10000]`. |

---

## 6. Client Example (TypeScript)

```typescript
const owner = "bRXn4PPnUCLKP3kdHbX6FFQFpw2AhFzBVMgo4ZaWvtfb";
const wsUrl = `wss://flashapi.trade/v2/owner/${owner}/ws?updateIntervalMs=1000`;

let latestBasket: {
  basketData: Uint8Array | null;
  positionMetrics: Record<string, unknown>;
  orderMetrics: Record<string, unknown>;
} | null = null;

const ws = new WebSocket(wsUrl);

ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);

  if (msg.type === "basket") {
    latestBasket = {
      basketData: msg.data.basketData
        ? Uint8Array.from(atob(msg.data.basketData), (c) => c.charCodeAt(0))
        : null,
      positionMetrics: msg.data.positionMetrics ?? {},
      orderMetrics: msg.data.orderMetrics ?? {},
    };
    // Decode basketData with v2 SDK → PositionMeta[] / OrderMeta[]
    render(latestBasket.positionMetrics, latestBasket.orderMetrics);
  } else if (msg.type === "metrics" && latestBasket) {
    // Fold metrics into last basket — do NOT drop orderMetrics
    const live = latestBasket.positionMetrics;
    const refreshed: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(live)) {
      refreshed[key] = msg.data[key] ?? value;
    }
    latestBasket = { ...latestBasket, positionMetrics: refreshed };
    render(latestBasket.positionMetrics, latestBasket.orderMetrics);
  }
};
```

For production use, prefer `subscribeOwner()` (reconnect + poll fallback built in). See [SdkV2.md](SdkV2.md).

---

## 7. HTTP Error Responses

| Status | Condition                              | Body                                          |
|--------|----------------------------------------|-----------------------------------------------|
| `429`  | Per-owner connection limit reached (5) | `"per-owner connection limit reached"`         |
| `503`  | Global connection limit reached (10k)  | `"global connection limit reached"`            |
