export type SignedUpload = {
  uploadUrl: string;
  signature: string;
  timestamp: number;
  apiKey: string;
  folder: string;
  publicId: string;
};

/** Sends a file straight to Cloudinary using a signature issued by our API. */
export async function uploadToCloudinary(
  file: File,
  signed: SignedUpload,
): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signed.apiKey);
  form.append("timestamp", String(signed.timestamp));
  form.append("signature", signed.signature);
  form.append("folder", signed.folder);
  form.append("public_id", signed.publicId);

  const res = await fetch(signed.uploadUrl, { method: "POST", body: form });
  const json = (await res.json()) as {
    secure_url?: string;
    error?: { message?: string };
  };
  if (!res.ok || !json.secure_url) {
    throw new Error(
      json.error?.message ?? `Cloudinary upload failed (${res.status})`,
    );
  }
  return json.secure_url;
}
