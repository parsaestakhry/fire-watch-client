"use client";

import { Check, LoaderCircle, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ProcessUploadButton({
  uploadId,
}: {
  uploadId: number;
}) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [hasError, setHasError] = useState(false);

  const startProcessing = async () => {
    setIsProcessing(true);
    setMessage("");
    setHasError(false);

    try {
      const response = await fetch(`/api/uploads/${uploadId}/process`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Processing request failed.");

      setMessage("Processing complete.");
      router.refresh();
    } catch {
      setHasError(true);
      setMessage("Unable to process this video.");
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
        ) : message && !hasError ? (
          <Check size={16} />
        ) : (
          <Play size={16} />
        )}
        {isProcessing ? "Processing..." : "Process video"}
      </button>
      {message && (
        <p
          className={`text-xs ${hasError ? "text-red-400" : "text-[#a89f92]"}`}
          role={hasError ? "alert" : "status"}
        >
          {message}
        </p>
      )}
    </div>
  );
}
