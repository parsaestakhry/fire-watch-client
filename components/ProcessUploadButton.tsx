"use client";

import { Check, LoaderCircle, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type ProcessJobResult = {
  upload_name: string;
  job_id: string;
  frames: number;
  top_class: string;
  overall_accuracy: number;
};

export default function ProcessUploadButton({
  uploadId,
}: {
  uploadId: number;
}) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [jobResult, setJobResult] = useState<ProcessJobResult | null>(null);
  const [error, setError] = useState("");

  const startProcessing = async () => {
    setIsProcessing(true);
    setJobResult(null);
    setError("");

    try {
      const response = await fetch(`/api/uploads/${uploadId}/process`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Processing request failed.");

      const result: ProcessJobResult = await response.json();
      setJobResult(result);
      router.refresh();
    } catch {
      setError("Unable to process this video.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={startProcessing}
        disabled={isProcessing}
        className="inline-flex items-center gap-2 rounded-md bg-[#ff5a1f] px-4 py-2 text-sm font-medium text-[#0e0d0c] transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
      >
        {isProcessing ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : jobResult ? (
          <Check size={16} />
        ) : (
          <Play size={16} />
        )}
        {isProcessing ? "Processing..." : "Process video"}
      </button>
      {error && (
        <p className="text-xs text-red-400" role="alert">
          {error}
        </p>
      )}
      {jobResult && (
        <dl
          className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-[#a89f92]"
          role="status"
        >
          <dt>Upload</dt>
          <dd className="text-[#efe6d8]">{jobResult.upload_name}</dd>
          <dt>Job ID</dt>
          <dd className="break-all text-[#efe6d8]">{jobResult.job_id}</dd>
          <dt>Frames</dt>
          <dd className="text-[#efe6d8]">{jobResult.frames}</dd>
          <dt>Top class</dt>
          <dd className="text-[#efe6d8]">{jobResult.top_class.trim()}</dd>
          <dt>Accuracy</dt>
          <dd className="text-[#efe6d8]">
            {`${(jobResult.overall_accuracy <= 1
              ? jobResult.overall_accuracy * 100
              : jobResult.overall_accuracy
            ).toFixed(1)}%`}
          </dd>
        </dl>
      )}
    </div>
  );
}
