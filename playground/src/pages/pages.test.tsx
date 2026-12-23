import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';

import { TooltipProvider } from 'procurement-frontend-essentials';

import { groups } from '../nav';

describe.each(groups.flatMap(({ routes }) => routes))('$title', ({ content }) => {
  it('renders with no axe violations', async () => {
    const { container } = render(<TooltipProvider>{content}</TooltipProvider>);
    expect(
      await axe(container, {
        iframes: false,
        // The essentials' CodeBlock: its scrolling pre has a label and no role.
        rules: { 'aria-prohibited-attr': { enabled: false } },
      }),
    ).toHaveNoViolations();
  });
});
