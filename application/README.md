# Property offers and live auctions

Follow an offer from a listing through ranking, bidding and contract review. The Next.js project includes a simulated auction, timed bids, a deal room and tests for the API and user interface.

**[Browse the full application](src)**

### Code walkthrough

[Auction interface](src/components/auction) · [Offer ranking](src/app/api/offers/rank/route.ts) · [Regression tests](tests) · [Release checks](.github/gate.py)

### Run the application

Use Node.js 24 and pnpm 10. From this directory run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Run `pnpm build` for a production build.

Open /search and choose a listing to explore the auction and contract screens. Run pnpm test for the application tests. The map, chat and voice integrations need their respective Mapbox, OpenAI or Ollama, Deepgram and ElevenLabs configuration.

### Public edition

This source comes from Eager-Tech’s Properties-Agents project. The property fixtures use replacement addresses and identities. The sample contract is illustrative. The staging templates under .github use example infrastructure names and are inactive. Client media, private settings, historical commits and internal documents are excluded. System fonts and neutral graphics replace original brand assets. The app is intended for local evaluation.

