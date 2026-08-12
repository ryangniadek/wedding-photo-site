import "server-only";

import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let client: S3Client | undefined;

function getR2Configuration() {
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) return null;

  return {
    bucket: process.env.R2_BUCKET || "wedding-photos",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  };
}

export async function getPrivatePreviewUrl(storageKey: string) {
  const configuration = getR2Configuration();
  if (!configuration) return null;

  client ??= new S3Client({
    region: "auto",
    endpoint: configuration.endpoint,
    credentials: configuration.credentials,
  });

  return getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: configuration.bucket, Key: storageKey }),
    { expiresIn: 15 * 60 },
  );
}

export async function getPrivateDownloadUrl(storageKey: string, downloadName: string) {
  const configuration = getR2Configuration();
  if (!configuration) return null;

  client ??= new S3Client({
    region: "auto",
    endpoint: configuration.endpoint,
    credentials: configuration.credentials,
  });

  const safeName = downloadName.replace(/[^ -~]/g, "_").replace(/["\\]/g, "_");
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: configuration.bucket,
      Key: storageKey,
      ResponseContentDisposition: `attachment; filename="${safeName}"`,
      ResponseContentType: "image/jpeg",
    }),
    { expiresIn: 15 * 60 },
  );
}
