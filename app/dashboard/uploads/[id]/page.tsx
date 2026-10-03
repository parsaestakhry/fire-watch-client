import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { API_URL } from "@/app/config/config";
import { getSession, verifySession } from "@/lib/session";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const uploadId = Number(id);

  if (!Number.isSafeInteger(uploadId) || uploadId < 1) notFound();

  const [session, user] = await Promise.all([getSession(), verifySession()]);
  if (!session?.access_token || !user) redirect("/login");

  const uploadsResponse = await fetch(
    `${API_URL}/uploads/get-uploads?id=${user.id}`,
    {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store",
    },
  );
  const uploads: {
    id: number;
    upload_name: string;
    created_at: string;
  }[] = uploadsResponse.ok ? await uploadsResponse.json() : [];
  const upload = uploads.find((item) => item.id === uploadId);

  const videos = [
    {
      label: "Original",
      src: `/api/uploads/${uploadId}/stream`,
    },
    {
      label: "AI processed",
      src: `/api/uploads/${uploadId}/processed/stream`,
    },
  ];

  return (
    <main
      className="min-h-screen bg-[#0e0d0c] px-6 py-8 text-[#efe6d8]"
      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
    >
      <div className="mx-auto max-w-7xl">
        <Link href="/dashboard" className="text-sm text-[#ff5a1f]">
          Back to dashboard
        </Link>
        <header className="mb-6 mt-6">
          <h1
            className="text-2xl font-semibold"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {upload?.upload_name ?? `Upload ${uploadId}`}
          </h1>
          {upload && (
            <p className="mt-2 text-xs text-[#a89f92]">
              Uploaded {new Date(upload.created_at).toLocaleString()}
            </p>
          )}
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {videos.map((video) => (
            <section key={video.label}>
              <h2 className="mb-2 text-xs uppercase tracking-wider text-[#a89f92]">
                {video.label}
              </h2>
              <video
                className="aspect-video w-full bg-black"
                controls
                playsInline
                preload="metadata"
                src={video.src}
              >
                Your browser does not support video playback.
              </video>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
