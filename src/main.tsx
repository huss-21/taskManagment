
import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { AdminThemeProvider } from './components/theme/AdminThemeProvider.tsx'
import { WebsiteThemeProvider } from './components/theme/WebsiteThemeProvider.tsx'
import { HelmetProvider } from 'react-helmet-async';

// Critical resource preloading
const preloadCriticalResources = () => {
  // Preload critical fonts
  const fontLink = document.createElement('link');
  fontLink.rel = 'preload';
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap';
  fontLink.as = 'style';
  fontLink.onload = () => {
    fontLink.rel = 'stylesheet';
  };
  document.head.appendChild(fontLink);

  // Preconnect to external domains
  const preconnectDomains = [
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
    'https://cdn.voiceflow.com',
  ];

  preconnectDomains.forEach(href => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = href;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });

  // DNS prefetch for Supabase and other services
  const dnsPrefetchDomains = [
    'https://your-supabase-url.supabase.co',
  ];

  dnsPrefetchDomains.forEach(href => {
    const link = document.createElement('link');
    link.rel = 'dns-prefetch';
    link.href = href;
    document.head.appendChild(link);
  });
};

// Highly optimized loading indicator with minimal layout shift
const LoadingIndicator = () => (
  <div 
    className="flex items-center justify-center h-screen bg-background"
    style={{ 
      position: 'fixed',
      inset: '0',
      zIndex: 9999,
      contain: 'layout style paint'
    }}
  >
    <div 
      className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"
      style={{ 
        willChange: 'transform',
        contain: 'layout style paint'
      }}
    />
  </div>
);

// Initialize performance optimizations
const initializePerformanceOptimizations = () => {
  // Enable font display swap for better loading
  if ('fonts' in document) {
    document.fonts.ready.then(() => {
      document.documentElement.classList.add('fonts-loaded');
    });
  }

  // Optimize scroll behavior
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  // Critical resource hints
  preloadCriticalResources();
};

// Initialize optimizations immediately
initializePerformanceOptimizations();

// Use concurrent features for better performance
const root = createRoot(document.getElementById("root")!, {
  // Enable concurrent features
  identifierPrefix: 'techlink-',
});

root.render(
  <StrictMode>
    <HelmetProvider>
      <WebsiteThemeProvider>
        <AdminThemeProvider>
          <React.Suspense fallback={<LoadingIndicator />}>
            <App />
          </React.Suspense>
        </AdminThemeProvider>
      </WebsiteThemeProvider>
    </HelmetProvider>
  </StrictMode>
);
