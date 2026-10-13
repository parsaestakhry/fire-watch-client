import { API_URL } from "@/app/config/config";
import { getSession, verifySession } from "@/lib/session";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uploadId = Number(id);

  if (!Number.isSafeInteger(uploadId) || uploadId < 1) {
    return new Response("Invalid upload ID", { status: 400 });
  }

  const [session, user] = await Promise.all([getSession(), verifySession()]);
  if (!session?.access_token || !user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const headers = { Authorization: `Bearer ${session.access_token}` };
  const uploadsResponse = await fetch(
    `${API_URL}/uploads/get-uploads?id=${user.id}`,
    { headers, cache: "no-store" },
  );
  if (!uploadsResponse.ok) {
    return new Response("Unable to verify upload ownership", { status: 502 });
  }

  const uploads: { id: number }[] = await uploadsResponse.json();
  if (!uploads.some((upload) => upload.id === uploadId)) {
    return new Response("Upload not found", { status: 404 });
  }

  const upstream = await fetch(`${API_URL}/uploads/process-video/${uploadId}`, {
    method: "POST",
    headers,
    cache: "no-store",
  });
  const responseHeaders = new Headers({ "Cache-Control": "no-store" });
  const contentType = upstream.headers.get("content-type");
  if (contentType) responseHeaders.set("Content-Type", contentType);

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}
