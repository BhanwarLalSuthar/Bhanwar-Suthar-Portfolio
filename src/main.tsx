import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Portfolio } from './portfolio';
import { Admin } from './admin';
import './style.css';
createRoot(document.getElementById('root')!).render(<StrictMode>{location.pathname === '/admin' || location.pathname === '/admin/' ? <Admin/> : <Portfolio/>}</StrictMode>);
