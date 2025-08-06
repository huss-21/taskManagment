
import { useEffect, useCallback } from 'react';

export const usePerformanceMonitor = () => {
  const measureWebVitals = useCallback(() => {
    // Measure Core Web Vitals
    if ('web-vital' in window) return;

    // LCP - Largest Contentful Paint
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      console.log('LCP:', lastEntry.startTime);
    });
    
    try {
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (e) {
      // Fallback for browsers that don't support LCP
    }

    // FID - First Input Delay
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        // Cast to PerformanceEventTiming to access processingStart
        const eventEntry = entry as PerformanceEventTiming;
        if (eventEntry.processingStart) {
          console.log('FID:', eventEntry.processingStart - eventEntry.startTime);
        }
      });
    });

    try {
      fidObserver.observe({ type: 'first-input', buffered: true });
    } catch (e) {
      // Fallback for browsers that don't support FID
    }

    // CLS - Cumulative Layout Shift
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        // Cast to LayoutShift to access hadRecentInput and value
        const layoutEntry = entry as any;
        if (!layoutEntry.hadRecentInput) {
          clsValue += layoutEntry.value;
        }
      });
      console.log('CLS:', clsValue);
    });

    try {
      clsObserver.observe({ type: 'layout-shift', buffered: true });
    } catch (e) {
      // Fallback for browsers that don't support CLS
    }
  }, []);

  useEffect(() => {
    // Run performance measurements after page load
    if (document.readyState === 'complete') {
      measureWebVitals();
    } else {
      window.addEventListener('load', measureWebVitals);
      return () => window.removeEventListener('load', measureWebVitals);
    }
  }, [measureWebVitals]);
};
