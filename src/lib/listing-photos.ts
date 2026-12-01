import { apiFetch } from "./api-client";
import { uploadToCloudinary, type SignedUpload } from "./upload";

export const MAX_PHOTOS = 5;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** One photo in the sell/edit screens. The first in the list is the main one. */
export type ListingPhoto = {
  id: string;
  preview: string;
  /** Set for photos picked on this device and not uploaded yet. */
  file?: File;
  /** Set once the photo is stored. */
  url?: string;
  /** 0–100 while uploading. */
  progress?: number;
};

export function toListingPhotos(
  images: Array<{ url: string; sortOrder: number }>,
): ListingPhoto[] {
  return [...images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, MAX_PHOTOS)
    .map((img) => ({ id: img.url, preview: img.url, url: img.url }));
}

/**
 * Uploads any new photos and saves the list in its current order.
 * Each finished upload is reported through `onPhoto`, so a retry after a
 * failure doesn't send the same file again.
 */
export async function saveListingPhotos(
  listingId: string,
  photos: ListingPhoto[],
  onPhoto: (id: string, patch: Partial<ListingPhoto>) => void,
) {
  const images: Array<{ url: string; sortOrder: number }> = [];
  for (const [sortOrder, photo] of photos.entries()) {
    let url = photo.url;
    if (!url && photo.file) {
      onPhoto(photo.id, { progress: 0 });
      try {
        const signed = await apiFetch<SignedUpload>(
          `/listings/${listingId}/photos/upload-url`,
          { method: "POST" },
        );
        url = await uploadToCloudinary(photo.file, signed, (progress) =>
          onPhoto(photo.id, { progress }),
        );
      } finally {
        onPhoto(photo.id, { progress: undefined });
      }
      onPhoto(photo.id, { url, file: undefined });
    }
    if (url) images.push({ url, sortOrder });
  }

  await apiFetch(`/listings/${listingId}/photos`, {
    method: "POST",
    body: JSON.stringify({ images }),
  });
}
