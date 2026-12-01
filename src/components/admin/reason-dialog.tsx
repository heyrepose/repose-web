"use client";

import { useEffect, useState } from "react";
import { FIELD, Field } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogActions } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

/** Confirms an action and records why, for the activity log. */
export function ReasonDialog({
  open,
  title,
  description,
  confirmLabel,
  busy,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  useEffect(() => {
    if (open) setReason("");
  }, [open]);

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={title}
      footer={
        <DialogActions>
          <Button
            variant="outline"
            className="flex-1"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={busy}
            onClick={() => onConfirm(reason.trim())}
          >
            {busy ? <Spinner className="h-4 w-4" /> : null}
            {confirmLabel}
          </Button>
        </DialogActions>
      }
    >
      <p className="text-muted">{description}</p>
      <div className="mt-3">
        <Field label="Reason (optional)" hint="Staff only. Kept in the record.">
          <input
            className={FIELD}
            value={reason}
            maxLength={2000}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
      </div>
    </Dialog>
  );
}
