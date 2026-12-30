import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register offline service worker cleanly
registerSW({
  immediate: true,
  onRegisterError() {
    // Offline caching degrades gracefully if unavailable in restricted contexts
  },
});

createRoot(document.getElementById('root')!).render(<App />);
