import React from 'react';
import { renderToString } from 'react-dom/server';

// Mock browser globals for SSR / node execution test
if (typeof window === 'undefined') {
  (global as any).window = {
    location: { pathname: '/', search: '' },
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
    localStorage: {
      getItem: (key: string) => {
        if (key === 'parvus_has_seen_landing') return 'true';
        if (key === 'parvus_user_plan') return 'free';
        return null;
      },
      setItem: () => {},
      removeItem: () => {},
    },
    sessionStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    }
  };
  (global as any).document = {
    documentElement: {
      style: { setProperty: () => {} },
      classList: { add: () => {}, remove: () => {} },
      setAttribute: () => {},
    },
    body: {
      classList: { add: () => {}, remove: () => {} },
    },
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  (global as any).localStorage = (global as any).window.localStorage;
  (global as any).sessionStorage = (global as any).window.sessionStorage;
}

async function run() {
  console.log("Loading App component...");
  try {
    const App = (await import('../src/App')).default;
    console.log("App imported successfully. Now testing renderToString...");
    const html = renderToString(React.createElement(App));
    console.log("Render completed successfully! HTML length:", html.length);
  } catch (err: any) {
    console.error("FATAL ERROR DURING APP RENDER:", err);
  }
}

run();
