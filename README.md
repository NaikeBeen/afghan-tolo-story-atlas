# Afghan Tolo Trading Company

Company website and pharmaceutical catalog, available in English, Dari and Pashto.

## Development

Install Bun to run the project locally.

```sh
bun install
bun run dev
```

## Checks

```sh
bun run test --maxWorkers=2
bun run build
```

## Technology

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Product photo preparation

Product photos are prepared locally, not regenerated on page visits. Original photos stay unchanged.

```sh
python3 -m pip install -r scripts/photo-requirements.txt
python3 scripts/prepare-product-photo.py source.jpg src/assets/product-studio.jpg
```

For a busy background, use `--crop LEFT TOP RIGHT BOTTOM` with a tight package-only crop. Import the finished local photo in the catalog and set `imageStage` to `"photo"`.
