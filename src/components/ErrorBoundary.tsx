import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('VIRSA ErrorBoundary caught an error:', error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed.error) {
          friendlyMessage = `Database permission or connection issue (${parsed.operationType || 'read'}): ${parsed.error}`;
        }
      } catch {
        // Non-JSON message
      }

      return (
        <div className="min-h-screen bg-[#FAF6F0] text-[#14110F] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E6DAC8] rounded-2xl p-8 text-center shadow-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B88642] font-semibold mb-2">
              VIRSA Atelier
            </p>
            <h1 className="font-display text-2xl font-semibold mb-3">
              Something needs attention
            </h1>
            <p className="text-sm text-[#5C4B3E] mb-6 leading-relaxed">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#/';
                window.location.reload();
              }}
              className="px-6 py-2.5 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] transition-colors cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
