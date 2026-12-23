"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { apiFetch, getErrorToastMessage } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const { toast } = useToast();
  const user = useAuthStore((s) => s.user);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const effectiveName = name || user?.fullName || "";
  const effectiveEmail = email || user?.email || "";

  function validate(): Errors {
    const next: Errors = {};
    if (effectiveName.trim().length < 2) next.name = "Enter your name.";
    if (!EMAIL_RE.test(effectiveEmail.trim()))
      next.email = "Enter a valid email address.";
    if (message.trim().length < 10)
      next.message = "Tell us a little more (at least 10 characters).";
    return next;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await apiFetch<{ sent: boolean }>("/contact", {
        method: "POST",
        body: JSON.stringify({
          name: effectiveName.trim(),
          email: effectiveEmail.trim(),
          subject: subject.trim() || undefined,
          message: message.trim(),
          website,
        }),
      });
      setSent(true);
    } catch (err) {
      toast(
        getErrorToastMessage(err, "Could not send your message. Try again."),
        "error",
        err,
      );
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        className="rounded-card border border-card-border bg-accent-soft p-6"
      >
        <p className="font-bold text-text">Message sent</p>
        <p className="mt-1 text-sm text-text">
          Thanks for writing. We will reply to {effectiveEmail.trim()}.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Input
        label="Your name"
        name="name"
        autoComplete="name"
        value={effectiveName}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        maxLength={80}
      />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={effectiveEmail}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <Input
        label="Subject (optional)"
        name="subject"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        maxLength={120}
      />
      <Textarea
        label="Message"
        name="message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        error={errors.message}
        maxLength={4000}
      />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this field empty
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>
      <Button type="submit" disabled={busy} className="min-h-[44px] self-start">
        {busy ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
