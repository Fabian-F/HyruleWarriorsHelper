# Hyrule Warriors Helper

A companion for Hyrule Warriors: Definitive Edition. Look up missions, rewards and
farming locations, plan My Fairy training and track progress in your browser.

## Run locally

Use Node.js 24 and npm. From the project root, run

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200).

## Update game data

Edit the source files in [src/data](src/data). For example, to correct a reward
on Koholint Island, open [koholint-island-map.ts](src/data/maps/koholint-island/koholint-island-map.ts),
find the tile by its `id` and update its `rewards`. Legend Mode missions are in
[missions.ts](src/data/legend/missions.ts). Images are stored in [public](public).

Keep IDs stable so existing progress still works. If a saved progress key must
change, add the old and new keys to [key-migrations.ts](src/data/progress/key-migrations.ts).

To rebuild derived data, install Python 3 with Pillow and WebP support.
The generator calls `python3` from your PATH. Then run

```sh
npm run generate:data
```

This regenerates map tile IDs, map summaries and preview images, character
reward locations and the progress catalog. It then validates the data and
prints any warnings. Review the generated changes alongside your source edits.

To check the data without rewriting files, run

```sh
npm run validate:data -- --warnings
```

## Checks and build

```sh
npm run spellcheck
npm test -- --watch=false
npm run build
```
