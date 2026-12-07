import React, { useState } from 'react';
import { AlertTriangle, Bug, ChevronDown, ChevronUp, Home, RefreshCw, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { clearCachesAndReload, isChunkLoadError } from '../../utils/lazyWithRetry';

export interface ErrorBoundaryDiagnostics {
  viewKey: string;
  errorMessage: string;
  componentStack?: string;
  timestampIso: string;
}

interface ViewErrorBoundaryProps {
  viewKey: string;
  onResetHome?: () => void;
  onReportBug?: (diagnostics: ErrorBoundaryDiagnostics) => void;
  maxRetries?: number;
  children: React.ReactNode;
}

interface ViewErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  componentStack: string;
  retryCount: number;
}

const MAX_DEFAULT_RETRIES = 3;

const ErrorFallbackCard: React.FC<{
  viewKey: string;
  errorMessage: string;
  componentStack: string;
  retryCount: number;
  maxRetries: number;
  onRetry: () => void;
  onResetHome?: () => void;
  onReportBug?: (diagnostics: ErrorBoundaryDiagnostics) => void;
}> = ({
  viewKey,
  errorMessage,
  componentStack,
  retryCount,
  maxRetries,
  onRetry,
  onResetHome,
  onReportBug,
}) => {
  const { t } = useLanguage();
  const [showTech, setShowTech] = useState(false);
  const canRetry = retryCount < maxRetries;
  const isChunkErr = isChunkLoadError(errorMessage);
  const eb = t.errorBoundary;

  return (
    <div
      className="oj-card"
      role="alert"
      style={{
        margin: '24px auto',
        maxWidth: '640px',
        padding: '28px 24px',
        textAlign: 'center',
        borderColor: 'rgba(239, 68, 68, 0.35)',
      }}
    >
      <div
        style={{
          width: '46px',
          height: '46px',
          margin: '0 auto 14px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(239, 68, 68, 0.12)',
          color: '#ef4444',
        }}
      >
        <AlertTriangle size={22} />
      </div>
      <h3 style={{ margin: '0 0 8px', color: 'var(--text)' }}>{eb.title}</h3>
      <p
        style={{
          margin: '0 auto 14px',
          maxWidth: '500px',
          fontSize: '13px',
          color: 'var(--text-muted)',
          lineHeight: 1.5,
        }}
      >
        {eb.userSummary}
      </p>

      {!canRetry && (
        <p
          style={{
            margin: '0 auto 14px',
            maxWidth: '480px',
            fontSize: '12px',
            color: '#b91c1c',
            background: 'rgba(239, 68, 68, 0.08)',
            padding: '8px 12px',
            borderRadius: '8px',
          }}
        >
          {eb.retryLimitReached}
        </p>
      )}

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '12px' }}>
        {isChunkErr && (
          <button type="button" className="oj-action-btn primary" onClick={() => void clearCachesAndReload()}>
            <RefreshCw size={14} />
            <span>Refresh App (Load Latest Update)</span>
          </button>
        )}
        {canRetry && (
          <button type="button" className="oj-action-btn secondary" onClick={onRetry}>
            <RotateCcw size={14} />
            <span>{eb.retryView}</span>
          </button>
        )}
        {onResetHome && (
          <button type="button" className="oj-action-btn primary" onClick={onResetHome}>
            <Home size={14} />
            <span>{eb.returnHome}</span>
          </button>
        )}
        {onReportBug && (
          <button
            type="button"
            className="oj-action-btn secondary"
            onClick={() =>
              onReportBug({
                viewKey,
                errorMessage,
                componentStack: componentStack || undefined,
                timestampIso: new Date().toISOString(),
              })
            }
          >
            <Bug size={14} />
            <span>{eb.reportBug}</span>
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => setShowTech((s) => !s)}
        aria-expanded={showTech}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '12px',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        <span>{eb.technicalDetails}</span>
        {showTech ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>

      {showTech && (
        <pre
          style={{
            marginTop: '10px',
            padding: '10px 12px',
            borderRadius: '8px',
            background: 'rgba(15, 23, 42, 0.05)',
            color: 'var(--text-muted)',
            fontSize: '11px',
            textAlign: 'left',
            overflowX: 'auto',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {`[${viewKey}] ${errorMessage}${componentStack ? `\n${componentStack.slice(0, 600)}` : ''}`}
        </pre>
      )}
    </div>
  );
};

export class ViewErrorBoundary extends React.Component<
  ViewErrorBoundaryProps,
  ViewErrorBoundaryState
> {
  constructor(props: ViewErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      componentStack: '',
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ViewErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error in view',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    const stackSnippet = info?.componentStack?.trim() || '';
    if (stackSnippet) {
      this.setState({ componentStack: stackSnippet });
    }
    if (typeof console !== 'undefined') {
      console.error(`[ViewErrorBoundary:${this.props.viewKey}]`, error?.message || 'Error');
    }
  }

  componentDidUpdate(prevProps: ViewErrorBoundaryProps): void {
    if (prevProps.viewKey !== this.props.viewKey && (this.state.hasError || this.state.retryCount > 0)) {
      this.setState({
        hasError: false,
        errorMessage: '',
        componentStack: '',
        retryCount: 0,
      });
    }
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <ErrorFallbackCard
          viewKey={this.props.viewKey}
          errorMessage={this.state.errorMessage}
          componentStack={this.state.componentStack}
          retryCount={this.state.retryCount}
          maxRetries={this.props.maxRetries ?? MAX_DEFAULT_RETRIES}
          onRetry={() =>
            this.setState((prev) => ({
              hasError: false,
              errorMessage: '',
              componentStack: '',
              retryCount: prev.retryCount + 1,
            }))
          }
          onResetHome={this.props.onResetHome}
          onReportBug={this.props.onReportBug}
        />
      );
    }

    return this.props.children;
  }
}
