import { API_URL } from "@/app/config/config";
import { getSession } from "@/lib/session";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uploadId = Number(id);
  const jobId = new URL(request.url).searchParams.get("jobId");

  if (!Number.isSafeInteger(uploadId) || uploadId < 1) {
    return new Response("Invalid upload ID", { status: 400 });
  }
  if (!jobId) return new Response("Missing job ID", { status: 400 });

  const session = await getSession();
  if (!session?.access_token) {
    return new Response("Unauthorized", { status: 401 });
  }

  const upstream = await fetch(
    `${API_URL}/uploads/processed-video/${encodeURIComponent(jobId)}`,
    {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store",
    },
  );
  const responseHeaders = new Headers({
    "Content-Type": upstream.headers.get("content-type") ?? "video/mp4",
    "Cache-Control": "no-store",
  });
  const contentLength = upstream.headers.get("content-length");
  if (contentLength) responseHeaders.set("Content-Length", contentLength);

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}
