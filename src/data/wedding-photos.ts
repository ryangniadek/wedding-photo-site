import generatedPhotos from "./wedding-photos.generated.json";
import { getWeddingAlbum, type AlbumSelection, type WeddingAlbumSlug } from "./albums";
import type { AlbumPhoto } from "./photos";

type GeneratedWeddingPhoto = {
  id: string;
  filename: string;
  album: WeddingAlbumSlug;
  storageKey: string;
  width: number;
  height: number;
  capturedAt: string | null;
  byteSize: number;
  sequence: number;
  albumPosition: number;
};

export type WeddingPhoto = AlbumPhoto & GeneratedWeddingPhoto;
export type WeddingGalleryPhoto = AlbumPhoto & Pick<GeneratedWeddingPhoto, "album">;

export const weddingPhotos: readonly WeddingPhoto[] = (
  generatedPhotos as GeneratedWeddingPhoto[]
).map((photo) => {
  const album = getWeddingAlbum(photo.album);
  if (!album) throw new Error(`Unknown wedding album: ${photo.album}`);

  return {
    ...photo,
    src: `/api/photos/${photo.id}/preview`,
    alt: `${album.title} — wedding photograph ${photo.albumPosition}`,
    altNeedsReview: true,
  };
});

export const weddingGalleryPhotos: readonly WeddingGalleryPhoto[] = weddingPhotos.map(
  ({ id, src, width, height, alt, album }) => ({
    id,
    src,
    width,
    height,
    alt,
    album,
    downloadUrl: `/api/photos/${id}/download`,
  }),
);

const photosById = new Map(weddingPhotos.map((photo) => [photo.id, photo]));

export function getWeddingPhoto(id: string) {
  return photosById.get(id);
}

export function getWeddingPhotos(selection: AlbumSelection) {
  if (selection === "all") return weddingPhotos;
  if (selection === "portraits") {
    return weddingPhotos.filter((photo) => ["family", "wedding-party", "us"].includes(photo.album));
  }
  return weddingPhotos.filter((photo) => photo.album === selection);
}
