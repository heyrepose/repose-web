"use client";

import Image from "@/components/ui/image";
import { FormSkeleton } from "@/components/ui/page-skeletons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { uploadToCloudinary, type SignedUpload } from "@/lib/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { PanelHeader } from "@/components/profile/panel-header";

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
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (data) {
      reset({
        fullName: data.fullName,
        bio: data.bio ?? "",
      });
    }
  }, [data, reset]);

  const bioLength = watch("bio")?.length ?? 0;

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
    return <FormSkeleton fields={5} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PanelHeader
        eyebrow="Account"
        title="Edit profile"
        subtitle="This is how buyers and sellers see you."
      />

      <div className="flex flex-col items-center gap-5 rounded-[22px] bg-bg p-6 text-center sm:flex-row sm:gap-6 sm:text-left">
        <button
          type="button"
          aria-label="Change photo"
          disabled={photo.isPending}
          onClick={() => fileRef.current?.click()}
          className="group relative h-28 w-28 shrink-0 rounded-full"
        >
          <span className="relative block h-full w-full overflow-hidden rounded-full bg-surface ring-4 ring-primary">
            {data?.avatarUrl ? (
              <Image
                  src={data.avatarUrl}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-4xl font-bold text-primary">
                {data?.fullName?.slice(0, 1).toUpperCase()}
              </span>
            )}
          </span>
          <span className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-surface shadow-md ring-4 ring-bg transition-transform group-hover:scale-110">
            <Camera className="h-4 w-4" />
          </span>
        </button>
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold">{data?.fullName}</p>
          <p className="mt-0.5 text-sm text-muted">
            JPG or PNG, up to {MAX_PHOTO_MB} MB.
          </p>
          <button
            type="button"
            disabled={photo.isPending}
            onClick={() => fileRef.current?.click()}
            className="mt-3 inline-flex h-9 items-center rounded-pill bg-surface px-5 text-[13px] font-semibold text-primary transition-colors hover:bg-primary hover:text-surface disabled:opacity-60"
          >
            {photo.isPending
              ? "Uploading…"
              : data?.avatarUrl
                ? "Change photo"
                : "Upload photo"}
          </button>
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

      <form
        onSubmit={handleSubmit((v) => save.mutate(v))}
        className="flex flex-col gap-5"
      >
        <Input
          label="Full name"
          hint="Shown on your profile and listings."
          className="border-transparent bg-bg"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <div>
          <Textarea
            label="Bio"
            placeholder="Tell buyers what you love and what you sell…"
            maxLength={300}
            className="min-h-[140px] rounded-[16px] border-transparent bg-bg px-4 focus:ring-2 focus:ring-accent-soft"
            error={errors.bio?.message}
            {...register("bio")}
          />
          <p className="mt-1.5 text-right text-xs tabular-nums text-muted">
            {bioLength}/300
          </p>
        </div>
        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            className="w-full sm:w-auto sm:px-12"
            disabled={isSubmitting || save.isPending || !isDirty}
          >
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
}
