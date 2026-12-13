# SUBMISSION — Show Me the Use Case: Fiber Network Product Hackathon

- **Hackathon:** Show Me the Use Case: Fiber Network Product Hackathon (Nervos Community Catalyst)
- **Announcement / rules:** https://talk.nervos.org/t/show-me-the-use-case-fiber-network-product-hackathon-announcement/11371
- **Submit on CKBoost:** https://ckboost.netlify.app/campaign/0x279c0e333974713deec12ddb210bb787ae07ae54b884cbc141d26fe9f03ca450
- **Deadline:** Friday 18 Dec 2026, 23:59 UTC (Sat 19 Dec, 00:59 Skopje time). No extensions.
- **Sign-in needed:** a CKB wallet connection on CKBoost (CCC connector: JoyID passkey, or an EVM/BTC wallet such as MetaMask or UniSat). Registration on the campaign is required before submitting. Questions go to the Build on CKB Telegram group.

The CKBoost campaign has two quests: a project-details quest (open now) and a final deliverables quest (opens in the last week). Field values for both are below.

## Quest 1: Project details

| Field | Value |
| --- | --- |
| Project name | Meterline |
| Team name | Pixelcraft |
| Team members | Pixelcraft (solo) |
| Contact email | swbt0r8x@mail.grokbot.com |
| X | @pixelcraftapps |
| One-line summary | Pay tutors, mentors and consultants by the minute: Meterline streams Fiber keysend micropayments while a session runs, so clients pay for exactly the time used. |
| Target users | Independent tutors, language teachers, code mentors and on-call specialists who sell 10–30 minute calls, and the Telegram/Discord communities and small marketplaces that host them. Clients are learners and small teams who want short, cheap expert time. |
| Problem | Short paid calls don't work on card rails: fixed fees and FX spreads take a large share of small payments, payouts take days, clients prepay for hours they don't use, and marketplaces take 15–30% and hold funds in escrow. |
| Market research | Online tutoring and expert-call marketplaces are a large and growing category, with many sessions under 30 minutes. Language exchange and coding-mentor communities already sell short calls informally over chat with manual transfers. Per-minute billing exists in Web2 (expert hotlines, Clarity-style apps), but it depends on card pre-authorisation and platform escrow. A payment channel removes both. |
| User validation | Planned: test with 5 tutors and mentors from online language-exchange and coding-mentor communities during the build week. Ask (1) whether they would accept per-minute pay over prepaid hourly blocks and (2) what rate granularity they want. Early assumption to validate: tutors value instant settlement more than clients value per-minute billing. (Be honest here: fill in real conversations if you have any, or say "not yet validated".) |
| Go-to-market | An embeddable "Pay per minute" button and a Telegram bot that sends a session link, offered free to tutor communities first. Revenue is a 1–2% routing fee from a hosted expert-side node or LSP, or a flat plan for communities. Then expand to creator office hours and metered AI/API access, which use the same primitive. |
| How it uses Fiber | A Fiber WASM node runs in the browser (fiber-js and @fiber-pay/sdk). The client opens one channel as a "tab" (the only on-chain step), and each 15-second tick of the session is paid off-chain with a keysend payment routed over Fiber to the expert's node. A budget cap stops the meter automatically, and every tick produces a receipt with its payment hash. |

## Quest 2: Final deliverables

| Field | Value |
| --- | --- |
| Project summary | Meterline: per-minute payments for expert sessions over Fiber Network. A browser Fiber node opens one channel, then streams keysend micropayments every 15 s while the call runs. Stop any time or hit the budget cap; the client pays for exactly the minutes used and the expert is paid in real time. |
| Hosted product interface | https://meterline-fiber.netlify.app (app: https://meterline-fiber.netlify.app/session/ · demo mode: https://meterline-fiber.netlify.app/session/?demo=1) |
| Code (judges' access) | https://github.com/pixelcraftslab/meterline (public, MIT) |
| Video demonstration | Upload `media/meterline-demo.mp4` (2 min 17 s) to YouTube (unlisted) or attach it, then paste the link here. The video shows the landing page, then a **live Fiber Testnet** run: the browser node starts, the 10,000 CKB faucet balance arrives, a 500 CKB channel opens (sped up 8x), and three real 0.5 CKB keysend payments succeed. It ends with the labelled demo mode. |
| Technical breakdown | See the README sections "How Fiber is used" and "What's live, what's simulated". Stack: Next.js 16 static export on Netlify with COOP/COEP headers for the WASM node; @nervosnetwork/fiber-js 0.10.1; @fiber-pay/sdk 0.3.1; CKB testnet RPC for balance. |
| Fully working vs mocked | Live on Testnet, tested end to end on 13 Dec 2026: browser node, keys, WSS peer connection, faucet-funded balance, 500 CKB channel opened with the Testnet router, three metered keysend payments (0.5 CKB each, Success, 1–2 s latency). Demo mode simulates the node, channel and payments (clearly labelled) for judges without testnet CKB. Not built: expert dashboard, booking, stablecoin pricing. |
| Future roadmap and go-to-market | Expert dashboard with a hosted LSP; stablecoin (RGB++/UDT) pricing; embeddable widget and video-call integration; Telegram bot; mainnet. GTM through tutor and mentor communities with a 1–2% routing fee. |
| Reused code disclosure | The Fiber wrapper files in lib/ come from the official fiber-docs open-channel-payment tutorial example. The product, UI, metering, budget cap, receipts and demo mode are new. |
| AI allowance claim | Optional. Up to $20 can be claimed for AI tooling. Leave blank unless you have a receipt. |

## Before submitting

- [x] A live Testnet session was already run (see media/live-session.png and the video).
- [ ] Upload the video and paste its link.
