export type WeddingAlbumSlug =
  | "details"
  | "getting-ready"
  | "ceremony"
  | "family"
  | "wedding-party"
  | "us"
  | "reception"
  | "exit";

export type AlbumSelection = "all" | "portraits" | WeddingAlbumSlug;

export type WeddingAlbum = {
  slug: WeddingAlbumSlug;
  title: string;
  localDirectory: string;
  storagePrefix: string;
  parent: "portraits" | null;
  description: string;
};

export const weddingAlbums: readonly WeddingAlbum[] = [
  {
    slug: "details",
    title: "Details",
    localDirectory: "Details",
    storagePrefix: "details",
    parent: null,
    description: "All the small pieces that made the day ours.",
  },
  {
    slug: "getting-ready",
    title: "Getting Ready",
    localDirectory: "Getting Ready",
    storagePrefix: "getting-ready",
    parent: null,
    description: "The quiet anticipation and last few moments before the ceremony.",
  },
  {
    slug: "ceremony",
    title: "Ceremony",
    localDirectory: "Ceremony",
    storagePrefix: "ceremony",
    parent: null,
    description: "When we stood before you and became The Gniadeks.",
  },
  {
    slug: "family",
    title: "Family",
    localDirectory: "Family",
    storagePrefix: "portraits/family",
    parent: "portraits",
    description: "Portraits with the families who brought us here and stood beside us.",
  },
  {
    slug: "wedding-party",
    title: "Wedding Party",
    localDirectory: "Wedding Party",
    storagePrefix: "portraits/wedding-party",
    parent: "portraits",
    description: "Our favorite people, dressed beautifully and gathered together.",
  },
  {
    slug: "us",
    title: "Us",
    localDirectory: "Us",
    storagePrefix: "portraits/us",
    parent: "portraits",
    description: "A few moments alone together throughout the wedding day.",
  },
  {
    slug: "reception",
    title: "Reception",
    localDirectory: "Reception",
    storagePrefix: "reception",
    parent: null,
    description: "Toasts, dinner, dancing, and a room filled with everyone we love.",
  },
  {
    slug: "exit",
    title: "Exit",
    localDirectory: "Exit",
    storagePrefix: "exit",
    parent: null,
    description: "The last photographs of the night and the beginning of life together.",
  },
] as const;

export const albumCollections: readonly {
  id: Exclude<AlbumSelection, "all" | "family" | "wedding-party" | "us">;
  title: string;
  albumSlugs: readonly WeddingAlbumSlug[];
}[] = [
  { id: "details", title: "Details", albumSlugs: ["details"] },
  { id: "getting-ready", title: "Getting Ready", albumSlugs: ["getting-ready"] },
  { id: "ceremony", title: "Ceremony", albumSlugs: ["ceremony"] },
  { id: "portraits", title: "Portraits", albumSlugs: ["us", "wedding-party", "family"] },
  { id: "reception", title: "Reception", albumSlugs: ["reception"] },
  { id: "exit", title: "Exit", albumSlugs: ["exit"] },
] as const;

export function getWeddingAlbum(slug: WeddingAlbumSlug) {
  return weddingAlbums.find((album) => album.slug === slug);
}

export function isAlbumSelection(value: string): value is AlbumSelection {
  return value === "all" || value === "portraits" || weddingAlbums.some((album) => album.slug === value);
}
