import Link from "next/link";
import type { UploadDTO } from "@/lib/alerts";
import { colors } from "@/lib/theme";

export type { UploadDTO };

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
          <div className="truncate" style={{ color: colors.paper }}>
            {upload.upload_name}
          </div>
          <div className="text-xs mt-0.5" style={{ color: colors.smoke }}>
            {upload.created_at.toLocaleString()}
          </div>
        </div>
        <Link
          href={`/dashboard/uploads/${upload.id}`}
          className="shrink-0 text-xs"
          style={{ color: colors.ember }}
        >
          View video
        </Link>
      </div>
      {!isLast && (
        <div className="h-px" style={{ background: "var(--fw-line)" }} />
      )}
    </div>
  );
}
