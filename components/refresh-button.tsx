"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function RefreshButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleRefresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleRefresh}
      disabled={isPending}
      title="Refresh latest data"
      className="inline-flex items-center gap-1.5 rounded-full border border-[#e7e0d6] bg-white px-3 py-1 text-[11px] font-medium text-[#575047] hover:bg-[#faf6ef] hover:text-[#181613] transition-colors disabled:opacity-60"
    >
      <RefreshCw
        className={`h-3.5 w-3.5 ${isPending ? "animate-spin text-[#9a6e24]" : ""}`}
      />
      {!compact && <span>{isPending ? "Refreshing..." : "Refresh"}</span>}
    </button>
  );
}
