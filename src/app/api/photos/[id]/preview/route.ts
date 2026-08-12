import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { getWeddingAlbum } from "@/data/albums";
import { getWeddingPhoto } from "@/data/wedding-photos";
import { getPrivatePreviewUrl } from "@/lib/r2";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function getLocalPreviewRoot() {
  const configuredRoot = process.env.WEDDING_PREVIEWS_ROOT;
  if (configuredRoot) return path.resolve(configuredRoot);
  if (process.env.NODE_ENV !== "production") return path.join(homedir(), "wedding-previews");
  return null;
}

async function getLocalPreview(id: string) {
  const root = getLocalPreviewRoot();
  const photo = getWeddingPhoto(id);
  if (!root || !photo) return null;

  const album = getWeddingAlbum(photo.album);
  if (!album) return null;

  const filePath = path.resolve(root, album.localDirectory, photo.filename);
  if (!filePath.startsWith(`${root}${path.sep}`)) return null;

  try {
    const file = await stat(/*turbopackIgnore: true*/ filePath);
    return file.isFile() ? { filePath, size: file.size, modifiedAt: file.mtime } : null;
  } catch {
    return null;
  }
}

function localHeaders(size: number, modifiedAt: Date) {
  return new Headers({
    "Cache-Control": "private, max-age=3600",
    "Content-Length": String(size),
    "Content-Type": "image/jpeg",
    "Last-Modified": modifiedAt.toUTCString(),
    "X-Content-Type-Options": "nosniff",
  });
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const photo = getWeddingPhoto(id);
  if (!photo) return new Response("Photo not found", { status: 404 });

  const localPhoto = await getLocalPreview(id);
  if (localPhoto) {
    const stream = createReadStream(/*turbopackIgnore: true*/ localPhoto.filePath);
    return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, {
      headers: localHeaders(localPhoto.size, localPhoto.modifiedAt),
    });
  }

  const signedUrl = await getPrivatePreviewUrl(photo.storageKey);
  if (!signedUrl) {
    return new Response("Preview storage is not configured", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return new Response(null, {
    status: 307,
    headers: {
      "Cache-Control": "private, no-store",
      Location: signedUrl,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function HEAD(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const photo = getWeddingPhoto(id);
  if (!photo) return new Response(null, { status: 404 });

  const localPhoto = await getLocalPreview(id);
  if (localPhoto) {
    return new Response(null, { headers: localHeaders(localPhoto.size, localPhoto.modifiedAt) });
  }

  const signedUrl = await getPrivatePreviewUrl(photo.storageKey);
  if (!signedUrl) return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });

  return new Response(null, {
    status: 307,
    headers: { "Cache-Control": "private, no-store", Location: signedUrl },
  });
}
