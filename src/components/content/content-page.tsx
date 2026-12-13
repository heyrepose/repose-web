import type { ReactNode } from "react";

/** Reading layout for Help, About, Contact and the legal pages. */
export function ContentPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-2xl py-4">
      <h1 className="text-2xl font-semibold text-text">{title}</h1>
      <div className="mt-3 text-sm leading-relaxed text-muted">{intro}</div>
      {children}
    </article>
  );
}

export function ContentSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mt-10 scroll-mt-[calc(var(--app-header-height,8rem)+1rem)]">
      <h2 className="text-lg font-semibold text-text">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-muted [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
