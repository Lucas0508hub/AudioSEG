import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Link, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dashboard from './routes/Dashboard';
import Project from './routes/Project';
import Login from './routes/Login';
import './styles/tailwind.css';

function App(){
  return <div className="min-h-screen">
    <header className="bg-white shadow p-3"><div className="container mx-auto flex justify-between"><Link to="/" className="text-sky-600 font-semibold">Nativox AudioSeg</Link><Link to="/login">Login</Link></div></header>
    <main className="container mx-auto p-4"><Outlet/></main>
  </div>;
}

const router = createBrowserRouter([{ path:'/', element:<App/>, children:[
  { index:true, element:<Dashboard/> },
  { path:'project/:id', element:<Project/> },
  { path:'login', element:<Login/> }
]}]);

const qc = new QueryClient();
createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={qc}><RouterProvider router={router}/></QueryClientProvider></React.StrictMode>);
