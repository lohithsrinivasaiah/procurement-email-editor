import { useEffect, useRef } from 'react';

import {
  Sidebar,
  SidebarBrand,
  SidebarCollapseButton,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
} from 'procurement-frontend-essentials';

import { groups } from '../nav';
import { TagMark } from './tag-mark';

export function DocsSidebar({ path }: { path: string }) {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    content.current?.querySelector('a[data-active]')?.scrollIntoView({ block: 'nearest' });
  }, [path]);

  return (
    <Sidebar aria-label="Pages">
      <SidebarHeader>
        <a href="#/" className="flex min-w-0 flex-1 text-primary no-underline">
          <SidebarBrand
            icon={
              <span className="grid size-full place-items-center">
                <TagMark favicon />
              </span>
            }
            title="Procurement Playground"
            tagline="Procurement Email Editor"
          />
        </a>
      </SidebarHeader>
      <SidebarContent ref={content}>
        {groups.map((group) => (
          <SidebarGroup key={group.label} label={group.label}>
            {group.routes.map((route) => (
              <SidebarItem
                key={route.path}
                href={`#${route.path}`}
                active={route.path === path}
                icon={route.icon}
              >
                {route.title}
              </SidebarItem>
            ))}
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarCollapseButton />
      </SidebarFooter>
    </Sidebar>
  );
}
