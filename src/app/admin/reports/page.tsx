"use client";

import Link from "next/link";
import { ModerateListing } from "@/components/admin/moderate-listing";
import { DataTable, PageHeader, StatusBadge } from "@/components/admin/ui";
import { dateTime } from "@/lib/admin";
import { reportReasonText } from "@/lib/report-reasons";
import { userReportReasonText } from "@/lib/user-report-reasons";
import { ResolveUserReports } from "@/components/admin/resolve-user-reports";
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

type UserReport = {
  userId: string;
  fullName: string;
  username: string | null;
  status: string | null;
  openReportCount: number;
  lastReportedAt: string | null;
  reasons: string[];
};

export default function AdminReportsPage() {
  const list = useAdminList<Report>("admin-reports", "/admin/reports");
  const userList = useAdminList<UserReport>("admin-user-reports", "/admin/user-reports");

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
      <DataTable
        title="Reported people"
        list={userList}
        rowKey={(r) => r.userId}
        empty="No reported people."
        columns={[
          {
            header: "Person",
            cell: (r) => (
              <span className="block min-w-[160px]">
                <span className="font-semibold">{r.fullName}</span>
                {r.username ? (
                  <span className="block text-muted">@{r.username}</span>
                ) : null}
              </span>
            ),
          },
          {
            header: "Reports",
            cell: (r) => (
              <span className="font-bold tabular-nums">{r.openReportCount}</span>
            ),
          },
          {
            header: "Reasons",
            cell: (r) => (
              <span className="flex min-w-[200px] flex-col gap-1 break-words">
                {r.reasons.map((reason, i) => (
                  <span key={i}>{userReportReasonText(reason)}</span>
                ))}
              </span>
            ),
          },
          {
            header: "Last reported",
            cell: (r) => (
              <span className="whitespace-nowrap">
                {r.lastReportedAt ? dateTime(r.lastReportedAt) : ""}
              </span>
            ),
          },
          {
            header: "Decision",
            cell: (r) => (
              <span className="flex flex-wrap gap-2">
                <Link
                  href="/admin/customers"
                  className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary underline underline-offset-4"
                >
                  Find in customers
                </Link>
                <ResolveUserReports userId={r.userId} name={r.fullName} />
              </span>
            ),
          },
        ]}
      />
    </div>
  );
}
