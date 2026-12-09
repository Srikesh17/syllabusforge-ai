import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || '' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f8f7f4] text-slate-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full p-6 rounded-2xl bg-white border border-stone-200 shadow-md text-center space-y-4">
            <h1 className="text-lg font-bold text-slate-900">Something went wrong</h1>
            <p className="text-sm text-slate-600">
              An unexpected error occurred while rendering this view. Refresh the page to continue.
            </p>
            {this.state.errorMessage && (
              <p className="text-xs font-mono text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5 break-words">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
