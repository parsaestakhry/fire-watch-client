"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import {
  Flame,
  LayoutDashboard,
  Video,
  Bell,
  Settings,
  UploadCloud,
  LogOut,
  Menu,
  X,
  Plus,
} from "lucide-react";
import { API_URL } from "../config/config";
import { getSession, verifySession } from "@/lib/session";
import { UploadCard, type UploadDTO } from "@/components/UploadCard";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
  emberDeep: "#c73e0a",
};

const MAX_SIZE = 100 * 1024 * 1024;

type UploadJobDTO = {
  _id: string;
  upload_name: string;
  job_id: string;
  frames: number;
  top_class: string;
  overall_accuracy: number;
};

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Feeds", icon: Video },
  { label: "Alerts", icon: Bell },
  { label: "Settings", icon: Settings },
];

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addCameraOpen, setAddCameraOpen] = useState(false);
  const [uploads, setUploads] = useState<UploadDTO[]>([]);
  const [uploadsLoading, setUploadsLoading] = useState(true);
  const [uploadsError, setUploadsError] = useState("");
  const [jobs, setJobs] = useState<UploadJobDTO[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [uploadsVersion, setUploadsVersion] = useState(0);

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
      return setUploadError("File must be 10 MB or smaller.");
    }
    setUploadFile(file);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName.trim()) return setUploadError("File name is required.");
    if (!uploadFile) return setUploadError("Please select a video file.");

    const session = await getSession();
    const userSession = await verifySession();

    const formData = new FormData();
    formData.append("upload_name", uploadName.trim());
    formData.append("user_id", String(userSession?.id ?? ""));
    formData.append("file", uploadFile);

    if (!session?.isAuthenticated || !session.access_token) {
      return setUploadError("Please sign in to upload a video.");
    }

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
      setUploadsLoading(true);
      setJobsLoading(true);
      setUploadsError("");
      setJobsError("");
      setUploadsVersion((version) => version + 1);
    } catch {
      setUploadError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchUploads = async () => {
      try {
        const [session, userSession] = await Promise.all([
          getSession(),
          verifySession(),
        ]);

        if (!session?.access_token || !userSession) {
          throw new Error("Please sign in to view uploads.");
        }

        const res = await fetch(
          `${API_URL}/uploads/get-uploads?id=${userSession.id}`,
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          },
        );
        if (!res.ok) throw new Error("Unable to load uploads.");

        const data: UploadDTO[] = await res.json();
        if (!cancelled) {
          setUploads(
            data.map((upload) => ({
              ...upload,
              created_at: new Date(String(upload.created_at)),
            })),
          );
          setUploadsError("");
        }

        const jobResponses = await Promise.all(
          data.map((upload) =>
            fetch(
              `${API_URL}/uploads/get-upload-jobs/${encodeURIComponent(upload.upload_name)}`,
              {
                headers: {
                  Authorization: `Bearer ${session.access_token}`,
                },
                cache: "no-store",
              },
            ),
          ),
        );
        if (jobResponses.some((response) => !response.ok)) {
          throw new Error("Unable to load processing jobs.");
        }
        const jobLists: UploadJobDTO[][] = await Promise.all(
          jobResponses.map((response) => response.json()),
        );
        if (!cancelled) setJobs(jobLists.flat());
      } catch {
        if (!cancelled) {
          setUploadsError("Unable to load uploads.");
          setJobsError("Unable to load processing jobs.");
        }
      } finally {
        if (!cancelled) {
          setUploadsLoading(false);
          setJobsLoading(false);
        }
      }
    };

    void fetchUploads();
    return () => {
      cancelled = true;
    };
  }, [uploadsVersion]);

  const fireJobs = jobs.filter(
    (job) => job.top_class.trim().toLowerCase() === "fire",
  ).length;
  const smokeJobs = jobs.filter(
    (job) => job.top_class.trim().toLowerCase() === "smoke",
  ).length;
  const latestJob = [...jobs].sort((left, right) =>
    right._id.localeCompare(left._id),
  )[0];
  const stats = [
    {
      value: uploadsLoading ? "Loading" : uploads.length.toLocaleString(),
      label: "uploaded videos",
    },
    {
      value: jobsLoading
        ? "Loading"
        : jobsError
          ? "Unavailable"
          : jobs.length.toLocaleString(),
      label: "processed jobs",
    },
    {
      value: jobsLoading
        ? "Loading"
        : jobsError
          ? "Unavailable"
          : fireJobs.toLocaleString(),
      label: "fire classifications",
    },
    {
      value: jobsLoading
        ? "Loading"
        : jobsError
          ? "Unavailable"
          : smokeJobs.toLocaleString(),
      label: "smoke classifications",
    },
  ];

  return (
    <div
      className="min-h-screen flex"
      style={{
        background: colors.ash,
        color: colors.paper,
        fontFamily: "'IBM Plex Mono', monospace",
      }}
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

      {/* SIDEBAR */}
      <aside
        className={`fixed sm:static z-40 inset-y-0 left-0 w-60 border-r border-white/10 flex flex-col transition-transform sm:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: colors.char }}
      >
        <div className="flex items-center gap-2 px-6 py-5 border-b border-white/10">
          <Flame size={20} color={colors.ember} fill={colors.ember} />
          <span
            className="text-lg font-semibold tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            EMBER
          </span>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {navItems.map(({ label, icon: Icon, active }) => (
            <a
              key={label}
              href="#"
              className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors"
              style={{
                background: active ? "rgba(255,90,31,0.12)" : "transparent",
                color: active ? colors.ember : colors.smoke,
              }}
            >
              <Icon size={16} />
              {label}
            </a>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/10">
          <a
            href="/login"
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm"
            style={{ color: colors.smoke }}
          >
            <LogOut size={16} />
            Log out
          </a>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 sm:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN */}
      <div className="flex-1 min-w-0">
        {/* TOPBAR */}
        <header
          className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 z-20"
          style={{ background: "rgba(14,13,12,0.9)" }}
        >
          <div className="flex items-center gap-3">
            <button
              className="sm:hidden"
              style={{ color: colors.paper }}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1
              className="text-lg font-semibold"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div
              className="hidden sm:flex items-center gap-2 text-xs"
              style={{ color: colors.smoke }}
            >
              {uploadsLoading
                ? "Loading uploads..."
                : uploadsError
                  ? "Uploads unavailable"
                  : `${uploads.length.toLocaleString()} uploaded videos`}
            </div>
            <button
              onClick={() => setAddCameraOpen(true)}
              className="flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium"
              style={{ background: colors.ember, color: colors.ash }}
            >
              <Plus size={15} />
              Add camera
            </button>
          </div>
        </header>

        <main className="px-6 py-8 space-y-8 max-w-6xl">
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
                Upload a video (max 10 MB) or connect an RTSP feed.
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
                {uploadsLoading ? (
                  <p
                    className="px-5 py-4 text-sm"
                    style={{ color: colors.smoke }}
                  >
                    Loading uploads...
                  </p>
                ) : uploadsError ? (
                  <p
                    className="px-5 py-4 text-sm"
                    style={{ color: colors.smoke }}
                  >
                    {uploadsError}
                  </p>
                ) : uploads.length === 0 ? (
                  <p
                    className="px-5 py-4 text-sm"
                    style={{ color: colors.smoke }}
                  >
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
            <div className="flex-1">
              <div
                className="text-sm"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {jobsLoading
                  ? "Loading latest processing result..."
                  : latestJob
                    ? `${latestJob.upload_name} · ${latestJob.top_class.trim()}`
                    : "Latest processing result"}
              </div>
              <div className="text-xs mt-0.5" style={{ color: colors.smoke }}>
                {jobsLoading
                  ? ""
                  : jobsError
                    ? jobsError
                    : latestJob
                      ? `Job ${latestJob.job_id} · ${latestJob.frames.toLocaleString()} frames · ${(latestJob.overall_accuracy <= 1 ? latestJob.overall_accuracy * 100 : latestJob.overall_accuracy).toFixed(1)}% accuracy`
                      : "No processed jobs yet."}
              </div>
            </div>
            {latestJob &&
              uploads.find(
                (upload) => upload.upload_name === latestJob.upload_name,
              ) && (
                <Link
                  href={`/dashboard/uploads/${uploads.find((upload) => upload.upload_name === latestJob.upload_name)?.id}`}
                  className="text-xs px-4 py-2 rounded-md border border-white/15"
                  style={{ color: colors.paper }}
                >
                  View upload
                </Link>
              )}
          </div>
        </main>
      </div>

      {/* ADD CAMERA MODAL */}
      {addCameraOpen && (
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
                Add camera
              </h2>
              <button
                onClick={() => setAddCameraOpen(false)}
                style={{ color: colors.smoke }}
              >
                <X size={18} />
              </button>
            </div>

            <form className="space-y-4">
              <div>
                <label
                  className="text-xs block mb-1.5"
                  style={{ color: colors.smoke }}
                >
                  Camera name
                </label>
                <input
                  type="text"
                  placeholder="e.g. ridge_north_cam"
                  className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                  style={{ color: colors.paper }}
                />
              </div>
              <div>
                <label
                  className="text-xs block mb-1.5"
                  style={{ color: colors.smoke }}
                >
                  Stream URL
                </label>
                <input
                  type="text"
                  placeholder="rtsp://192.168.1.20:554/stream"
                  className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                  style={{ color: colors.paper }}
                />
              </div>
              <div>
                <label
                  className="text-xs block mb-1.5"
                  style={{ color: colors.smoke }}
                >
                  Location (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. North Ridge"
                  className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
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
                  className="flex-1 rounded-md py-2.5 text-sm font-medium"
                  style={{ background: colors.ember, color: colors.ash }}
                >
                  Add camera
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPLOAD MODAL */}
      {uploadOpen && (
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
                Upload video
              </h2>
              <button onClick={closeUpload} style={{ color: colors.smoke }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label
                  className="text-xs block mb-1.5"
                  style={{ color: colors.smoke }}
                >
                  File name
                </label>
                <input
                  type="text"
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder="e.g. ridge_clip_01"
                  className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                  style={{ color: colors.paper }}
                />
              </div>

              <div>
                <label
                  className="text-xs block mb-1.5"
                  style={{ color: colors.smoke }}
                >
                  Video file (max 10 MB)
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
          </div>
        </div>
      )}
    </div>
  );
}
