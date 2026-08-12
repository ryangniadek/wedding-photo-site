"use client";

import { useEffect, useMemo, useState } from "react";
import { PhotoGallery } from "@/components/photo-gallery";
import {
  getWeddingAlbum,
  isAlbumSelection,
  weddingAlbums,
  type AlbumSelection,
} from "@/data/albums";
import type { WeddingGalleryPhoto } from "@/data/wedding-photos";

const portraitSlugs = ["us", "wedding-party", "family"] as const;

function selectionCopy(selection: AlbumSelection) {
  if (selection === "all") {
    return {
      eyebrow: "The complete preview",
      title: "All Photographs",
      description: "The full story of our day.",
    };
  }

  if (selection === "portraits") {
    return {
      eyebrow: "Us · Wedding Party · Family",
      title: "Portraits",
      description: "Some of our closest people.",
    };
  }

  const album = getWeddingAlbum(selection);
  return {
    eyebrow: album?.parent === "portraits" ? "Portraits" : "The wedding day",
    title: album?.title || selection,
    description: album?.description || "",
  };
}

export function AlbumBrowser({ photos }: { photos: readonly WeddingGalleryPhoto[] }) {
  const [activeSelection, setActiveSelection] = useState<AlbumSelection>("all");

  useEffect(() => {
    const syncSelection = () => {
      const value = window.location.hash.slice(1);
      if (isAlbumSelection(value)) setActiveSelection(value);
    };

    syncSelection();
    window.addEventListener("hashchange", syncSelection);
    return () => window.removeEventListener("hashchange", syncSelection);
  }, []);

  const selectedPhotos = useMemo(() => {
    if (activeSelection === "all") return photos;
    if (activeSelection === "portraits") {
      return photos.filter((photo) => portraitSlugs.includes(photo.album as (typeof portraitSlugs)[number]));
    }
    return photos.filter((photo) => photo.album === activeSelection);
  }, [activeSelection, photos]);

  const copy = selectionCopy(activeSelection);
  const directAlbums = weddingAlbums.filter((album) => album.parent === null);

  const selectionLink = (selection: AlbumSelection, label: string, className = "") => (
    <a
      id={selection}
      href={`#${selection}`}
      onClick={() => setActiveSelection(selection)}
      className={`${className} ${activeSelection === selection ? "album-picker__link--active" : ""}`.trim()}
      aria-current={activeSelection === selection ? "page" : undefined}
    >
      {label}
    </a>
  );

  return (
    <section className="album-browser" aria-labelledby="photographs-title">
      <nav className="album-picker" aria-label="Choose a wedding album">
        {selectionLink("all", "All photographs", "album-picker__link")}
        {directAlbums.slice(0, 3).map((album) => (
          <span key={album.slug}>{selectionLink(album.slug, album.title, "album-picker__link")}</span>
        ))}
        <span className="album-picker__portrait-group">
          {selectionLink("portraits", "Portraits", "album-picker__link album-picker__link--parent")}
          <span className="album-picker__children">
            {portraitSlugs.map((slug) => {
              const album = getWeddingAlbum(slug);
              return <span key={slug}>{selectionLink(slug, album?.title || slug, "album-picker__link album-picker__link--child")}</span>;
            })}
          </span>
        </span>
        {directAlbums.slice(3).map((album) => (
          <span key={album.slug}>{selectionLink(album.slug, album.title, "album-picker__link")}</span>
        ))}
      </nav>

      <div className="album" id="photographs">
        <div className="album__heading">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h2 id="photographs-title">{copy.title}</h2>
            <p className="album__description">{copy.description}</p>
          </div>
          <p className="album__note">
            {selectedPhotos.length} {selectedPhotos.length === 1 ? "photograph" : "photographs"}
          </p>
        </div>
        <PhotoGallery
          key={activeSelection}
          photos={[...selectedPhotos]}
          ariaLabel={`${copy.title} wedding photo gallery`}
        />
      </div>
    </section>
  );
}
