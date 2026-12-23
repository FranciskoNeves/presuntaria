export const allowedImageHosts = [
  "images.unsplash.com",
  "images.pexels.com",
  "upload.wikimedia.org",
  "thumb.wikimedia.org",
] as const;

export function isAllowedImageUrl(value: string) {
  if (/^\/images\/[a-zA-Z0-9][a-zA-Z0-9._\-/]*$/.test(value) && !value.includes("..")) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" && (allowedImageHosts as readonly string[]).includes(url.hostname);
  } catch {
    return false;
  }
}
