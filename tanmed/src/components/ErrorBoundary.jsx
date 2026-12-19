import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('TANMEDS UI boundary caught error:', error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#040F11] text-[#F1F5F6] flex flex-col items-center justify-center px-6 text-center">
          <div className="relative flex h-12 w-12 items-center justify-center border border-[#DFD0B8]/40 bg-[#06181A] mb-6">
            <span className="block h-5 w-[1.5px] bg-[#DFD0B8]" />
            <span className="absolute block h-[1.5px] w-5 bg-[#7BE4DC]" />
          </div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.26em] text-[#7BE4DC] mb-3">
            Something Interrupted Rendering
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium mb-3">
            We could not display this view.
          </h1>
          <p className="text-sm text-[#F1F5F6]/70 max-w-md mb-7 leading-relaxed">
            Your saved bag remains intact in browser storage. Reload the page or return to the storefront home.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#F1F5F6] px-6 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors"
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.href = '/';
              }}
              className="rounded-full border border-white/25 px-6 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#F1F5F6] hover:border-[#DFD0B8] transition-colors"
            >
              Go Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
