#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const sourceRoot = path.resolve(
  process.env.WEDDING_PREVIEWS_ROOT || path.join(homedir(), "wedding-previews"),
);
const outputPath = path.join(projectRoot, "src", "data", "wedding-photos.generated.json");
const storageRoot = "wedding-2026/previews";

const albums = [
  { slug: "details", localDirectory: "Details", storagePrefix: "details" },
  { slug: "getting-ready", localDirectory: "Getting Ready", storagePrefix: "getting-ready" },
  { slug: "ceremony", localDirectory: "Ceremony", storagePrefix: "ceremony" },
  { slug: "family", localDirectory: "Family", storagePrefix: "portraits/family" },
  { slug: "wedding-party", localDirectory: "Wedding Party", storagePrefix: "portraits/wedding-party" },
  { slug: "us", localDirectory: "Us", storagePrefix: "portraits/us" },
  { slug: "reception", localDirectory: "Reception", storagePrefix: "reception" },
  { slug: "exit", localDirectory: "Exit", storagePrefix: "exit" },
];

function normalizeCapturedAt(value) {
  if (!value) return null;
  const match = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}:\d{2}:\d{2})$/.exec(value);
  return match ? `${match[1]}-${match[2]}-${match[3]}T${match[4]}` : value;
}

function photographerSequence(filename) {
  const match = /-(\d+)\.[^.]+$/.exec(filename);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

if (!existsSync(sourceRoot)) {
  throw new Error(`Wedding preview directory not found: ${sourceRoot}`);
}

const records = [];
const ids = new Set();

for (const album of albums) {
  const albumPath = path.join(sourceRoot, album.localDirectory);
  if (!existsSync(albumPath)) throw new Error(`Missing album directory: ${albumPath}`);

  const filenames = readdirSync(albumPath)
    .filter((filename) => /\.jpe?g$/i.test(filename))
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));

  const sourceFiles = filenames.map((filename) => path.join(albumPath, filename));
  const metadata = JSON.parse(
    execFileSync(
      "exiftool",
      ["-json", "-n", "-FileName", "-ImageWidth", "-ImageHeight", "-DateTimeOriginal", "-CreateDate", ...sourceFiles],
      { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 },
    ),
  );

  const albumRecords = metadata.map((item) => {
    const filename = item.FileName;
    const id = path.parse(filename).name.toLowerCase();
    const width = Number(item.ImageWidth);
    const height = Number(item.ImageHeight);
    const capturedAt = normalizeCapturedAt(item.DateTimeOriginal || item.CreateDate);

    if (ids.has(id)) throw new Error(`Duplicate public photo ID: ${id}`);
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0) {
      throw new Error(`Missing image dimensions: ${path.join(albumPath, filename)}`);
    }

    ids.add(id);
    return {
      id,
      filename,
      album: album.slug,
      storageKey: `${storageRoot}/${album.storagePrefix}/${filename}`,
      width,
      height,
      capturedAt,
      byteSize: statSync(path.join(albumPath, filename)).size,
      sequence: photographerSequence(filename),
    };
  });

  records.push(...albumRecords);
}

records.sort(
  (left, right) =>
    left.sequence - right.sequence || left.filename.localeCompare(right.filename),
);

const albumPositions = new Map();
const orderedRecords = records.map((record) => {
  const albumPosition = (albumPositions.get(record.album) || 0) + 1;
  albumPositions.set(record.album, albumPosition);
  return { ...record, albumPosition };
});

writeFileSync(outputPath, `${JSON.stringify(orderedRecords, null, 2)}\n`);

console.log(`Wrote ${orderedRecords.length} photographs to ${path.relative(projectRoot, outputPath)}`);
for (const album of albums) {
  console.log(`${album.localDirectory}: ${orderedRecords.filter((photo) => photo.album === album.slug).length}`);
}
