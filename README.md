# Property offers and live auctions

Follow an offer from a listing through ranking, bidding and contract review. The Next.js project includes a simulated auction, timed bids, a deal room and tests for the API and user interface.

**[Browse the full application](application/src)** · [Setup and configuration](application/README.md) · [Standalone demo](#standalone-demo)

### Code walkthrough

[Auction interface](application/src/components/auction) · [Offer ranking](application/src/app/api/offers/rank/route.ts) · [Regression tests](application/tests) · [Release checks](application/.github/gate.py)

### Run the application

Use Node.js 24 and pnpm 10. From the repository root run:

```sh
cd application
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Run `pnpm build` for a production build.

Open /search and choose a listing to explore the auction and contract screens. Run pnpm test for the application tests. The map, chat and voice integrations need their respective Mapbox, OpenAI or Ollama, Deepgram and ElevenLabs configuration.

### Public edition

This source comes from Eager-Tech’s Properties-Agents project. The property fixtures use replacement addresses and identities. The sample contract is illustrative. The staging templates under .github use example infrastructure names and are inactive. Client media, private settings, historical commits and internal documents are excluded. System fonts and neutral graphics replace original brand assets. The app is intended for local evaluation.

## Standalone demo


Explore how a property offer summary handles repeated evidence and outstanding conditions.

**[Download the standalone demo](https://raw.githubusercontent.com/somin-s/property-offer-scoring/main/index.html)** · [TypeScript source](model.ts) · [Tests](model.test.mjs)

Save the linked file as `index.html` and open it in a browser. Alternatively, download the repository ZIP and open `index.html`. Everything runs locally using synthetic examples.

## Standalone sample source

[appendBid.ts](src/appendBid.ts) · [bidTimers.ts](src/bidTimers.ts) · [types.ts](src/types.ts)

These client-side auction utilities come from the original application with local type imports. A delayed bid uses the latest visible high bid. Closing an auction cancels pending timers. A production server must validate bid amounts, ordering and closing time.

## What to try

Select all four evidence items, then clear the outstanding condition. The total changes from 90 to 100. The tests also simulate duplicate evidence arriving from two sources.

## Engineering notes

This TypeScript module retains the original badge deduplication and scoring logic. The example is a deterministic checklist for a property demo. It makes no lending decisions and calls no AI service.

This standalone demo is a selected, sanitised example from Eager-Tech’s Properties-Agents project. The public edition has a new standalone interface. It omits the private application, deployment history, assets and live service connections.

## Standalone sample development

With Node.js 24 or later, run:

```sh
npm test
npm run build
```

Edit `model.ts` for the domain logic and `view.html` for the browser controls. The build embeds the model in `index.html`. No install or API key is required.
