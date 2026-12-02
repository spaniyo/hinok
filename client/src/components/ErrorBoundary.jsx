import React from 'react';
import { AlertTriangle, RefreshCw, Home, ChevronDown, ChevronUp } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null, showDetails: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 16px',
        }}>
          <div style={{
            background: 'var(--card)',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: '32px 28px',
            maxWidth: 540,
            width: '100%',
            boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
            textAlign: 'center',
          }}>
            <div style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 16px',
            }}>
              <AlertTriangle size={28} />
            </div>

            <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 800, color: 'var(--ink)' }}>
              Something went wrong
            </h2>

            <p style={{ margin: '0 0 20px', fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.5 }}>
              An unexpected error occurred while rendering this section. You can try refreshing the page or navigating back to the main dashboard.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
              <button
                type="button"
                onClick={this.handleReset}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <RefreshCw size={15} />
                <span>Reload Page</span>
              </button>
              <a
                href="/"
                className="btn ghost"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Home size={15} />
                <span>Dashboard</span>
              </a>
            </div>

            {this.state.error && (
              <div style={{ textAlign: 'left', marginTop: 16 }}>
                <button
                  type="button"
                  onClick={() => this.setState(prev => ({ showDetails: !prev.showDetails }))}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'var(--muted)',
                    fontSize: 12,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span>{this.state.showDetails ? 'Hide error details' : 'Show error details'}</span>
                  {this.state.showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>

                {this.state.showDetails && (
                  <pre style={{
                    marginTop: 8,
                    padding: 12,
                    background: 'var(--bg-subtle)',
                    borderRadius: 8,
                    fontSize: 11.5,
                    color: '#ef4444',
                    overflowX: 'auto',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    maxHeight: 180,
                  }}>
                    {this.state.error.toString()}
                    {this.state.errorInfo?.componentStack}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
