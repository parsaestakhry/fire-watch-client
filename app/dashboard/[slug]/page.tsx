import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { API_URL } from "@/app/config/config";
import { getSession, verifySession } from "@/lib/session";
import type { UploadDTO } from "@/components/UploadCard";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const uploadId = Number(slug);

  if (!Number.isSafeInteger(uploadId) || uploadId < 1) notFound();

  const [session, user] = await Promise.all([getSession(), verifySession()]);

  if (!session?.access_token || !user) redirect("/login");

  const response = await fetch(`${API_URL}/uploads/get-uploads?id=${user.id}`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    return (
      <main className="min-h-screen bg-[#0e0d0c] px-6 py-10 text-[#efe6d8]">
        <p>Unable to load this upload.</p>
        <Link href="/dashboard" className="mt-4 inline-block text-[#ff5a1f]">
          Back to dashboard
        </Link>
      </main>
    );
  }

  const uploads = (await response.json()) as UploadDTO[];
  const upload = uploads.find((item) => item.id === uploadId);

  if (!upload) notFound();

  const videoUrl = /^https?:\/\//i.test(upload.upload_path)
    ? upload.upload_path
    : new URL(upload.upload_path.replace(/^\/+/, ""), `${API_URL}/`).toString();

  return (
    <main
      className="min-h-screen bg-[#0e0d0c] px-6 py-8 text-[#efe6d8]"
      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
    >
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-sm text-[#ff5a1f]">
          Back to dashboard
        </Link>
        <header className="mb-6 mt-6">
          <h1
            className="text-2xl font-semibold"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {upload.upload_name}
          </h1>
          <p className="mt-2 text-xs text-[#a89f92]">
            Uploaded {new Date(upload.created_at).toLocaleString()}
          </p>
        </header>
        <video
          className="aspect-video w-full bg-black"
          controls
          playsInline
          preload="metadata"
          src={videoUrl}
        >
          Your browser does not support video playback.
        </video>
      </div>
    </main>
  );
}
