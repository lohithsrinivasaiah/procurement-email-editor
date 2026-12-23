import { Tabs, TabsContent, TabsList, TabsTrigger } from 'procurement-frontend-essentials';

import { BlockPanel } from './block-panel';
import { AddBlock, EmailSettings, Issues, Layers } from './email-panel';
import { useEditor, type PanelTab } from './use-email-editor';

const tabs = ['settings', 'layers', 'blocks'] as const satisfies PanelTab[];

/** Everything beside the canvas. The tabs go from what is used most, the text of what is there, to what is used least, a new block. */
export function Panel({ keyReadOnly }: { keyReadOnly: boolean }) {
  const { labels, tab, setTab, selected, template } = useEditor();
  return (
    <div className="flex flex-col gap-4 p-4">
      <Tabs
        value={tab}
        onValueChange={(next) => setTab(tabs.find((one) => one === next) ?? 'settings')}
      >
        <TabsList aria-label={labels.panel}>
          <TabsTrigger value="settings">{labels.settingsTab}</TabsTrigger>
          <TabsTrigger value="layers" count={template.blocks.length}>
            {labels.content}
          </TabsTrigger>
          <TabsTrigger value="blocks">{labels.addBlock}</TabsTrigger>
        </TabsList>
        <Issues />
        <TabsContent value="settings">
          {selected ? (
            <BlockPanel key={selected.id} block={selected} />
          ) : (
            <EmailSettings keyReadOnly={keyReadOnly} />
          )}
        </TabsContent>
        <TabsContent value="layers">
          <Layers />
        </TabsContent>
        <TabsContent value="blocks">
          <AddBlock />
        </TabsContent>
      </Tabs>
    </div>
  );
}
