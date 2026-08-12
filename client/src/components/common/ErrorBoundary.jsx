import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[UniVerse UI ErrorBoundary]:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900 text-white text-center">
          <div className="max-w-md space-y-4 p-8 rounded-3xl bg-slate-800/80 border border-slate-700 shadow-2xl">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-2xl font-black">
              !
            </div>
            <h1 className="text-xl font-black">Something went wrong</h1>
            <p className="text-xs text-slate-400">
              The application encountered a transient error. Click below to reload cleanly.
            </p>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = '/';
              }}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-indigo-500/20"
            >
              Reload UniVerse App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
