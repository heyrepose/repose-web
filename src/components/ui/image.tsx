"use client";

import NextImage, { type ImageLoaderProps, type ImageProps } from "next/image";

/** Resizes on Cloudinary's side, so our server never decodes uploaded files. */
function cloudinaryLoader({ src, width, quality }: ImageLoaderProps) {
  const transform = `f_auto,q_${quality ?? "auto"},c_limit,w_${width}`;
  return src.replace("/image/upload/", `/image/upload/${transform}/`);
}

/**
 * Use this instead of `next/image`. Only our own files in /public go through
 * the Next.js image optimizer; remote photos are never fetched by our server.
 */
export default function Image({ alt, ...props }: ImageProps) {
  const src = typeof props.src === "string" ? props.src : null;
  if (!src?.startsWith("http")) return <NextImage alt={alt} {...props} />;
  if (src.startsWith("https://res.cloudinary.com/")) {
    return <NextImage alt={alt} {...props} loader={cloudinaryLoader} />;
  }
  return <NextImage alt={alt} {...props} unoptimized />;
}
