"use client";

import { useQuery } from "@tanstack/react-query";
import { ModerateListing } from "@/components/admin/moderate-listing";
import { apiFetch } from "@/lib/api-client";
import { LoadError, PageLoader } from "@/components/ui/loading";

type Report = {
  listingId: string;
  title: string;
  flagReason: string;
  reportedAt: string;
};

export default function AdminReportsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: () => apiFetch<Report[]>("/admin/reports?limit=40"),
  });

  return (
    <div>
      <h1 className="font-display text-2xl">Reports</h1>
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError
          message="Could not load reports."
          onRetry={() => void refetch()}
        />
      ) : !data?.length ? (
        <p className="mt-8 text-sm text-muted">No open reports.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {data.map((r) => (
            <li
              key={`${r.listingId}-${r.reportedAt}`}
              className="rounded-card border border-card-border bg-surface p-4 text-sm shadow-card"
            >
              <p className="font-medium">{r.title}</p>
              <p className="text-muted">{r.flagReason}</p>
              <p className="mt-1 text-xs text-muted">
                {new Date(r.reportedAt).toLocaleString("en-GB")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <ModerateListing
                  listingId={r.listingId}
                  title={r.title}
                  canRemove
                  restoreLabel="Keep live"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
