import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {PortfolioProvider} from './data/portfolioStore';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <PortfolioProvider>
    <App />
  </PortfolioProvider>
);
