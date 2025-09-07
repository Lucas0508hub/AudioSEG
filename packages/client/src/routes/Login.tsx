import { useState } from 'react';
import { apiPost } from '../lib/api';
import { useNavigate } from 'react-router-dom';
export default function Login(){
  const [email,setEmail]=useState('admin@example.com');
  const [password,setPassword]=useState('admin123');
  const [err,setErr]=useState('');
  const nav = useNavigate();
  return <div className="max-w-md mx-auto bg-white border rounded p-4 space-y-3">
    <h1 className="text-xl font-semibold">Sign in</h1>
    {err && <div className="text-red-600 text-sm">{err}</div>}
    <input className="w-full border rounded px-2 py-1" value={email} onChange={e=>setEmail(e.target.value)} />
    <input className="w-full border rounded px-2 py-1" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
    <button className="px-3 py-1 bg-sky-600 text-white rounded" onClick={async()=>{
      try{ const r = await apiPost('/auth/login',{email,password}); localStorage.setItem('token', r.token); nav('/'); }catch(e:any){ setErr(e.message||'Login failed'); }
    }}>Sign in</button>
  </div>;
}
