"use client";

import { Camera, GripVertical, Lightbulb, Star, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useToast } from "@/components/ui/toast";
import {
  MAX_PHOTOS,
  MAX_PHOTO_BYTES,
  PHOTO_TYPES,
  type ListingPhoto,
} from "@/lib/listing-photos";
import { cn } from "@/lib/utils";

const TIPS = [
  "Use daylight and a plain background.",
  "Show the front, the back and the brand label.",
  "Photograph any marks or wear up close, so buyers know what to expect.",
  "Upright photos fit best.",
];

type Props = {
  photos: ListingPhoto[];
  onChange: (update: (photos: ListingPhoto[]) => ListingPhoto[]) => void;
  /** Locks the picker while photos are uploading. */
  disabled?: boolean;
};

function move(photos: ListingPhoto[], id: string, to: number) {
  const from = photos.findIndex((p) => p.id === id);
  if (from < 0 || to < 0 || to >= photos.length || from === to) return photos;
  const next = [...photos];
  const [photo] = next.splice(from, 1);
  next.splice(to, 0, photo);
  return next;
}

export function PhotoPicker({ photos, onChange, disabled }: Props) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Listen on the window: reordering moves the tile, which drops pointer capture.
  useEffect(() => {
    if (!draggingId) return;
    const onMove = (e: globalThis.PointerEvent) => {
      const over = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest("[data-photo-index]");
      if (!over) return;
      const to = Number(over.getAttribute("data-photo-index"));
      onChangeRef.current((list) => move(list, draggingId, to));
    };
    const stop = () => setDraggingId(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [draggingId]);

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const picked = Array.from(files);
    const usable = picked.filter(
      (f) => PHOTO_TYPES.includes(f.type) && f.size <= MAX_PHOTO_BYTES,
    );
    const room = MAX_PHOTOS - photos.length;
    if (usable.length < picked.length) {
      toast("Photos must be JPG, PNG or WebP, up to 10 MB", "error");
    } else if (usable.length > room) {
      toast(`You can add up to ${MAX_PHOTOS} photos`, "error");
    }
    const added = usable.slice(0, room).map((file) => {
      const preview = URL.createObjectURL(file);
      return { id: preview, preview, file };
    });
    if (added.length) onChange((list) => [...list, ...added]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function startDrag(e: PointerEvent, id: string) {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    setDraggingId(id);
  }

  function onHandleKey(e: KeyboardEvent, id: string, index: number) {
    const step =
      e.key === "ArrowLeft" || e.key === "ArrowUp"
        ? -1
        : e.key === "ArrowRight" || e.key === "ArrowDown"
          ? 1
          : 0;
    if (!step || disabled) return;
    e.preventDefault();
    onChange((list) => move(list, id, index + step));
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={PHOTO_TYPES.join(",")}
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      <ul className="grid grid-cols-3 gap-3">
        {photos.map((photo, i) => {
          const uploading = photo.progress !== undefined;
          return (
            <li
              key={photo.id}
              data-photo-index={i}
              className={cn(
                "relative aspect-[4/5] overflow-hidden rounded-card border border-card-border bg-surface transition-transform",
                draggingId === photo.id &&
                  "z-10 scale-105 border-primary shadow-card",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.preview}
                alt={`Photo ${i + 1}${i === 0 ? " (main)" : ""}`}
                draggable={false}
                // Touch drags use the handle, so the page can still scroll.
                onPointerDown={(e) => {
                  if (e.pointerType === "mouse") startDrag(e, photo.id);
                }}
                className="h-full w-full cursor-grab select-none object-cover"
              />
              {uploading ? (
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[rgba(0,0,0,0.55)] px-3 text-surface"
                  role="progressbar"
                  aria-label={`Uploading photo ${i + 1}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={photo.progress}
                >
                  <span className="text-sm font-semibold tabular-nums">
                    {photo.progress}%
                  </span>
                  <span className="h-1.5 w-full overflow-hidden rounded-pill bg-[rgba(255,255,255,0.35)]">
                    <span
                      className="block h-full bg-surface transition-[width]"
                      style={{ width: `${photo.progress}%` }}
                    />
                  </span>
                </div>
              ) : null}
              {!disabled ? (
                <>
                  <button
                    type="button"
                    aria-label={
                      i === 0 ? "Main photo" : `Make photo ${i + 1} the main one`
                    }
                    aria-pressed={i === 0}
                    onClick={() => onChange((list) => move(list, photo.id, 0))}
                    className="absolute left-0 top-0 flex h-11 w-11 items-center justify-center"
                  >
                    <span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full bg-surface",
                        i === 0 ? "text-primary" : "text-muted",
                      )}
                    >
                      <Star
                        className="h-4 w-4"
                        fill={i === 0 ? "currentColor" : "none"}
                      />
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove photo ${i + 1}`}
                    onClick={() =>
                      onChange((list) => list.filter((p) => p.id !== photo.id))
                    }
                    className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(0,0,0,0.7)] text-surface">
                      <X className="h-4 w-4" />
                    </span>
                  </button>
                  {photos.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Move photo ${i + 1}. Drag, or use the arrow keys.`}
                      onPointerDown={(e) => startDrag(e, photo.id)}
                      onKeyDown={(e) => onHandleKey(e, photo.id, i)}
                      className="absolute bottom-0 right-0 flex h-11 w-11 cursor-grab touch-none items-center justify-center"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-text">
                        <GripVertical className="h-4 w-4" />
                      </span>
                    </button>
                  ) : null}
                </>
              ) : null}
              {i === 0 && !uploading ? (
                <span className="pointer-events-none absolute bottom-2.5 left-1.5 rounded-pill bg-primary px-2 py-0.5 text-[10px] font-bold text-surface">
                  Main
                </span>
              ) : null}
            </li>
          );
        })}
        {photos.length < MAX_PHOTOS ? (
          <li className="aspect-[4/5]">
            <button
              type="button"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-card border border-dashed bg-surface text-muted disabled:opacity-50",
                photos.length ? "border-card-border" : "border-primary",
              )}
            >
              <Camera className="h-5 w-5" />
              <span className="text-xs font-medium">Add photos</span>
              {!photos.length ? (
                <span className="text-[10px] text-primary">Required</span>
              ) : null}
            </button>
          </li>
        ) : null}
      </ul>

      <p className="text-xs text-muted">
        {photos.length}/{MAX_PHOTOS} photos
        {photos.length > 1
          ? " · drag to reorder, the first is the main photo"
          : ""}
      </p>

      <div className="rounded-card border border-card-border bg-tint p-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Lightbulb className="h-4 w-4" aria-hidden />
          Photo tips
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-text">
          {TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
