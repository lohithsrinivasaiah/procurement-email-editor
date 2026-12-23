import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

/** A titled part of a docs page. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 flex min-w-0 flex-col gap-4">
      <h2 className="pfe-text-heading-2 m-0 text-primary">{title}</h2>
      {children}
    </section>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="pfe-text-body-md m-0 max-w-prose text-secondary">{children}</p>;
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="m-0 flex max-w-prose list-none flex-col gap-2 p-0 text-sm text-secondary">
      {items.map((item, index) => (
        <li key={index} className="flex gap-2">
          <span aria-hidden="true">•</span>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Links to other pages, each with a line on what is there. */
export function Cards({ items }: { items: { href: string; title: string; text: string }[] }) {
  return (
    <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ href, title, text }) => (
        <li key={href} className="min-w-0">
          <a
            href={href}
            className="group box-border flex h-full flex-col gap-1 rounded-surface border border-default bg-surface p-5 no-underline transition-colors hover:border-strong"
          >
            <span className="flex items-center justify-between gap-2 font-medium text-primary">
              {title}
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="flex-none text-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </span>
            <span className="text-sm text-secondary">{text}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
