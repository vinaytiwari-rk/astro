import React from 'react';

export interface PageShellProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Standardized, theme-aware page shell for all web & mobile views.
 */
export const PageShell: React.FC<PageShellProps> = ({
  title,
  subtitle,
  badge,
  actions,
  children,
}) => (
  <div className="view-stack av-mobile-safe av-page-shell">
    <section className="card av-page-hero">
      <div className="av-page-hero-top">
        <div className="av-page-hero-text">
          {badge && <div className="av-page-hero-badge">{badge}</div>}
          <h2 className="av-page-hero-title">{title}</h2>
          {subtitle && <p className="muted av-page-hero-sub">{subtitle}</p>}
        </div>
        {actions && <div className="av-page-hero-actions">{actions}</div>}
      </div>
    </section>
    {children}
  </div>
);

export interface TabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export interface TabBarProps<T extends string = string> {
  tabs: ReadonlyArray<TabItem<T>>;
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
}

/**
 * Touch-friendly, responsive tab bar (>= 44px tap targets on mobile).
 */
export function TabBar<T extends string = string>({
  tabs,
  activeId,
  onChange,
  ariaLabel = 'Section tabs',
}: TabBarProps<T>) {
  return (
    <div className="av-mobile-tab-bar av-primitive-tabs" role="tablist" aria-label={ariaLabel}>
      {tabs.map((t) => {
        const isActive = t.id === activeId;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => onChange(t.id)}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface MetricCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: 'default' | 'good' | 'warn' | 'bad' | 'accent';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  hint,
  tone = 'default',
}) => (
  <div className={`av-metric-card av-tone-${tone}`}>
    <div className="av-metric-label">{label}</div>
    <div className="av-metric-value">{value}</div>
    {hint && <div className="av-metric-hint">{hint}</div>}
  </div>
);

export interface ResponsiveColumn<T> {
  key: string;
  header: React.ReactNode;
  render: (row: T, index: number) => React.ReactNode;
  mono?: boolean;
}

export interface ResponsiveTableProps<T> {
  columns: ReadonlyArray<ResponsiveColumn<T>>;
  rows: ReadonlyArray<T>;
  rowKey: (row: T, index: number) => string;
  emptyText?: string;
  stackOnMobile?: boolean;
}

/**
 * Renders a standard data-table on desktop and either horizontal-scroll or
 * stacked mobile cards below 640px.
 */
export function ResponsiveTable<T>({
  columns,
  rows,
  rowKey,
  emptyText = 'No records available.',
  stackOnMobile = false,
}: ResponsiveTableProps<T>) {
  if (rows.length === 0) {
    return <div className="av-empty-box">{emptyText}</div>;
  }

  return (
    <div className={stackOnMobile ? 'av-resp-table-stackable' : 'table-scroll-wrap'}>
      <table className="data-table av-resp-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={rowKey(row, idx)}>
              {columns.map((c) => (
                <td
                  key={c.key}
                  data-label={typeof c.header === 'string' ? c.header : c.key}
                  className={c.mono ? 'mono' : undefined}
                >
                  {c.render(row, idx)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
