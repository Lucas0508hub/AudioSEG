const API = '/api';
function authHeader(){ const t = localStorage.getItem('token'); return t? { Authorization: `Bearer ${t}` } : {}; }
export async function apiGet(path:string){ const r=await fetch(API+path,{headers:{...authHeader()}}); if(!r.ok) throw new Error(await r.text()); return r.json(); }
export async function apiPost(path:string, body?:any){ const r=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json',...authHeader()},body: body?JSON.stringify(body):undefined}); if(!r.ok) throw new Error(await r.text()); return r.json(); }
export async function apiPatch(path:string, body?:any){ const r=await fetch(API+path,{method:'PATCH',headers:{'Content-Type':'application/json',...authHeader()},body: body?JSON.stringify(body):undefined}); if(!r.ok) throw new Error(await r.text()); return r.json(); }
export function exportSrt(id:string){ window.open(`${API}/projects/${id}/export.srt`); }
export function exportJsonl(id:string){ window.open(`${API}/projects/${id}/export.jsonl`); }
export const uploadLocal = async (projectId:string, file:File) => {
  const form = new FormData(); form.append('file', file);
  const r = await fetch(`${API}/projects/${projectId}/upload`, { method:'POST', headers:{...authHeader()}, body:form });
  if (!r.ok) throw new Error(await r.text()); return r.json();
};
