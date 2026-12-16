import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application render error:', error, info);
  }

  private handleResetCache = () => {
    try {
      window.localStorage.removeItem('portfolio_studio_draft_v1');
      window.localStorage.removeItem('portfolio_studio_live_v1');
      window.sessionStorage.removeItem('portfolio_studio_auth_v1');
      window.sessionStorage.removeItem('portfolio_studio_pwd_v1');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#040B09] text-[#F8FAFC] flex items-center justify-center p-6">
          <div className="w-full max-w-lg rounded-2xl bg-[#071310] border border-rose-500/35 p-6 sm:p-8 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-rose-400">
              Runtime Error
            </p>
            <h1 className="font-display text-2xl font-semibold">
              {this.props.fallbackTitle ?? 'Something went wrong while rendering Studio'}
            </h1>
            <pre className="p-3 rounded-xl bg-[#040B09] border border-[#064E3B] text-xs text-rose-300 overflow-x-auto whitespace-pre-wrap">
              {this.state.error.message}
            </pre>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleResetCache}
                className="px-4 py-2.5 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold cursor-pointer"
              >
                Reset Local Cache &amp; Reload
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.href = '/';
                }}
                className="px-4 py-2.5 rounded-xl border border-[#064E3B] text-xs text-[#9EB5AE] hover:text-[#F8FAFC] cursor-pointer"
              >
                Back to Portfolio
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
