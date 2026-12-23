import { useState } from 'react';

import {
  CommandPalette,
  Dialog,
  DialogContent,
  DialogTitle,
  type CommandPaletteItem,
} from 'procurement-frontend-essentials';

import { groups } from '../nav';

const title = 'Search the playground';

/** Every page, under the heading it has in the sidebar. An item's id is the path it opens. */
const items: CommandPaletteItem[] = groups.flatMap((group) =>
  group.routes.map((route) => ({
    id: route.path,
    label: route.title,
    description: route.description,
    group: group.label,
    icon: route.icon,
  })),
);

/** One keycap in the footer hints. */
function Key({ children }: { children: string }) {
  return (
    <kbd className="inline-grid h-5 min-w-5 place-items-center rounded-xs border border-default bg-surface px-1 font-[family-name:inherit] text-xs leading-none font-medium text-secondary">
      {children}
    </kbd>
  );
}

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState('');
  const [wasOpen, setWasOpen] = useState(open);

  // Every opening starts from an empty search.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setQuery('');
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        // Escape with text in the field clears it (the palette does that); only Escape on an empty field closes.
        onEscapeKeyDown={(event) => {
          if (query) event.preventDefault();
        }}
        // Pinned near the top, so the window does not jump as the list grows and shrinks.
        className="mt-[12vh] mb-auto w-[min(calc(100vw-2rem),40rem)] gap-0 overflow-hidden p-0"
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <CommandPalette
          items={items}
          query={query}
          onQueryChange={setQuery}
          onSelect={(item) => {
            window.location.hash = item.id;
            onOpenChange(false);
          }}
          onClose={() => onOpenChange(false)}
          placeholder="Search the guides"
          labels={{
            search: title,
            results: 'Pages',
            emptyTitle: 'No pages match',
            emptyDescription: 'Try a topic such as “variables”.',
            status: (count) => `${count} ${count === 1 ? 'page' : 'pages'}`,
          }}
          // The dialog draws the frame.
          className="rounded-none border-0 bg-transparent shadow-none"
        />
        <div
          aria-hidden="true"
          className="hidden items-center gap-4 border-t border-subtle px-3 py-2 text-xs text-muted sm:flex"
        >
          <span className="flex items-center gap-2">
            <Key>↑</Key>
            <Key>↓</Key>
            Move
          </span>
          <span className="flex items-center gap-2">
            <Key>↵</Key>
            Open
          </span>
          <span className="flex items-center gap-2">
            <Key>Esc</Key>
            Clear or close
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
