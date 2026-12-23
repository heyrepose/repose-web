"use client";

import Image from "@/components/ui/image";
import Link from "next/link";
import { useState } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { PanelHeader } from "@/components/profile/panel-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadMore } from "@/components/ui/load-more";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";

type Person = {
  id: string;
  fullName: string;
  username?: string | null;
  avatarUrl?: string | null;
  since: string;
};

type Tab = "following" | "blocks" | "saved-searches";

type SavedSearch = { id: string; label: string; queryString: string; createdAt: string };

function SavedSearches() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["saved-searches"],
    queryFn: () => apiFetch<SavedSearch[]>("/users/me/saved-searches"),
  });
  const remove = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/users/me/saved-searches/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved-searches"] }),
    onError: (e) => toast("Could not remove", "error", e),
  });
  const rows = list.data ?? [];

  if (list.isLoading) return <p className="text-sm text-muted">Loading…</p>;
  if (!rows.length)
    return (
      <EmptyState
        title="No saved searches"
        description="Search for something, then choose “Notify me about new matches”. We will tell you when new items arrive."
      />
    );
  return (
    <ul className="flex flex-col divide-y divide-card-border rounded-card border border-card-border bg-surface">
      {rows.map((s) => (
        <li key={s.id} className="flex items-center gap-3 p-4">
          <Link
            href={`/search?${s.queryString}`}
            className="min-w-0 flex-1 truncate font-semibold hover:underline"
          >
            {s.label}
          </Link>
          <Button
            variant="outline"
            disabled={remove.isPending}
            onClick={() => remove.mutate(s.id)}
          >
            Remove
          </Button>
        </li>
      ))}
    </ul>
  );
}

function usePeople(tab: "following" | "blocks") {
  return useInfiniteQuery({
    queryKey: [tab === "following" ? "following" : "blocks"],
    initialPageParam: "",
    queryFn: ({ pageParam }) =>
      apiFetchWithMeta<Person[]>(
        `/users/me/${tab}?limit=20${pageParam ? `&cursor=${encodeURIComponent(pageParam)}` : ""}`,
      ),
    getNextPageParam: (last) => last.meta?.nextCursor ?? undefined,
  });
}

export default function PeoplePage() {
  const [tab, setTab] = useState<Tab>("following");
  const { toast } = useToast();
  const qc = useQueryClient();
  const peopleTab = tab === "saved-searches" ? "following" : tab;
  const list = usePeople(peopleTab);
  const people = list.data?.pages.flatMap((p) => p.data) ?? [];

  const undo = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/users/${id}/${peopleTab === "following" ? "follow" : "block"}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [peopleTab === "following" ? "following" : "blocks"] });
      qc.invalidateQueries({ queryKey: ["following-feed"] });
      qc.invalidateQueries({ queryKey: ["relationship"] });
    },
    onError: (e) => toast("Could not update", "error", e),
  });

  return (
    <div className="flex flex-col gap-6">
      <PanelHeader
        eyebrow="Settings"
        title="Following, blocked & saved searches"
        subtitle="Sellers you follow show up on the home page. Blocked people cannot message you or buy from you, and you cannot do either with them."
      />
      <Segmented<Tab>
        label="People"
        value={tab}
        onChange={setTab}
        options={[
          { value: "following", label: "Following" },
          { value: "blocks", label: "Blocked" },
          { value: "saved-searches", label: "Saved searches" },
        ]}
      />

      {tab === "saved-searches" ? (
        <SavedSearches />
      ) : list.isLoading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : people.length === 0 ? (
        <EmptyState
          title={tab === "following" ? "Not following anyone yet" : "No blocked people"}
          description={
            tab === "following"
              ? "Follow a seller from their profile to see their new items here."
              : "People you block will appear here."
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-card-border rounded-card border border-card-border bg-surface">
          {people.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-4">
              {p.avatarUrl ? (
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-accent-soft">
                  <Image src={p.avatarUrl} alt="" fill sizes="44px" className="object-cover" />
                </span>
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-primary">
                  {p.fullName.slice(0, 2).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                {tab === "following" && p.username ? (
                  <Link href={`/seller/${p.username}`} className="block truncate font-semibold hover:underline">
                    {p.fullName}
                  </Link>
                ) : (
                  <p className="truncate font-semibold">{p.fullName}</p>
                )}
                {p.username ? <p className="truncate text-sm text-muted">@{p.username}</p> : null}
              </div>
              <Button
                variant="outline"
                disabled={undo.isPending}
                onClick={() => undo.mutate(p.id)}
              >
                {tab === "following" ? "Unfollow" : "Unblock"}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {tab !== "saved-searches" ? <LoadMore list={list} /> : null}
    </div>
  );
}
