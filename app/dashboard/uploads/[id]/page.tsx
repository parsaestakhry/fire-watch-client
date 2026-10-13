import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { API_URL } from "@/app/config/config";
import ProcessUploadButton from "@/components/ProcessUploadButton";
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
  const jobsResponse = upload
    ? await fetch(
        `${API_URL}/uploads/get-upload-jobs/${encodeURIComponent(upload.upload_name)}`,
        {
          headers: { Authorization: `Bearer ${session.access_token}` },
          cache: "no-store",
        },
      )
    : null;
  const jobs: {
    job_id: string;
    frames: number;
    top_class: string;
    overall_accuracy: number;
  }[] = jobsResponse?.ok ? await jobsResponse.json() : [];
  const latestJob = jobs[0];

  const videos = [
    {
      label: "Original",
      src: `/api/uploads/${uploadId}/stream`,
    },
    ...(latestJob
      ? [
          {
            label: "AI processed",
            src: `/api/uploads/${uploadId}/processed/stream?jobId=${encodeURIComponent(latestJob.job_id)}`,
          },
        ]
      : []),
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
        <header className="mb-6 mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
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
          </div>
          {upload && <ProcessUploadButton uploadId={uploadId} />}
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

        <section className="mt-8">
          <h2
            className="mb-3 text-xs uppercase tracking-wider text-[#a89f92]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Upload jobs
          </h2>
          {!upload ? (
            <p className="text-sm text-[#a89f92]">Upload not found.</p>
          ) : jobsResponse && !jobsResponse.ok ? (
            <p className="text-sm text-[#a89f92]">
              Unable to load upload jobs.
            </p>
          ) : jobs.length === 0 ? (
            <p className="text-sm text-[#a89f92]">
              No jobs for this upload yet.
            </p>
          ) : (
            <div className="divide-y divide-white/10 border-y border-white/10">
              {jobs.map((job) => (
                <article
                  key={job.job_id}
                  className="grid gap-3 py-4 sm:grid-cols-4 sm:items-center"
                >
                  <div>
                    <p className="text-xs text-[#a89f92]">Job ID</p>
                    <p className="mt-1 break-all text-sm">{job.job_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#a89f92]">Frames</p>
                    <p className="mt-1 text-sm">{job.frames}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#a89f92]">Top class</p>
                    <p className="mt-1 text-sm">{job.top_class}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#a89f92]">Accuracy</p>
                    <p className="mt-1 text-sm">
                      {`${(job.overall_accuracy <= 1
                        ? job.overall_accuracy * 100
                        : job.overall_accuracy
                      ).toFixed(1)}%`}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
