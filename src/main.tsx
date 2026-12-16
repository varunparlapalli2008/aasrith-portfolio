import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary';
import {PortfolioProvider} from './data/portfolioStore';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary fallbackTitle="Portfolio failed to render">
    <PortfolioProvider>
      <App />
    </PortfolioProvider>
  </ErrorBoundary>
);
