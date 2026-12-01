import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090B0F] text-[#F1F3F6] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#11151C] border border-white/12 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F1F3F6]">
              Unable to load application data
            </h2>
            <p className="text-sm text-[#9AA4B2] leading-relaxed">
              Please refresh the page. If you are editing content, make sure you are signed in with your authorized Google admin account.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#8B9CFF] text-[#090B0F] text-xs font-semibold hover:bg-[#9FADFF] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
