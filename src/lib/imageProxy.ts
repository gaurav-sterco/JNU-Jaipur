export function getImageProxyUrl(src?: string): string {
  if (!src) return "";

  try {
    const url = new URL(src);
    if (url.protocol === "http:" && url.hostname === "sd7" && url.port === "8080") {
      return `/image-proxy?url=${encodeURIComponent(src)}`;
    }
  } catch {
    return src;
  }

  return src;
}

export function proxyBlogHtmlImages(html?: string): string {
  if (!html) return "";

  return html.replace(
    /(https?:\/\/sd7:8080\/[^"'\s<]+)/gi,
    (src) => getImageProxyUrl(src),
  );
}
