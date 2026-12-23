import type { ReactNode } from 'react';

import {
  CodeBlock,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from 'procurement-frontend-essentials';

/** A live preview, and its code on a second tab. */
export function Example({
  code,
  children,
  height,
  title,
}: {
  /** The source of what is shown, such as a file imported with `?raw`. */
  code: string;
  children: ReactNode;
  /** The height of the preview, for an editor. Without it the preview is as tall as its content. */
  height?: number | string;
  title?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {title ? <h3 className="pfe-text-heading-4 m-0 text-primary">{title}</h3> : null}
      <Tabs defaultValue="preview" className="min-w-0">
        <TabsList aria-label={title ? `${title}: preview or code` : 'Preview or code'}>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">{'</>'} Code</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          {/* The editor goes to the edges, as it would in an app. */}
          <div
            className="min-w-0 overflow-hidden rounded-surface border border-default bg-surface"
            style={{ height }}
          >
            {children}
          </div>
        </TabsContent>
        <TabsContent value="code">
          <CodeBlock code={code.trimEnd()} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/** Shows the `code` in a plain description as code. */
const withCode = (cell: ReactNode): ReactNode =>
  typeof cell === 'string' && cell.includes('`')
    ? cell.split('`').map((text, index) => (index % 2 ? <Code key={index}>{text}</Code> : text))
    : cell;

/** A table for reference pages. It scrolls sideways where the screen is narrow. The first column names the row. */
export function DocsTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    // A region that scrolls has to take focus, or the keyboard cannot reach what is cut off.
    <div
      role="region"
      aria-label={`${head.join(', ')} table`}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- see above
      tabIndex={0}
      className="min-w-0 overflow-x-auto rounded-panel border border-default"
    >
      <table className="w-full min-w-140 border-collapse text-left text-sm">
        <thead>
          <tr className="bg-header">
            {head.map((name) => (
              <th key={name} scope="col" className="px-4 py-2 font-medium text-primary">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-default">
              {row.map((cell, column) =>
                column === 0 ? (
                  <th
                    key={column}
                    scope="row"
                    className="px-4 py-2 text-left align-top font-medium whitespace-nowrap text-primary"
                  >
                    {withCode(cell)}
                  </th>
                ) : (
                  <td key={column} className="px-4 py-2 align-top text-secondary">
                    {withCode(cell)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A word of code inside a sentence. */
export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-xs bg-muted px-1 font-mono text-xs [overflow-wrap:anywhere] text-primary">
      {children}
    </code>
  );
}
