export type AlbumPhoto = {
  id: string;
  src: string;
  downloadUrl?: string;
  width: number;
  height: number;
  alt: string;
};

// This small local manifest is for the design preview. The production import
// pipeline will generate the same shape for R2-hosted wedding photographs.
export const engagementPhotos: AlbumPhoto[] = [
  { id: "beach-walk", src: "/photos/beach-walk.jpg", downloadUrl: "/api/photos/beach-walk/download", width: 2200, height: 1466, alt: "Elizabeth and Ryan walking together on the beach" },
  { id: "dock-portrait", src: "/photos/dock-portrait.jpg", downloadUrl: "/api/photos/dock-portrait/download", width: 1143, height: 1600, alt: "Elizabeth and Ryan sitting together on a dock" },
  { id: "shoreline", src: "/photos/shoreline.jpg", downloadUrl: "/api/photos/shoreline/download", width: 2200, height: 1466, alt: "Elizabeth, Ryan, and Doug walking beside the water" },
  { id: "under-the-tree", src: "/photos/under-the-tree.jpg", downloadUrl: "/api/photos/under-the-tree/download", width: 1143, height: 1600, alt: "Elizabeth and Ryan kissing beneath a tree" },
  { id: "the-pointe", src: "/photos/the-pointe.jpg", downloadUrl: "/api/photos/the-pointe/download", width: 2200, height: 1466, alt: "Elizabeth and Ryan standing together at the end of a long dock" },
  { id: "doug", src: "/photos/doug.jpg", downloadUrl: "/api/photos/doug/download", width: 1236, height: 1600, alt: "Doug standing on the beach with Elizabeth and Ryan" },
  { id: "the-question", src: "/photos/the-question.jpg", downloadUrl: "/api/photos/the-question/download", width: 1236, height: 1600, alt: "Ryan proposing to Elizabeth on the dock" },
  { id: "quiet-moment", src: "/photos/quiet-moment.jpg", downloadUrl: "/api/photos/quiet-moment/download", width: 1236, height: 1600, alt: "A black-and-white portrait of Elizabeth and Ryan" },
];
