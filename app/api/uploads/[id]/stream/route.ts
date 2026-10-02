import { API_URL } from "@/app/config/config";
import { getSession } from "@/lib/session";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uploadId = Number(id);

  if (!Number.isSafeInteger(uploadId) || uploadId < 1) {
    return new Response("Invalid upload ID", { status: 400 });
  }

  const session = await getSession();
  if (!session?.access_token) {
    return new Response("Unauthorized", { status: 401 });
  }

  const headers = new Headers({
    Authorization: `Bearer ${session.access_token}`,
  });
  const range = request.headers.get("range");
  if (range) headers.set("Range", range);

  const upstream = await fetch(`${API_URL}/uploads/${uploadId}`, {
    headers,
    cache: "no-store",
  });
  const responseHeaders = new Headers({
    "Content-Type": upstream.headers.get("content-type") ?? "video/mp4",
    "Cache-Control": "no-store",
  });

  for (const name of ["accept-ranges", "content-length", "content-range"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}
