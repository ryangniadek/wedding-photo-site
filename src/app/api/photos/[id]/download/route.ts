import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { getWeddingAlbum } from "@/data/albums";
import { getDownloadablePhoto } from "@/data/photo-downloads";
import { getWeddingPhoto } from "@/data/wedding-photos";
import { getPrivateDownloadUrl } from "@/lib/r2";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type ByteRange = { start: number; end: number };
type DownloadPhoto = { downloadName: string; contentType: string };
type LocalDownload = {
  kind: "local";
  photo: DownloadPhoto;
  filePath: string;
  size: number;
  range: ByteRange | null | "invalid";
};
type R2Download = {
  kind: "r2";
  photo: DownloadPhoto;
  storageKey: string;
};

function getOriginalRoot() {
  return path.resolve(
    /*turbopackIgnore: true*/
    process.env.FULL_RESOLUTION_IMAGE_ROOT || path.join(process.cwd(), "private", "originals"),
  );
}

function getWeddingPreviewRoot() {
  const configuredRoot = process.env.WEDDING_PREVIEWS_ROOT;
  if (configuredRoot) return path.resolve(configuredRoot);
  if (process.env.NODE_ENV !== "production") return path.join(homedir(), "wedding-previews");
  return null;
}

function resolveWithinRoot(root: string, ...segments: string[]) {
  const filePath = path.resolve(root, ...segments);
  if (!filePath.startsWith(`${root}${path.sep}`)) throw new Error("Invalid photo path");
  return filePath;
}

function contentDisposition(filename: string) {
  const asciiName = filename.replace(/[^ -~]/g, "_").replace(/["\\]/g, "_");
  return `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

function parseRange(value: string | null, size: number): ByteRange | null | "invalid" {
  if (!value) return null;

  const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return "invalid";

  if (!match[1]) {
    const suffixLength = Number(match[2]);
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) return "invalid";
    return { start: Math.max(size - suffixLength, 0), end: size - 1 };
  }

  const start = Number(match[1]);
  const requestedEnd = match[2] ? Number(match[2]) : size - 1;
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(requestedEnd) ||
    start < 0 ||
    start >= size ||
    requestedEnd < start
  ) {
    return "invalid";
  }

  return { start, end: Math.min(requestedEnd, size - 1) };
}

async function prepareLocalDownload(
  request: Request,
  photo: DownloadPhoto,
  filePath: string,
): Promise<LocalDownload | null> {
  try {
    const file = await stat(/*turbopackIgnore: true*/ filePath);
    if (!file.isFile()) return null;
    return {
      kind: "local",
      photo,
      filePath,
      size: file.size,
      range: parseRange(request.headers.get("range"), file.size),
    };
  } catch {
    return null;
  }
}

async function prepareDownload(
  request: Request,
  context: RouteContext,
): Promise<LocalDownload | R2Download | null> {
  const { id } = await context.params;
  const weddingPhoto = getWeddingPhoto(id);

  if (weddingPhoto) {
    const downloadPhoto = { downloadName: weddingPhoto.filename, contentType: "image/jpeg" };
    const previewRoot = getWeddingPreviewRoot();
    const album = getWeddingAlbum(weddingPhoto.album);

    if (previewRoot && album) {
      const localDownload = await prepareLocalDownload(
        request,
        downloadPhoto,
        resolveWithinRoot(previewRoot, album.localDirectory, weddingPhoto.filename),
      );
      if (localDownload) return localDownload;
    }

    return {
      kind: "r2",
      photo: downloadPhoto,
      storageKey: weddingPhoto.storageKey,
    };
  }

  const engagementPhoto = getDownloadablePhoto(id);
  if (!engagementPhoto) return null;

  const root = getOriginalRoot();
  return prepareLocalDownload(
    request,
    engagementPhoto,
    resolveWithinRoot(root, engagementPhoto.storageName),
  );
}

function downloadHeaders(photo: DownloadPhoto, size: number) {
  return new Headers({
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "Content-Disposition": contentDisposition(photo.downloadName),
    "Content-Length": String(size),
    "Content-Type": photo.contentType,
    "X-Content-Type-Options": "nosniff",
  });
}

async function r2Redirect(download: R2Download) {
  const signedUrl = await getPrivateDownloadUrl(download.storageKey, download.photo.downloadName);
  if (!signedUrl) {
    return new Response("Download storage is not configured", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return new Response(null, {
    status: 307,
    headers: { "Cache-Control": "private, no-store", Location: signedUrl },
  });
}

export async function GET(request: Request, context: RouteContext) {
  const download = await prepareDownload(request, context);
  if (!download) return new Response("Photo not found", { status: 404 });
  if (download.kind === "r2") return r2Redirect(download);

  const headers = downloadHeaders(download.photo, download.size);
  if (download.range === "invalid") {
    headers.set("Content-Range", `bytes */${download.size}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }

  const range = download.range;
  if (range) {
    headers.set("Content-Length", String(range.end - range.start + 1));
    headers.set("Content-Range", `bytes ${range.start}-${range.end}/${download.size}`);
  }

  const stream = createReadStream(/*turbopackIgnore: true*/ download.filePath, range || undefined);
  return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, {
    status: range ? 206 : 200,
    headers,
  });
}

export async function HEAD(request: Request, context: RouteContext) {
  const download = await prepareDownload(request, context);
  if (!download) return new Response(null, { status: 404 });
  if (download.kind === "r2") return r2Redirect(download);

  return new Response(null, {
    status: 200,
    headers: downloadHeaders(download.photo, download.size),
  });
}
