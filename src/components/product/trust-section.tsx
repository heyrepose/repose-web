import { ShieldCheck } from "lucide-react";

export function TrustSection() {
  return (
    <div className="mt-5 flex items-start gap-3 rounded-[16px] bg-tint p-4">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <p className="text-[13px] leading-relaxed text-text">
        <strong className="text-text font-semibold">Protected payment.</strong>{" "}
        Your money is held until you confirm delivery. Condition is described by
        the seller.
      </p>
    </div>
  );
}
