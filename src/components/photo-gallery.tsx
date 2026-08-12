"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { AlbumPhoto } from "@/data/photos";

const INITIAL_PHOTO_COUNT = 30;
const PHOTO_BATCH_SIZE = 30;

export function PhotoGallery({
  photos,
  ariaLabel = "Wedding photo gallery",
}: {
  photos: AlbumPhoto[];
  ariaLabel?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_PHOTO_COUNT);

  const close = useCallback(() => setActiveIndex(null), []);
  const move = useCallback(
    (direction: number) => {
      setActiveIndex((current) =>
        current === null ? null : (current + direction + photos.length) % photos.length,
      );
    },
    [photos.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, move]);

  const activePhoto = activeIndex === null ? null : photos[activeIndex];
  const visiblePhotos = photos.slice(0, visibleCount);
  const numberWidth = String(photos.length).length;

  return (
    <>
      <div className="gallery" aria-label={ariaLabel}>
        {visiblePhotos.map((photo, index) => (
          <button
            className="gallery__item"
            key={photo.id}
            onClick={() => setActiveIndex(index)}
            aria-label={`Open photo ${index + 1} of ${photos.length}: ${photo.alt}`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 33vw"
              className="gallery__image"
            />
            <span className="gallery__number" aria-hidden="true">{String(index + 1).padStart(numberWidth, "0")}</span>
          </button>
        ))}
      </div>

      {visibleCount < photos.length && (
        <div className="gallery__more">
          <button onClick={() => setVisibleCount((current) => Math.min(current + PHOTO_BATCH_SIZE, photos.length))}>
            Load more photographs
            <span>{visiblePhotos.length} of {photos.length}</span>
          </button>
        </div>
      )}

      {activePhoto && activeIndex !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={close}>
          <button className="lightbox__close" onClick={close} aria-label="Close photo viewer">Close</button>
          <button className="lightbox__arrow lightbox__arrow--previous" onClick={(event) => { event.stopPropagation(); move(-1); }} aria-label="Previous photo">←</button>
          <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}>
            <Image
              src={activePhoto.src}
              alt={activePhoto.alt}
              width={activePhoto.width}
              height={activePhoto.height}
              sizes="100vw"
              className="lightbox__image"
              priority
            />
            <figcaption>
              <span>{String(activeIndex + 1).padStart(numberWidth, "0")} / {String(photos.length).padStart(numberWidth, "0")}</span>
              {activePhoto.downloadUrl && (
                <a
                  className="lightbox__download"
                  href={activePhoto.downloadUrl}
                  download
                  onClick={(event) => event.stopPropagation()}
                >
                  <span aria-hidden="true">↓</span> Download full-size image
                </a>
              )}
            </figcaption>
          </figure>
          <button className="lightbox__arrow lightbox__arrow--next" onClick={(event) => { event.stopPropagation(); move(1); }} aria-label="Next photo">→</button>
        </div>
      )}
    </>
  );
}
