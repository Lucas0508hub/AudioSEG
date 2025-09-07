import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../lib/api';
import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function Dashboard(){
  const { data } = useQuery({ queryKey:['projects'], queryFn: ()=> apiGet('/projects') });
  const qc = useQueryClient();
  const [name,setName]=useState('My Project'); const [language,setLanguage]=useState('en');
  return <div className="space-y-4">
    <div className="bg-white border rounded p-4">
      <div className="flex gap-2 items-end">
        <div><div className="text-sm text-gray-600">Project name</div><input className="border rounded px-2 py-1" value={name} onChange={e=>setName(e.target.value)} /></div>
        <div><div className="text-sm text-gray-600">Language</div><input className="border rounded px-2 py-1" value={language} onChange={e=>setLanguage(e.target.value)} /></div>
        <button className="px-3 py-1 bg-sky-600 text-white rounded" onClick={async()=>{ await apiPost('/projects',{name,language}); qc.invalidateQueries({queryKey:['projects']}); }}>Create</button>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {data?.map((p:any)=> <Link key={p.id} to={`/project/${p.id}`} className="bg-white border rounded p-3 hover:shadow">
        <div className="font-medium">{p.name}</div>
        <div className="text-sm text-gray-600">{p.language}</div>
        <div className="text-sm text-gray-600">Progress: {Math.round((p.progress??0)*100)}%</div>
        <div className="text-sm text-gray-600">Segments: {p.segments_count||0}</div>
      </Link>)}
    </div>
  </div>;
}
