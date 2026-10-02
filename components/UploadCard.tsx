import Link from "next/link";

export interface UploadDTO {
  id: number;
  upload_path: string;
  upload_name: string;
  user_id: number;
  created_at: Date;
}

export function UploadCard({
  upload,
  isLast,
}: {
  upload: UploadDTO;
  isLast: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
        <div className="min-w-0">
          <div className="truncate" style={{ color: "#efe6d8" }}>
            {upload.upload_name}
          </div>
          <div className="text-xs mt-0.5" style={{ color: "#a89f92" }}>
            {upload.created_at.toLocaleString()}
          </div>
        </div>
        <Link
          href={`/dashboard/uploads/${upload.id}`}
          className="shrink-0 text-xs"
          style={{ color: "#ff5a1f" }}
        >
          View video
        </Link>
      </div>
      {!isLast && (
        <div className="h-px" style={{ background: "rgba(239,230,216,0.1)" }} />
      )}
    </div>
  );
}
