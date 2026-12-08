"use client";

import Link from "next/link";
import { ModerateListing } from "@/components/admin/moderate-listing";
import { DataTable, PageHeader, StatusBadge } from "@/components/admin/ui";
import { dateTime } from "@/lib/admin";
import { reportReasonText } from "@/lib/report-reasons";
import { useAdminList } from "@/lib/use-admin-list";

type Report = {
  listingId: string;
  title: string | null;
  status: "ACTIVE" | "FLAGGED";
  /** Different people who reported it. */
  reportCount: number;
  needsReview: boolean;
  reasons: string[];
  reportedAt: string;
};

export default function AdminReportsPage() {
  const list = useAdminList<Report>("admin-reports", "/admin/reports");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Reported listings"
        description="Reported listings stay live until you decide. Those reported by several people are marked for review."
      />
      <DataTable
        title="Open reports"
        list={list}
        rowKey={(r) => r.listingId}
        empty="No open reports."
        columns={[
          {
            header: "Item",
            cell: (r) => (
              <Link
                href={`/listing/${r.listingId}`}
                target="_blank"
                className="block min-w-[160px] font-semibold hover:underline"
              >
                {r.title || "Untitled listing"}
              </Link>
            ),
          },
          {
            header: "Reports",
            cell: (r) => (
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-bold tabular-nums">
                  {r.reportCount || 1}
                </span>
                {r.needsReview ? (
                  <StatusBadge
                    status="FLAGGED"
                    label={r.status === "FLAGGED" ? "Hidden" : "Needs review"}
                  />
                ) : null}
              </span>
            ),
          },
          {
            header: "Reasons",
            cell: (r) => (
              <span className="flex min-w-[200px] flex-col gap-1 break-words">
                {r.reasons.length
                  ? r.reasons.map((reason, i) => (
                      <span key={i}>{reportReasonText(reason)}</span>
                    ))
                  : "Not given"}
              </span>
            ),
          },
          {
            header: "Last reported",
            cell: (r) => (
              <span className="whitespace-nowrap">
                {dateTime(r.reportedAt)}
              </span>
            ),
          },
          {
            header: "Decision",
            cell: (r) => (
              <span className="flex gap-2">
                <ModerateListing
                  listingId={r.listingId}
                  title={r.title || "Untitled listing"}
                  canRemove
                  restoreLabel="Keep live"
                />
              </span>
            ),
          },
        ]}
      />
    </div>
  );
}
