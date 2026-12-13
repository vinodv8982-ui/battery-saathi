import React, { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { LanguageProvider } from './context/LanguageContext';
import './index.css';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, background: '#04201a', color: '#ffffff', minHeight: '100vh', fontFamily: 'sans-serif' }}>
          <h2 style={{ color: '#facc15', fontSize: 20, fontWeight: 'bold' }}>Battery Sarathi (बैटरी सारथी)</h2>
          <p style={{ marginTop: 12, color: '#e2e8f0' }}>ऐप लोड करने में समस्या आई:</p>
          <pre style={{ background: '#0f172a', padding: 12, borderRadius: 8, color: '#f87171', fontSize: 12, overflow: 'auto', marginTop: 12 }}>
            {this.state.error?.message || 'अज्ञात त्रुटि'}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{ marginTop: 16, background: '#10b981', color: '#ffffff', padding: '10px 20px', borderRadius: 8, border: 'none', fontWeight: 'bold' }}
          >
            फिर से लोड करें (Reload)
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

registerSW({
  immediate: true,
  onOfflineReady() {
    // Offline cache ready
  },
});


createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </ErrorBoundary>
);
