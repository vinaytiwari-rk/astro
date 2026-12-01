import React from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

interface ViewErrorBoundaryProps {
  viewKey: string;
  onResetHome?: () => void;
  children: React.ReactNode;
}

interface ViewErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ViewErrorBoundary extends React.Component<
  ViewErrorBoundaryProps,
  ViewErrorBoundaryState
> {
  constructor(props: ViewErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ViewErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error in view',
    };
  }

  componentDidUpdate(prevProps: ViewErrorBoundaryProps): void {
    if (prevProps.viewKey !== this.props.viewKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="oj-card"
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
          <h3 style={{ margin: '0 0 8px', color: 'var(--text)' }}>
            This module encountered a calculation or display issue
          </h3>
          <p
            style={{
              margin: '0 0 18px',
              fontSize: '13px',
              color: 'var(--text-muted)',
              lineHeight: 1.5,
            }}
          >
            {this.state.errorMessage}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="oj-action-btn secondary"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            >
              <RotateCcw size={14} />
              <span>Retry View</span>
            </button>
            {this.props.onResetHome && (
              <button
                type="button"
                className="oj-action-btn primary"
                onClick={this.props.onResetHome}
              >
                <Home size={14} />
                <span>Return Home</span>
              </button>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
