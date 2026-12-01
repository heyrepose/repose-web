"use client";

import Link from "next/link";
import { DataTable, PageHeader } from "@/components/admin/ui";
import { dateTime, describeActivity } from "@/lib/admin";
import { useAdminList } from "@/lib/use-admin-list";

type Entry = {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  details: Record<string, unknown> | null;
  actor: { fullName: string };
  createdAt: string;
};

export default function AdminActivityPage() {
  const list = useAdminList<Entry>("admin-activity", "/admin/activity");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Activity"
        description="What staff have done, newest first. Entries can't be edited."
      />
      <DataTable
        title="Activity"
        list={list}
        rowKey={(e) => e.id}
        empty="Nothing recorded yet."
        columns={[
          {
            header: "When",
            cell: (e) => (
              <span className="whitespace-nowrap">{dateTime(e.createdAt)}</span>
            ),
          },
          { header: "Who", cell: (e) => e.actor.fullName },
          {
            header: "What",
            cell: (e) => (
              <span className="block min-w-[220px] break-words">
                {describeActivity(e)}
                {typeof e.details?.note === "string" ? (
                  <span className="block text-xs text-muted">
                    {e.details.note}
                  </span>
                ) : null}
              </span>
            ),
          },
          {
            header: "Record",
            cell: (e) =>
              e.targetType === "order" && e.targetId ? (
                <Link
                  href={`/admin/orders/${e.targetId}`}
                  className="font-bold text-primary underline"
                >
                  View order
                </Link>
              ) : null,
          },
        ]}
      />
    </div>
  );
}
