import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  MetricCard,
  PageShell,
  ResponsiveTable,
  TabBar,
} from '../../components/ui/PremiumPrimitives';

describe('Premium UI Primitives', () => {
  it('renders PageShell, TabBar, MetricCard, and ResponsiveTable cleanly', () => {
    const html = renderToStaticMarkup(
      <PageShell title="Demo Studio" subtitle="Theme-aware shell">
        <TabBar
          tabs={[
            { id: 'one', label: 'Tab One' },
            { id: 'two', label: 'Tab Two' },
          ]}
          activeId="one"
          onChange={() => {}}
        />
        <MetricCard label="Score" value="92%" hint="Strong" tone="good" />
        <ResponsiveTable
          stackOnMobile
          columns={[
            { key: 'name', header: 'Name', render: (r: { id: string; name: string }) => r.name },
          ]}
          rows={[{ id: '1', name: 'Row A' }]}
          rowKey={(r) => r.id}
        />
      </PageShell>,
    );

    expect(html).toContain('Demo Studio');
    expect(html).toContain('Tab One');
    expect(html).toContain('av-metric-card av-tone-good');
    expect(html).toContain('av-resp-table-stackable');
    expect(html).toContain('data-label="Name"');
  });

  it('renders empty state when ResponsiveTable has no rows', () => {
    const html = renderToStaticMarkup(
      <ResponsiveTable
        columns={[{ key: 'a', header: 'A', render: () => 'x' }]}
        rows={[]}
        rowKey={() => 'k'}
        emptyText="Nothing here"
      />,
    );
    expect(html).toContain('Nothing here');
  });
});
