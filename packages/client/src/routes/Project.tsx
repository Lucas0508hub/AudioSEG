import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPatch, exportJsonl, exportSrt, uploadLocal } from '../lib/api';
import { useMemo } from 'react';

export default function Project(){
  const { id='' } = useParams();
  const qc = useQueryClient();
  const { data: project } = useQuery({ queryKey:['project', id], queryFn: ()=> apiGet(`/projects/${id}`)});
  const { data: segments } = useQuery({ queryKey:['segments', id], queryFn: ()=> apiGet(`/projects/${id}/segments`)});
  const audioUrl = useMemo(()=> project?.latestMedia?.public_url ?? null, [project]);
  return <div className="space-y-3">
    <div className="bg-white border rounded p-3 flex justify-between">
      <div><div className="font-semibold">{project?.name}</div><div className="text-sm text-gray-600">{project?.language}</div></div>
      <div className="flex gap-2">
        <button className="px-3 py-1 bg-gray-700 text-white rounded" onClick={()=>exportSrt(id)}>SRT</button>
        <button className="px-3 py-1 bg-gray-700 text-white rounded" onClick={()=>exportJsonl(id)}>JSONL</button>
      </div>
    </div>
    <div className="bg-white border rounded p-3">
      <input type="file" accept="audio/*,video/mp4" onChange={async(e)=>{
        const f = e.target.files?.[0]; if(!f) return;
        await uploadLocal(id, f); qc.invalidateQueries({ queryKey:['project', id] }); qc.invalidateQueries({ queryKey:['segments', id] });
      }} />
    </div>
    {audioUrl && <audio src={audioUrl} controls className="w-full"/>}
    <div className="space-y-2">
      {segments?.map((s:any)=>(
        <div key={s.id} className="bg-white border rounded p-2">
          <div className="text-xs text-gray-500">{s.startSec.toFixed(2)} - {s.endSec.toFixed(2)}s</div>
          <div>{s.text}</div>
        </div>
      ))}
    </div>
  </div>;
}
