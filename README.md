# Offer checklist

Explore how a property offer summary handles repeated evidence and outstanding conditions.

**[Download the standalone demo](https://raw.githubusercontent.com/somin-s/property-offer-scoring/main/index.html)** · [TypeScript source](model.ts) · [Tests](model.test.mjs)

Save the linked file as `index.html` and open it in a browser. Alternatively, download the repository ZIP and open `index.html`. Everything runs locally using synthetic examples.

## What to try

Select all four evidence items, then clear the outstanding condition. The total changes from 90 to 100. The tests also simulate duplicate evidence arriving from two sources.

## Engineering notes

This TypeScript module retains the original badge deduplication and scoring logic. The example is a deterministic checklist for a property demo. It makes no lending decisions and calls no AI service.

This is a selected, sanitised example from Eager-Tech’s Properties-Agents project. The public edition has a new standalone interface. It omits the private application, deployment history, assets and live service connections.

## Development

With Node.js 24 or later, run:

```sh
npm test
npm run build
```

Edit `model.ts` for the domain logic and `view.html` for the browser controls. The build embeds the model in `index.html`. No install or API key is required.
