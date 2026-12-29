import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import App from './App';
import { AuthProvider } from './auth';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider><AuthProvider><App /></AuthProvider></AppProvider>
    </BrowserRouter>
  </StrictMode>,
);
