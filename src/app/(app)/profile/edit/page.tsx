"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { uploadToCloudinary, type SignedUpload } from "@/lib/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { PageHeader } from "@/components/ui/page-header";

const schema = z.object({
  fullName: z.string().min(2).max(80),
  bio: z.string().max(300).optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

const MAX_PHOTO_MB = 5;

type Me = {
  fullName: string;
  bio?: string | null;
  avatarUrl?: string | null;
};

export default function EditProfilePage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch<Me>("/users/me"),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (data) {
      reset({
        fullName: data.fullName,
        bio: data.bio ?? "",
      });
    }
  }, [data, reset]);

  const save = useMutation({
    mutationFn: (values: FormValues) =>
      apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          fullName: values.fullName,
          bio: values.bio || undefined,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast("Profile updated", "success");
    },
    onError: (e) => toast("Could not save profile", "error", e),
  });

  const fileRef = useRef<HTMLInputElement>(null);
  const photo = useMutation({
    mutationFn: async (file: File) => {
      if (!file.type.startsWith("image/")) {
        throw new Error("Choose an image file.");
      }
      if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        throw new Error(`Choose a photo under ${MAX_PHOTO_MB} MB.`);
      }
      const signed = await apiFetch<SignedUpload>(
        "/users/me/avatar/upload-url",
        { method: "POST" },
      );
      const avatarUrl = await uploadToCloudinary(file, signed);
      await apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ avatarUrl }),
      });
      return avatarUrl;
    },
    onSuccess: (avatarUrl) => {
      useAuthStore.setState(({ user }) => ({
        user: user ? { ...user, avatarUrl } : user,
      }));
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      toast("Photo updated", "success");
    },
    onError: (e) => toast("Could not upload photo", "error", e),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <PageHeader
        title="Edit profile"
        subtitle="This is how buyers and sellers see you."
        crumbs={[
          { label: "Account", href: "/profile" },
          { label: "Edit profile" },
        ]}
      />
      <form
        onSubmit={handleSubmit((v) => save.mutate(v))}
        className="flex flex-col gap-5 rounded-card border border-card-border bg-surface p-5 shadow-card md:p-8"
      >
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-accent-soft">
            {data?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.avatarUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-2xl font-bold text-primary">
                {data?.fullName?.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-bold">{data?.fullName}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              disabled={photo.isPending}
              onClick={() => fileRef.current?.click()}
            >
              {photo.isPending
                ? "Uploading…"
                : data?.avatarUrl
                  ? "Change photo"
                  : "Upload photo"}
            </Button>
            <p className="mt-1 text-xs text-muted">
              JPG or PNG, up to {MAX_PHOTO_MB} MB.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) photo.mutate(file);
              }}
            />
          </div>
        </div>
        <Input
          label="Full name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Textarea
          label="Bio"
          error={errors.bio?.message}
          {...register("bio")}
        />
        <Button
          type="submit"
          className="sm:self-end sm:px-12"
          disabled={isSubmitting || save.isPending}
        >
          Save changes
        </Button>
      </form>
    </div>
  );
}
