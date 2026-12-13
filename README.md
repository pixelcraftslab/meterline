# Meterline

**Pay for expert time by the minute, over Fiber Network.**

Live app: https://meterline-fiber.netlify.app · App: https://meterline-fiber.netlify.app/session/ · Demo video: [media/meterline-demo.mp4](media/meterline-demo.mp4)

Meterline lets a client pay a tutor, mentor or consultant while a call is running. A Fiber node runs in the client's browser. The client opens one payment channel (their "tab"), and during the session Meterline sends a small keysend payment every 15 seconds for the time just used. When the client ends the session, or the budget cap is hit, payments stop. The client has paid for exactly the minutes used, and the expert was paid as the call went on.

![Live Testnet session](media/live-session.png)

## The problem

- Short paid calls (a 15-minute code review, a 20-minute language practice) cost too much to run on card rails. Fixed fees and FX spreads take a large share of small payments, and payouts can take days.
- Clients don't like prepaying for an hour that ends after 20 minutes. Experts don't like no-shows and chargebacks.
- Marketplaces fix this by taking a 15–30% cut and holding funds in escrow.

## Who it's for

Independent tutors, language teachers, code mentors and on-call specialists who sell short sessions, especially in regions where card payouts are slow or expensive. Also the communities, Discord or Telegram groups and small marketplaces that host them and want a pay-as-you-go option without building billing.

## How Fiber is used

| Step | Fiber / CKB call | On-chain? |
| --- | --- | --- |
| Start wallet node | `@nervosnetwork/fiber-js` WASM node via `@fiber-pay/sdk` `FiberBrowserNode.start()` | no |
| Connect | `connectPeer` to the public Fiber Testnet router over WSS | no |
| Fund | Funding address from `default_funding_lock_script`; balance via CKB RPC `get_cells_capacity` | yes (faucet) |
| Open a tab | `openChannel` with the router (500 CKB default) | yes, once |
| Run the meter | `sendPayment({ keysend: true, target_pubkey })` every 15 s, then `waitForPayment` | **no**, off-chain |
| Receipt | Payment hash, amount, latency and status per tick | no |

Keysend is routed over the Fiber network, so the expert only needs a reachable Fiber node. In the demo the public Testnet router stands in for the expert. You can paste any expert node pubkey in Session settings.

## What's live, what's simulated

- **Live (real Fiber Testnet):** the browser WASM node, local key generation, the WSS peer connection to the Testnet router, the funding address and balance, channel opening, and keysend payments. This was tested end to end on the deployed site on 13 Dec 2026: faucet funding (10,000 testnet CKB), a 500 CKB channel opened with the Testnet router (about 55 s to CHANNEL_READY), then three metered keysend payments of 0.5 CKB each, all `Success`, at 1.1–2.1 s latency. See `media/live-session.png` and the demo video.
- **Demo mode (`/session/?demo=1`):** the same UI and meter logic with simulated node, channel and payment results, so judges can see a full session without testnet CKB. It is clearly labelled in the app. Demo payment hashes are random.
- **Not built yet:** an expert-side dashboard and node, session booking and scheduling, and stablecoin (RGB++/UDT) pricing.

## Run it locally

```bash
npm install
npm run build        # static export to ./out
npx serve out        # COOP/COEP headers are needed; on Netlify they come from public/_headers
```

To use live mode, open `/session/`, click **Start wallet node**, copy the funding address, get testnet CKB from https://faucet.nervos.org, then **Open tab** and **Start session**.

The browser node needs cross-origin isolation (`SharedArrayBuffer`). `public/_headers` sets `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.

## Business model and go-to-market

- **Pricing:** a 1–2% take on metered volume, charged as a routing fee by an expert-side Meterline node, or a flat monthly plan for communities that embed the meter.
- **First users:** online language-exchange and coding-mentor communities on Telegram and Discord, where people already sell 15–30 minute calls informally. Ship an embeddable "Pay per minute" button and a Telegram bot that opens a session link.
- **Expansion:** office hours for creators, on-call expert hotlines, and metered AI or API access, which uses the same streaming primitive.

## Roadmap

1. Expert dashboard: earnings in real time and a hosted LSP option so experts don't need to run a node.
2. Stablecoin pricing over Fiber (RGB++ / UDT channels) so rates are in USD.
3. Embeddable widget and video-call integration, so the meter starts and stops with the call.
4. Mainnet launch with a hosted LSP.

## Credits and reuse

The Fiber node wrapper files in `lib/` (`fiber.ts`, `fiber-testnet-runtime.ts`, `browser-node-session.ts`, `channel.ts`, `payment.ts`, `balance.ts`, `amounts.ts`, `multi-hop-progress.ts`, `fiber-payment-balance.ts`) come from the official Fiber interactive tutorial example (`nervosnetwork/fiber-docs`, `examples/tutorials/open-channel-payment`). The product, UI, metering logic, budget cap, receipts and demo mode are new work for this hackathon.

The tutorial-derived files in `lib/` belong to their original authors and are included as the tutorial intends (copy or download a runnable project). The MIT license covers Pixelcraft's own code.

Built by Pixelcraft · MIT License
