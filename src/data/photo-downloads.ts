import "server-only";

export type DownloadablePhoto = {
  storageName: string;
  downloadName: string;
  contentType: string;
};

const photoDownloads: Record<string, DownloadablePhoto> = {
  "beach-walk": {
    storageName: "elizabeth-ryan-engagement-01.jpg",
    downloadName: "Elizabeth-and-Ryan-Engagement-01.jpg",
    contentType: "image/jpeg",
  },
  "dock-portrait": {
    storageName: "elizabeth-ryan-engagement-02.jpg",
    downloadName: "Elizabeth-and-Ryan-Engagement-02.jpg",
    contentType: "image/jpeg",
  },
  shoreline: {
    storageName: "elizabeth-ryan-engagement-03.jpg",
    downloadName: "Elizabeth-and-Ryan-Engagement-03.jpg",
    contentType: "image/jpeg",
  },
  "under-the-tree": {
    storageName: "elizabeth-ryan-engagement-04.jpg",
    downloadName: "Elizabeth-and-Ryan-Engagement-04.jpg",
    contentType: "image/jpeg",
  },
  "the-pointe": {
    storageName: "elizabeth-ryan-engagement-05.jpg",
    downloadName: "Elizabeth-and-Ryan-Engagement-05.jpg",
    contentType: "image/jpeg",
  },
  doug: {
    storageName: "elizabeth-ryan-engagement-06.jpg",
    downloadName: "Elizabeth-and-Ryan-Engagement-06.jpg",
    contentType: "image/jpeg",
  },
  "the-question": {
    storageName: "elizabeth-ryan-engagement-07.jpg",
    downloadName: "Elizabeth-and-Ryan-Engagement-07.jpg",
    contentType: "image/jpeg",
  },
  "quiet-moment": {
    storageName: "elizabeth-ryan-engagement-08.jpg",
    downloadName: "Elizabeth-and-Ryan-Engagement-08.jpg",
    contentType: "image/jpeg",
  },
};

export function getDownloadablePhoto(id: string) {
  return photoDownloads[id];
}
