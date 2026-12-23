import type { ReactNode } from 'react';
import {
  AppWindow,
  BookOpen,
  Braces,
  House,
  LayoutTemplate,
  Palette,
  Rocket,
  Send,
} from 'lucide-react';

import { ApiPage } from './pages/api';
import { BlocksPage } from './pages/blocks';
import { GettingStartedPage } from './pages/getting-started';
import { LivePage } from './pages/live';
import { LookPage } from './pages/look';
import { OverviewPage } from './pages/overview';
import { SendingPage } from './pages/sending';
import { VariablesPage } from './pages/variables';

export type Route = {
  path: string;
  title: string;
  description: string;
  content: ReactNode;
  /** Shown in the sidebar and the search, so the folded sidebar still reads. */
  icon: ReactNode;
};

type Group = { label: string; routes: Route[] };

/** The live editor fills the page under the header, so the shell gives it no title or margins. */
export const LIVE = '/live';

export const groups: Group[] = [
  {
    label: 'Docs',
    routes: [
      {
        path: '/',
        title: 'Overview',
        description: 'A small editor for notification emails.',
        content: <OverviewPage />,
        icon: <House />,
      },
      {
        path: LIVE,
        title: 'Live editor',
        description: 'The whole editor, with four emails to change.',
        content: <LivePage />,
        icon: <AppWindow />,
      },
      {
        path: '/getting-started',
        title: 'Getting started',
        description: 'Install it, add the styles and save a template.',
        content: <GettingStartedPage />,
        icon: <Rocket />,
      },
    ],
  },
  {
    label: 'Guides',
    routes: [
      {
        path: '/blocks',
        title: 'Blocks and canvas',
        description: 'Six blocks, moved by dragging on a 4px grid.',
        content: <BlocksPage />,
        icon: <LayoutTemplate />,
      },
      {
        path: '/variables',
        title: 'Variables',
        description: 'Values the backend fills in when it sends the email.',
        content: <VariablesPage />,
        icon: <Braces />,
      },
      {
        path: '/sending',
        title: 'Sending',
        description: 'What to store, and how the backend sends it.',
        content: <SendingPage />,
        icon: <Send />,
      },
      {
        path: '/look',
        title: 'Brand and look',
        description: 'Make the email and the editor match your product.',
        content: <LookPage />,
        icon: <Palette />,
      },
    ],
  },
  {
    label: 'Reference',
    routes: [
      {
        path: '/api',
        title: 'API reference',
        description: 'Props, rendering and types.',
        content: <ApiPage />,
        icon: <BookOpen />,
      },
    ],
  },
];
