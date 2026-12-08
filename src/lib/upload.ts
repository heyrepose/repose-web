export type SignedUpload = {
  uploadUrl: string;
  signature: string;
  timestamp: number;
  apiKey: string;
  folder: string;
  publicId: string;
  allowedFormats: string;
};

/** Sends a file straight to Cloudinary using a signature issued by our API. */
export async function uploadToCloudinary(
  file: File,
  signed: SignedUpload,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signed.apiKey);
  form.append("timestamp", String(signed.timestamp));
  form.append("signature", signed.signature);
  form.append("folder", signed.folder);
  form.append("public_id", signed.publicId);
  form.append("allowed_formats", signed.allowedFormats);

  const res = await post(signed.uploadUrl, form, onProgress);
  const json = JSON.parse(res.body || "{}") as {
    secure_url?: string;
    error?: { message?: string };
  };
  if (res.status >= 300 || !json.secure_url) {
    throw new Error(
      json.error?.message ?? `Cloudinary upload failed (${res.status})`,
    );
  }
  return json.secure_url;
}

/** XMLHttpRequest rather than fetch, which can't report upload progress. */
function post(
  url: string,
  body: FormData,
  onProgress?: (percent: number) => void,
) {
  return new Promise<{ status: number; body: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress?.(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () =>
      resolve({ status: xhr.status, body: xhr.responseText });
    xhr.onerror = () =>
      reject(new Error("Upload failed. Check your connection."));
    xhr.send(body);
  });
}
