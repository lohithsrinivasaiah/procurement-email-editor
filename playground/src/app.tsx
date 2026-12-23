import { useEffect, useRef, useState } from 'react';

import {
  Breadcrumb,
  Button,
  EmptyState,
  ScrollArea,
  SidebarProvider,
} from 'procurement-frontend-essentials';

import { groups, LIVE, type Route } from './nav';
import { usePath } from './router';
import { DocsSidebar } from './shell/docs-sidebar';
import { SearchDialog } from './shell/search-dialog';
import { TopNavigation } from './shell/top-navigation';
import { useMotion } from './use-motion';
import { useTheme } from './use-theme';

const APP = 'Procurement Email Editor';

/** Where a page sits: its section and itself. */
function trailOf(route: Route) {
  const group = groups.find(({ routes }) => routes.includes(route));
  return [
    ...(group ? [{ label: group.label, href: `#${group.routes[0]?.path ?? '/'}` }] : []),
    { label: route.title },
  ];
}

function DocsPage({ route }: { route: Route }) {
  return (
    <div className="docs mx-auto box-border flex w-full max-w-300 min-w-0 flex-col gap-8 px-6 py-8 sm:px-8">
      <header className="flex flex-col gap-4">
        <Breadcrumb items={trailOf(route)} />
        <div className="flex flex-col gap-2">
          <h1 tabIndex={-1} className="pfe-text-heading-1 m-0 text-primary">
            {route.title}
          </h1>
          <p className="pfe-text-body-lg m-0 max-w-prose text-secondary">{route.description}</p>
        </div>
      </header>
      <div key={route.path} className="flex min-w-0 flex-col gap-4">
        {route.content}
      </div>
    </div>
  );
}

export function App() {
  const path = usePath();
  const theme = useTheme();
  const motion = useMotion();
  const [searchOpen, setSearchOpen] = useState(false);
  // The live editor starts beside the folded sidebar: it needs the width. Each choice is kept.
  const [collapsed, setCollapsed] = useState({ docs: false, live: true });
  const place = path === LIVE ? 'live' : 'docs';
  const route = groups.flatMap(({ routes }) => routes).find((entry) => entry.path === path);
  const title = route?.title ?? 'Page not found';

  const main = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const shown = useRef(path);

  useEffect(() => {
    document.title = `${title} · ${APP}`;
  }, [title]);

  // Not on the first load: focus moves only when the reader moves.
  useEffect(() => {
    if (shown.current === path) return;
    shown.current = path;
    viewport.current?.scrollTo({ top: 0 });
    main.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [path]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (event.shiftKey || event.altKey) return;
      event.preventDefault();
      setSearchOpen((open) => !open);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <SidebarProvider
      className="h-dvh"
      collapsed={collapsed[place]}
      onCollapsedChange={(next) => setCollapsed((current) => ({ ...current, [place]: next }))}
    >
      <DocsSidebar path={path} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavigation
          path={path}
          dark={{ on: theme.dark, toggle: theme.toggle }}
          reducedMotion={{ on: motion.reduced, toggle: motion.toggle }}
          onOpenSearch={() => setSearchOpen(true)}
        />
        {path === LIVE ? (
          <main ref={main} className="flex min-h-0 flex-1 flex-col">
            {route?.content}
          </main>
        ) : (
          <ScrollArea className="min-h-0 flex-1" viewportRef={viewport}>
            {/* `relative` keeps visually hidden text inside the scroll area. */}
            <main ref={main} className="relative">
              {route ? (
                <DocsPage route={route} />
              ) : (
                <EmptyState
                  className="py-24"
                  title="Page not found"
                  description="There is nothing at this address. Try one from the sidebar."
                  action={
                    <Button asChild>
                      <a href="#/">Go to the overview</a>
                    </Button>
                  }
                />
              )}
            </main>
          </ScrollArea>
        )}
      </div>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </SidebarProvider>
  );
}
