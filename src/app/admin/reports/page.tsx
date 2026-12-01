"use client";

import Link from "next/link";
import { ModerateListing } from "@/components/admin/moderate-listing";
import { DataTable, PageHeader } from "@/components/admin/ui";
import { dateTime } from "@/lib/admin";
import { useAdminList } from "@/lib/use-admin-list";

type Report = {
  listingId: string;
  title: string | null;
  flagReason: string | null;
  reportedAt: string;
};

export default function AdminReportsPage() {
  const list = useAdminList<Report>("admin-reports", "/admin/reports");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Reported listings"
        description="Listings flagged by shoppers, waiting for a decision."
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
            header: "Reason",
            cell: (r) => (
              <span className="block min-w-[200px] break-words">
                {r.flagReason ?? "Not given"}
              </span>
            ),
          },
          {
            header: "Reported",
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
