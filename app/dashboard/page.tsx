"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Flame, Plus, UploadCloud, X } from "lucide-react";
import { API_URL } from "@/app/config/config";
import { getSession, verifySession } from "@/lib/session";
import { UploadCard } from "@/components/UploadCard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { findUniqueUploadByName } from "@/lib/alerts";
import { formatAccuracy } from "@/lib/format";
import { useDashboardData } from "@/lib/dashboard-data";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
  emberDeep: "#c73e0a",
};

const MAX_SIZE = 100 * 1024 * 1024;
const MAX_SIZE_LABEL = "100 MB";

const inputClass =
  "w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors";

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center px-6"
      style={{ background: "rgba(0,0,0,0.6)" }}
    >
      <div
        className="modal-card w-full max-w-sm rounded-lg border border-white/10 p-6"
        style={{ background: colors.char }}
      >
        <div className="flex items-center justify-between mb-5">
          <h2
            className="text-lg font-semibold"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {title}
          </h2>
          <button onClick={onClose} style={{ color: colors.smoke }} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { uploads, jobs, isLoading, error, refresh } = useDashboardData();

  const [addCameraOpen, setAddCameraOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const closeUpload = () => {
    setUploadOpen(false);
    setUploadName("");
    setUploadFile(null);
    setUploadError("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setUploadError("");
    if (!file) return setUploadFile(null);

    if (!file.type.startsWith("video/")) {
      setUploadFile(null);
      e.target.value = "";
      return setUploadError("File must be a video.");
    }
    if (file.size > MAX_SIZE) {
      setUploadFile(null);
      e.target.value = "";
      return setUploadError(`File must be ${MAX_SIZE_LABEL} or smaller.`);
    }
    setUploadFile(file);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName.trim()) return setUploadError("File name is required.");
    if (!uploadFile) return setUploadError("Please select a video file.");

    const [session, user] = await Promise.all([getSession(), verifySession()]);
    if (!session?.isAuthenticated || !session.access_token || !user) {
      return setUploadError("Please sign in to upload a video.");
    }

    const formData = new FormData();
    formData.append("upload_name", uploadName.trim());
    formData.append("user_id", String(user.id));
    formData.append("file", uploadFile);

    try {
      setUploading(true);
      const res = await fetch(`${API_URL}/uploads/upload`, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
      if (!res.ok) throw new Error("Upload failed");
      closeUpload();
      refresh();
    } catch {
      setUploadError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const fireJobs = jobs.filter(
    (job) => job.top_class.trim().toLowerCase() === "fire",
  ).length;
  const smokeJobs = jobs.filter(
    (job) => job.top_class.trim().toLowerCase() === "smoke",
  ).length;
  const latestJob = [...jobs].sort((left, right) =>
    right._id.localeCompare(left._id),
  )[0];
  const latestUpload = latestJob
    ? findUniqueUploadByName(uploads, latestJob.upload_name)
    : undefined;

  const stats = [
    {
      value: isLoading ? "Loading" : uploads.length.toLocaleString(),
      label: "uploaded videos",
    },
    {
      value: isLoading ? "Loading" : error ? "Unavailable" : jobs.length.toLocaleString(),
      label: "processed jobs",
    },
    {
      value: isLoading ? "Loading" : error ? "Unavailable" : fireJobs.toLocaleString(),
      label: "fire classifications",
    },
    {
      value: isLoading ? "Loading" : error ? "Unavailable" : smokeJobs.toLocaleString(),
      label: "smoke classifications",
    },
  ];

  return (
    <DashboardShell
      title="Dashboard"
      statusText={
        isLoading
          ? "Loading uploads..."
          : error
            ? "Uploads unavailable"
            : `${uploads.length.toLocaleString()} uploaded videos`
      }
      actions={
        <button
          onClick={() => setAddCameraOpen(true)}
          className="flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium"
          style={{ background: colors.ember, color: colors.ash }}
        >
          <Plus size={15} />
          Add camera
        </button>
      }
    >
      <style>{`
        @keyframes overlayIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(16px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .modal-overlay { animation: overlayIn 0.2s ease-out; }
        .modal-card { animation: cardIn 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>

      {/* STAT CARDS */}
      <div className="grid sm:grid-cols-4 gap-4">
        {stats.map(({ value, label }) => (
          <div
            key={label}
            className="rounded-lg border border-white/10 p-5"
            style={{ background: colors.char }}
          >
            <div
              className="text-2xl"
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                color: colors.ember,
              }}
            >
              {value}
            </div>
            <div className="text-xs mt-1" style={{ color: colors.smoke }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* UPLOAD PANEL */}
        <div
          className="lg:col-span-1 rounded-lg border border-dashed border-white/20 p-8 flex flex-col items-center justify-center text-center"
          style={{ background: colors.char }}
        >
          <UploadCloud size={28} color={colors.smoke} />
          <p className="text-sm mt-4 mb-1">Run a detection</p>
          <p className="text-xs mb-5" style={{ color: colors.smoke }}>
            Upload a video (max {MAX_SIZE_LABEL}) or connect an RTSP feed.
          </p>
          <button
            onClick={() => setUploadOpen(true)}
            className="rounded-md px-5 py-2 text-sm font-medium w-full"
            style={{ background: colors.ember, color: colors.ash }}
          >
            Upload file
          </button>
        </div>

        {/* RECENT DETECTIONS */}
        <div
          className="lg:col-span-2 rounded-lg border border-white/10 overflow-hidden"
          style={{ background: colors.char }}
        >
          <div className="px-5 py-3 text-sm border-b border-white/10">
            Recent detections
          </div>
          <div>
            {isLoading ? (
              <p className="px-5 py-4 text-sm" style={{ color: colors.smoke }}>
                Loading uploads...
              </p>
            ) : error ? (
              <p className="px-5 py-4 text-sm" style={{ color: colors.smoke }}>
                {error}
              </p>
            ) : uploads.length === 0 ? (
              <p className="px-5 py-4 text-sm" style={{ color: colors.smoke }}>
                No uploads yet.
              </p>
            ) : (
              uploads.map((upload, index) => (
                <UploadCard
                  key={upload.id}
                  upload={upload}
                  isLast={index === uploads.length - 1}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* LATEST PROCESSING RESULT */}
      <div
        className="rounded-lg border p-5 flex items-center gap-4"
        style={{
          borderColor: colors.emberDeep,
          background: "rgba(199,62,10,0.08)",
        }}
      >
        <Flame size={20} color={colors.ember} />
        <div className="flex-1 min-w-0">
          <div
            className="text-sm truncate"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {isLoading
              ? "Loading latest processing result..."
              : latestJob
                ? `${latestJob.upload_name} · ${latestJob.top_class.trim()}`
                : "Latest processing result"}
          </div>
          <div className="text-xs mt-0.5" style={{ color: colors.smoke }}>
            {isLoading
              ? ""
              : error
                ? error
                : latestJob
                  ? `Job ${latestJob.job_id} · ${latestJob.frames.toLocaleString()} frames · ${formatAccuracy(latestJob.overall_accuracy)} accuracy`
                  : "No processed jobs yet."}
          </div>
        </div>
        {latestJob && latestUpload && (
          <Link
            href={`/dashboard/uploads/${latestUpload.id}`}
            className="text-xs px-4 py-2 rounded-md border border-white/15 shrink-0"
            style={{ color: colors.paper }}
          >
            View upload
          </Link>
        )}
      </div>

      {/* ADD CAMERA MODAL */}
      {addCameraOpen && (
        <Modal title="Add camera" onClose={() => setAddCameraOpen(false)}>
          <form className="space-y-4">
            <div>
              <label className="text-xs block mb-1.5" style={{ color: colors.smoke }}>
                Camera name
              </label>
              <input
                type="text"
                placeholder="e.g. ridge_north_cam"
                className={inputClass}
                style={{ color: colors.paper }}
              />
            </div>
            <div>
              <label className="text-xs block mb-1.5" style={{ color: colors.smoke }}>
                Stream URL
              </label>
              <input
                type="text"
                placeholder="rtsp://192.168.1.20:554/stream"
                className={inputClass}
                style={{ color: colors.paper }}
              />
            </div>
            <div>
              <label className="text-xs block mb-1.5" style={{ color: colors.smoke }}>
                Location (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. North Ridge"
                className={inputClass}
                style={{ color: colors.paper }}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAddCameraOpen(false)}
                className="flex-1 rounded-md py-2.5 text-sm border border-white/15"
                style={{ color: colors.paper }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled
                title="Camera streams are not wired up yet"
                className="flex-1 rounded-md py-2.5 text-sm font-medium disabled:opacity-40"
                style={{ background: colors.ember, color: colors.ash }}
              >
                Add camera
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* UPLOAD MODAL */}
      {uploadOpen && (
        <Modal title="Upload video" onClose={closeUpload}>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="text-xs block mb-1.5" style={{ color: colors.smoke }}>
                File name
              </label>
              <input
                type="text"
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
                placeholder="e.g. ridge_clip_01"
                className={inputClass}
                style={{ color: colors.paper }}
              />
            </div>

            <div>
              <label className="text-xs block mb-1.5" style={{ color: colors.smoke }}>
                Video file (max {MAX_SIZE_LABEL})
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2.5 text-sm transition-colors hover:border-[#ff5a1f]"
                style={{ color: colors.paper }}
              >
                <UploadCloud size={15} />
                {uploadFile ? "Change file" : "Choose file"}
              </button>
              {uploadFile && (
                <p className="text-xs mt-1.5" style={{ color: colors.smoke }}>
                  {uploadFile.name} ·{" "}
                  {(uploadFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              )}
            </div>

            {uploadError && (
              <p className="text-xs" style={{ color: colors.ember }}>
                {uploadError}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={closeUpload}
                className="flex-1 rounded-md py-2.5 text-sm border border-white/15"
                style={{ color: colors.paper }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="flex-1 rounded-md py-2.5 text-sm font-medium disabled:opacity-50"
                style={{ background: colors.ember, color: colors.ash }}
              >
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </DashboardShell>
  );
}
