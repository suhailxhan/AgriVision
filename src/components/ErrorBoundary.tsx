import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('AgriSage boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F7F0] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#E4EAE4] shadow-xl p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#B94343]/10 text-[#B94343] mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-[#174B38]">Something went wrong</h1>
            <p className="text-sm text-[#66756B]">
              We ran into a display error. Reloading usually resolves this right away.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload AgriSage</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
