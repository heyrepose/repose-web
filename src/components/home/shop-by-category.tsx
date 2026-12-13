import Image from "@/components/ui/image";
import Link from "next/link";
import { categoryIcon } from "@/lib/category-icons";

export type HomeCategoryCard = {
  name: string;
  slug: string;
  listingCount: number;
  imageUrl: string | null;
};

function formatCount(n: number) {
  return n.toLocaleString("en-US");
}

export function ShopByCategory({ categories }: { categories: HomeCategoryCard[] }) {
  if (!categories.length) return null;

  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4 md:mb-6">
        <h2 className="text-xl font-medium tracking-tight text-primary md:text-[28px] md:leading-tight">
          Shop by category
        </h2>
        <Link
          href="/search"
          className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-medium text-primary underline underline-offset-4 hover:opacity-80 md:text-sm"
        >
          All categories
        </Link>
      </div>

      {/* Swipeable row on phones, so five categories never leave a lone card */}
      <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 md:gap-5">
        {categories.map((cat) => {
          const Icon = categoryIcon(cat.slug);
          return (
            <li key={cat.slug} className="w-[42%] shrink-0 snap-start sm:w-auto">
              <Link
                href={`/category/${cat.slug}`}
                className="group flex flex-col gap-2.5"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-[#dcd3bf]">
                  {cat.imageUrl ? (
                    <Image
                      src={cat.imageUrl}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 45vw, 18vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-primary">
                      <Icon className="h-12 w-12" strokeWidth={1.25} />
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-primary md:text-[15px]">
                    {cat.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {formatCount(cat.listingCount)}{" "}
                    {cat.listingCount === 1 ? "listing" : "listings"}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
