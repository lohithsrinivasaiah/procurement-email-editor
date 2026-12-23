import { Moon, Search, Sun, Zap, ZapOff } from 'lucide-react';

import { AppHeader, IconButton, SidebarTrigger, Tooltip } from 'procurement-frontend-essentials';

import { groups, LIVE } from '../nav';
import { TagMark } from './tag-mark';

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

type Toggle = { on: boolean; toggle: () => void };

export function TopNavigation({
  path,
  dark,
  reducedMotion,
  onOpenSearch,
}: {
  path: string;
  dark: Toggle;
  reducedMotion: Toggle;
  onOpenSearch: () => void;
}) {
  const current = groups.find((group) => group.routes.some((route) => route.path === path));
  const sections = [
    ...groups.map((group) => ({
      label: group.label,
      to: group.routes.find((route) => route.path !== LIVE)?.path ?? '/',
      active: group === current && path !== LIVE,
    })),
    { label: 'Live editor', to: LIVE, active: path === LIVE },
  ];

  return (
    // The library's header, not one of our own: it is as tall as the sidebar's, so the lines under the two meet.
    <AppHeader
      className="relative gap-4 sm:px-6"
      // On a phone the sidebar is a sheet, and this opens it. On desktop the sidebar folds itself.
      leading={<SidebarTrigger aria-label="Open navigation" className="-ml-1 md:hidden" />}
      actions={
        <>
          <Tooltip content={`Search (${isMac ? '⌘K' : 'Ctrl K'})`}>
            <IconButton
              onClick={onOpenSearch}
              aria-label="Search"
              aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
            >
              <Search />
            </IconButton>
          </Tooltip>
          <IconButton
            onClick={reducedMotion.toggle}
            aria-label={reducedMotion.on ? 'Turn motion on' : 'Turn motion off'}
            tooltip
          >
            {reducedMotion.on ? <ZapOff /> : <Zap />}
          </IconButton>
          <IconButton
            onClick={dark.toggle}
            aria-label={dark.on ? 'Switch to light appearance' : 'Switch to dark appearance'}
            tooltip
          >
            {dark.on ? <Sun /> : <Moon />}
          </IconButton>
        </>
      }
    >
      {/* On a phone the sidebar is closed, so the top bar carries its mark, centred. */}
      <a
        href="#/"
        aria-label="Overview"
        className="absolute left-1/2 flex -translate-x-1/2 items-center md:hidden"
      >
        <TagMark />
      </a>
      <nav aria-label="Sections" className="hidden items-center gap-5 text-sm md:flex">
        {sections.map(({ label, to, active }) => (
          <a
            key={label}
            href={`#${to}`}
            aria-current={active ? 'page' : undefined}
            className={
              active
                ? 'font-medium text-accent no-underline transition-colors'
                : 'font-medium text-secondary no-underline transition-colors hover:text-primary'
            }
          >
            {label}
          </a>
        ))}
      </nav>
    </AppHeader>
  );
}
