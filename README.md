# PayPerRead — Fiber micropayments for creators

Sell a single article for 0.5 CKB instead of forcing a subscription.
Card rails cannot do this: the ~$0.30 fixed fee exceeds the price of a
$0.05 article. PayPerRead puts a Fiber Network payment channel behind
every article — readers top up once, then unlock stories in under a
second, writers keep 95%, and settlement finalises on CKB.

**Live demo:** https://sdwous.github.io/payperread-fiber/

## How it works
- `index.html` — hosted creator/reader interface (paywall, ledger, log)
- `fiber-client.js` — Fiber client. Live mode calls JSON-RPC
  `new_invoice` / `get_invoice` against a local Fiber node (`fnn`,
  default `http://127.0.0.1:8227`, currency `Fibt` testnet) and walks
  the invoice state machine Open -> Received -> Paid before unlocking.
- Demo mode (default on the hosted page) simulates the same state
  machine in-browser so the flow is fully clickable without a node.
  This is declared honestly: live settlement needs your own `fnn`
  testnet node, an open channel, and testnet CKB from the Pudge faucet.

## Run locally
Open `index.html`, or serve the folder: `python3 -m http.server`
For live mode, start `fnn` on testnet, open a channel, switch the
mode selector to "Live testnet (local fnn)".

## Roadmap
One-script-tag embed for blogs/newsletters, stablecoin (RUSD) pricing,
creator referral split, LSP liquidity partnership for instant onboarding.

Built for the Fiber Network Product Hackathon ("Show Me the Use Case").
MIT licensed.
