import { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/italiana/latin-400.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/eb-garamond/latin-400-italic.css';
import '@fontsource/great-vibes/latin-400.css';
import App from './App.tsx';
import './index.css';

// /admin → personal invitation links (loaded only there); everything else → the invitation
const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin';
const AdminPage = lazy(() => import('./components/AdminPage.tsx'));
if (isAdmin) document.documentElement.classList.add('admin');

createRoot(document.getElementById('root')!).render(
  isAdmin ? <Suspense fallback={null}><AdminPage /></Suspense> : <App />,
);
