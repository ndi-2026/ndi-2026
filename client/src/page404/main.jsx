import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Page404 from './Page404.jsx';
import '../index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page404 />
  </StrictMode>,
);
