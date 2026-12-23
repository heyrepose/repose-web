import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading placeholders that copy the layout of the page they stand in for, so nothing
 * jumps when the real content arrives. Sizes follow the real components.
 */

const wrap = (label = "Loading") => ({ role: "status", "aria-label": label }) as const;

/** Heading block used by PanelHeader (profile panels). */
export function PanelHeaderSkeleton({ action = false }: { action?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-8 w-56 md:h-9" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      {action ? <Skeleton className="h-10 w-36 rounded-pill" /> : null}
    </div>
  );
}

/** Heading block used by PageHeader (cart, saved...). */
export function PageHeaderSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-8 w-44 md:h-10" />
      <Skeleton className="h-4 w-64 max-w-full" />
    </div>
  );
}

/** Orders list: framed rows with a 4:5 thumbnail, two text lines and a price. */
export function OrderRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul
      {...wrap("Loading orders")}
      className="overflow-hidden rounded-[16px] border border-card-border"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <li
          key={i}
          className="flex items-center gap-3 border-b border-card-border px-3 py-2.5 last:border-b-0 sm:gap-4 sm:px-4"
        >
          <Skeleton className="aspect-[4/5] w-12 shrink-0 rounded-[8px] sm:w-14" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <div className="flex gap-2">
              <Skeleton className="h-4 w-20 rounded-pill" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
          <Skeleton className="h-5 w-16" />
        </li>
      ))}
    </ul>
  );
}

/** Notifications: round icon, title, two-line body, date at the end. */
export function NotificationRowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <ul
      {...wrap("Loading notifications")}
      className="overflow-hidden rounded-[16px] border border-card-border bg-surface"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <li
          key={i}
          className="flex items-start gap-3 border-b border-card-border px-3.5 py-2.5 last:border-b-0 sm:px-4"
        >
          <Skeleton className="mt-0.5 h-8 w-8 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-5/6" />
          </div>
          <Skeleton className="h-3 w-16 self-center" />
        </li>
      ))}
    </ul>
  );
}

/** Conversation list: portrait thumbnail, name, last message. */
export function ConversationRowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <ul {...wrap("Loading conversations")}>
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="h-16 w-[52px] shrink-0" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A chat thread: bubbles alternating sides. */
export function ThreadSkeleton() {
  const bubbles = [
    ["justify-start", "w-2/3"],
    ["justify-end", "w-1/2"],
    ["justify-start", "w-1/2"],
    ["justify-end", "w-3/5"],
    ["justify-start", "w-2/5"],
  ];
  return (
    <div {...wrap("Loading messages")} className="flex min-h-full flex-col justify-end gap-3">
      {bubbles.map(([side, width], i) => (
        <div key={i} className={cn("flex", side)}>
          <Skeleton className={cn("h-11 max-w-[75%] rounded-[18px]", width)} />
        </div>
      ))}
    </div>
  );
}

/** Bag: item cards on the left, order summary on the right. */
export function CartSkeleton() {
  return (
    <div {...wrap("Loading your bag")} className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageHeaderSkeleton />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <ul className="flex flex-col gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <li
              key={i}
              className="flex gap-3 rounded-[16px] border border-card-border bg-surface p-3 sm:gap-4"
            >
              <Skeleton className="aspect-[4/5] w-[72px] shrink-0 self-start rounded-[10px] sm:w-20" />
              <div className="flex-1 space-y-2 py-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="mt-3 h-8 w-32 rounded-pill" />
              </div>
            </li>
          ))}
        </ul>
        <div className="space-y-3 rounded-[20px] border border-card-border bg-surface p-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-px w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-[52px] w-full rounded-pill" />
        </div>
      </div>
    </div>
  );
}

/** Checkout: step bar, then a main column and a summary sidebar. */
export function CheckoutSkeleton() {
  return (
    <div {...wrap("Loading checkout")} className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="mx-auto flex w-full max-w-md items-center gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-8 flex-1 rounded-pill" />
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <Skeleton className="h-6 w-44" />
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-[18px]" />
          ))}
          <Skeleton className="h-40 w-full rounded-[18px]" />
        </div>
        <div className="space-y-3 rounded-[20px] border border-card-border bg-surface p-5">
          <Skeleton className="h-5 w-32" />
          <div className="flex gap-3">
            <Skeleton className="aspect-[4/5] w-16 rounded-[8px]" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
          <Skeleton className="h-px w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-[52px] w-full rounded-pill" />
        </div>
      </div>
    </div>
  );
}

/** One order: status card and items on the left, actions and summary on the right. */
export function OrderDetailSkeleton() {
  return (
    <div {...wrap("Loading order")} className="mx-auto flex max-w-6xl flex-col gap-8">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-28 w-full rounded-[18px]" />
          <div className="flex gap-4 rounded-[18px] border border-card-border bg-surface p-4">
            <Skeleton className="aspect-[4/5] w-20 shrink-0 rounded-[12px]" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-40 w-full rounded-[18px]" />
        </div>
        <div className="space-y-3 rounded-[24px] border border-card-border bg-surface p-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-[52px] w-full rounded-pill" />
        </div>
      </div>
    </div>
  );
}

/** My listings: divided rows with a larger 4:5 thumbnail, title, price and actions. */
export function ListingRowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <ul {...wrap("Loading listings")} className="divide-y divide-card-border">
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex gap-4 py-4">
          <Skeleton className="aspect-[4/5] w-20 shrink-0 self-start rounded-[12px] sm:w-24" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-5 w-14" />
            </div>
            <Skeleton className="h-5 w-20 rounded-pill" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-9 w-20 rounded-pill" />
              <Skeleton className="h-9 w-20 rounded-pill" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Saved addresses: two-column cards with a round icon. */
export function AddressCardsSkeleton({ cards = 2 }: { cards?: number }) {
  return (
    <ul {...wrap("Loading addresses")} className="grid gap-3 sm:grid-cols-2">
      {Array.from({ length: cards }).map((_, i) => (
        <li key={i} className="rounded-[18px] bg-bg p-5">
          <div className="flex items-start gap-3">
            <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-5/6" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Wallet: balance card, a payout card, withdraw card and the ledger. */
export function WalletSkeleton() {
  return (
    <div {...wrap("Loading wallet")} className="flex flex-col gap-6">
      <PanelHeaderSkeleton />
      <Skeleton className="h-36 w-full rounded-[22px]" />
      <Skeleton className="h-24 w-full rounded-[18px]" />
      <Skeleton className="h-40 w-full rounded-[18px]" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <ul className="divide-y divide-card-border">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="flex items-center gap-4 py-3.5">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-5 w-16" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Seller dashboard: header, badge row, four stat tiles, two money cards, chart, lists. */
export function DashboardSkeleton() {
  return (
    <div {...wrap("Loading dashboard")} className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PanelHeaderSkeleton action />
      <Skeleton className="h-7 w-48 rounded-pill" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[116px] rounded-[18px]" />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Skeleton className="h-32 rounded-[22px]" />
        <Skeleton className="h-32 rounded-[22px]" />
      </div>
      <Skeleton className="h-40 w-full rounded-[18px]" />
      <ListingRowsSkeleton rows={2} />
    </div>
  );
}

/** A form page: heading, then label and field pairs. */
export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div {...wrap("Loading form")} className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <PanelHeaderSkeleton />
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-12 w-full" />
        </div>
      ))}
      <Skeleton className="h-[52px] w-40 rounded-pill" />
    </div>
  );
}

/** Settings and similar: heading and tappable rows with an icon. */
export function SettingsRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div {...wrap("Loading settings")} className="flex flex-col gap-6">
      <PanelHeaderSkeleton />
      <ul className="divide-y divide-card-border">
        {Array.from({ length: rows }).map((_, i) => (
          <li key={i} className="flex min-h-[64px] items-center gap-4 py-3">
            <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Category or search results: heading, filter row and a product grid come from GridSkeleton. */
export function ResultsHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-9 w-56" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-[34px] w-24 shrink-0 rounded-pill" />
        ))}
      </div>
    </div>
  );
}

/** Full-bleed banner shared by the profile and seller pages (same heights as the real banner). */
function BannerSkeleton() {
  return <Skeleton className="h-40 w-full rounded-none sm:h-52 md:h-60 lg:h-72" />;
}

/** Round avatar that overlaps the banner, sized like the real one. */
function AvatarSkeleton() {
  return (
    <div className="relative z-10 -mt-20 h-40 w-40 lg:-mt-32 lg:h-56 lg:w-56">
      <Skeleton className="h-full w-full rounded-full ring-[5px] ring-surface" />
    </div>
  );
}

/**
 * The whole /profile page: banner, avatar, name and side menu on the left, and the
 * overview panel on the right. Tall enough that the footer stays where it will be.
 */
export function ProfileHubSkeleton() {
  return (
    <div
      {...wrap("Loading your profile")}
      className="relative left-1/2 -ml-[50vw] -mt-4 w-screen"
    >
      <BannerSkeleton />
      <div className="mx-auto grid w-full max-w-[1200px] gap-x-10 px-5 sm:px-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:px-10">
        <aside className="min-w-0 lg:pb-10">
          <AvatarSkeleton />
          <Skeleton className="mt-5 h-9 w-56 max-w-full" />
          <Skeleton className="mt-3 h-4 w-32" />
          <Skeleton className="mt-2 h-4 w-28" />

          {/* Phones and tablets: a row of pills */}
          <div className="mt-6 flex gap-2 overflow-hidden lg:hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-24 shrink-0 rounded-pill" />
            ))}
          </div>

          {/* Desktop: grouped menu */}
          <div className="mt-8 hidden lg:block">
            <Skeleton className="h-[52px] w-full rounded-[14px]" />
            {[4, 4].map((rows, g) => (
              <div key={g} className="mt-6">
                <Skeleton className="mb-3 ml-3 h-3 w-16" />
                <div className="flex flex-col gap-1">
                  {Array.from({ length: rows }).map((_, i) => (
                    <Skeleton key={i} className="h-[52px] w-full rounded-[14px]" />
                  ))}
                </div>
              </div>
            ))}
            <Skeleton className="mt-8 h-[52px] w-full rounded-pill" />
          </div>
        </aside>

        <section className="mb-10 mt-6 min-w-0 self-start rounded-[24px] border border-card-border bg-surface p-5 sm:p-8 lg:mt-8">
          <PanelBodySkeleton />
        </section>
      </div>
    </div>
  );
}

/** The overview panel: heading, three stat tiles, then two cards. */
export function PanelBodySkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <PanelHeaderSkeleton />
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-[150px] rounded-[18px] sm:h-[170px]" />
        ))}
      </div>
      <Skeleton className="h-32 w-full rounded-[22px]" />
      <Skeleton className="h-28 w-full rounded-[18px]" />
      <Skeleton className="h-28 w-full rounded-[18px]" />
    </div>
  );
}

/** A tab inside the profile hub: heading and framed rows. */
export function PanelListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-6">
      <PanelHeaderSkeleton />
      <OrderRowsSkeleton rows={rows} />
    </div>
  );
}

/** Public seller page: banner, avatar, name and stats, then the closet grid. */
export function SellerPageSkeleton() {
  return (
    <div
      {...wrap("Loading seller")}
      className="relative left-1/2 -ml-[50vw] -mt-4 w-screen"
    >
      <BannerSkeleton />
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10">
        <div className="relative z-10 -mt-20 h-40 w-40 md:-mt-32 md:h-56 md:w-56">
          <Skeleton className="h-full w-full rounded-full ring-[5px] ring-surface" />
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_380px] md:items-start md:gap-10">
          <div className="space-y-3">
            <Skeleton className="h-10 w-64 max-w-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-7 w-32 rounded-pill" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-full max-w-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-[88px] w-full rounded-[20px]" />
            <div className="flex gap-3">
              <Skeleton className="h-12 flex-1 rounded-pill" />
              <Skeleton className="h-12 w-12 rounded-full" />
            </div>
          </div>
        </div>
        <div className="mt-8 flex gap-6 border-b border-card-border pb-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-20" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 pb-10 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="aspect-[4/5] w-full rounded-[12px]" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
