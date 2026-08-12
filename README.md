# Elizabeth & Ryan’s wedding album

A Next.js photo album designed to continue the visual language of the main wedding site. It includes all 212 wedding-preview photographs, eight editorial albums, a Portraits parent collection, a masonry-style gallery, keyboard-accessible lightbox controls, and private Cloudflare R2 delivery.

## Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

Local development reads the wedding images from `~/wedding-previews`. Set `WEDDING_PREVIEWS_ROOT` if that directory moves. The files stay outside the repository.

## Project shape

- `src/data/wedding-photos.generated.json` is the generated 212-photo manifest.
- `src/data/albums.ts` defines the editorial album hierarchy.
- `src/components/album-browser.tsx` owns album and Portraits filtering.
- `src/components/photo-gallery.tsx` owns gallery and lightbox behavior.
- `src/app/api/photos/[id]/preview/route.ts` reads local previews in development and private R2 objects in production.
- `private/originals/` contains ignored, full-resolution development originals.
- `src/app/api/photos/[id]/download/route.ts` streams individual originals as attachments and supports resumable byte-range requests.
- `DESIGN_DECISIONS.md` records the recommended production architecture and remaining choices.

## Image downloads

The lightbox includes an individual **Download full-size image** action. For the wedding collection, it returns the untouched 4K–6K JPEG from the current preview delivery—not Next.js’s optimized display image. The endpoint is deliberately separate so it can point to photographer originals after those are uploaded without changing the gallery UI.

Native browser **Save Image As** saves the optimized `<img>` resource. The explicit download action is the reliable way to retrieve the full-size stored file without forcing every lightbox view to load it.

For local development, place originals in `private/originals/`. To keep them elsewhere, set an absolute path:

```bash
FULL_RESOLUTION_IMAGE_ROOT=/path/to/private/originals npm run dev
```

The private folder is ignored by git. When true photographer originals are added, keep them in a separate `wedding-2026/originals/` R2 prefix and update the server manifest rather than exposing them as gallery sources.

## Generate the wedding manifest

The generator reads dimensions and capture times with ExifTool, then applies one global numeric order from the photographer filenames. Individual and combined collections preserve that same sequence while filtering by album.

```bash
npm run manifest:generate
```

It fails on missing dimensions or duplicate public IDs. Install ExifTool with `brew install exiftool` if needed.

## Production R2 configuration

Copy `.env.example` to your deployment’s secret configuration and set:

```text
R2_BUCKET=wedding-photos
R2_ENDPOINT=https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
```

Never commit those credentials. The server signs short-lived object URLs; clients never receive the permanent R2 secret.

## Before importing photographer originals

Do not copy 1,000 full-resolution files into `public/` or the git repository. Upload them to the separate R2 originals prefix, extend the manifest with their keys, and keep responsive display delivery independent from downloads.

## Upload the wedding previews to R2

The upload scripts preserve the photographer filenames while mapping the local albums to normalized R2 prefixes. Family, Wedding Party, and Us are nested under `portraits/`.

The uploader defaults to a non-destructive dry run:

```bash
scripts/upload-wedding-previews.sh wedding-r2 YOUR_BUCKET
```

After reviewing the output, perform the copy and verify it:

```bash
scripts/upload-wedding-previews.sh wedding-r2 YOUR_BUCKET --upload
scripts/verify-wedding-previews-r2.sh wedding-r2 YOUR_BUCKET
```

The scripts include only `.jpg`/`.JPG` files, ignore `.DS_Store`, do not delete remote objects, and use checksums during copying and verification.
