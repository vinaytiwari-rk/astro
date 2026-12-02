import React from 'react';
import ReactDOM from 'react-dom/client';
import { ModeRouter } from './modes/ModeRouter';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ModeRouter />
  </React.StrictMode>
);
