import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const src = request.nextUrl.searchParams.get("url");

  if (!src) {
    return new Response("Missing image URL", { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return new Response("Invalid image URL", { status: 400 });
  }

  if (
    url.protocol !== "http:" ||
    url.hostname !== "sd7" ||
    url.port !== "8080"
  ) {
    return new Response("Image host not allowed", { status: 403 });
  }

  try {
    const response = await fetch(url.toString(), { cache: "no-store" });
    if (!response.ok) {
      return new Response("Image unavailable", { status: response.status });
    }

    const contentType =
      response.headers.get("content-type") || "application/octet-stream";
    const bytes = await response.arrayBuffer();

    return new Response(bytes, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("Failed to load image", { status: 502 });
  }
}
