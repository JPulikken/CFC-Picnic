export function normalizeImageUrl(url) {
  if (!url) return "";

  // Convert Google Drive "open?id=" to direct view
  if (url.includes("drive.google.com")) {
    const id = url.split("id=")[1];
    return `https://drive.google.com/uc?export=view&id=${id}`;
  }

  return url;
}
