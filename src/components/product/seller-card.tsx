import Image from "@/components/ui/image";
import Link from "next/link";

type Props = {
  seller: {
    id: string;
    username: string;
    avatarUrl?: string | null;
    ratingAvg?: number;
    ratingCount?: number;
    reviewCount?: number;
  };
};

export function SellerCard({ seller }: Props) {
  const reviewCount = seller.reviewCount ?? seller.ratingCount;

  return (
    <Link
      href={`/seller/${seller.username}`}
      className="group mt-6 flex items-center justify-between gap-3 rounded-[18px] border border-card-border bg-surface p-5 transition-colors hover:border-primary"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-accent-soft">
          {seller.avatarUrl ? (
            <Image
                src={seller.avatarUrl}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-primary">
              {seller.username.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Sold by
          </p>
          <p className="truncate text-sm font-bold text-text">
            @{seller.username}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5 text-xs text-muted">
            {seller.ratingAvg != null && (
              <span className="font-medium text-primary">
                {Number(seller.ratingAvg).toFixed(1)}★
              </span>
            )}
            {reviewCount ? (
              <span>
                ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
              </span>
            ) : (
              <span>New seller</span>
            )}
          </div>
        </div>
      </div>

      <span className="shrink-0 rounded-pill border-[1.5px] border-primary px-4 py-2 text-xs font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-surface">
        View closet
      </span>
    </Link>
  );
}
