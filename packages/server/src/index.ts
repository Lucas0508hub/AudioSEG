import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pinoHttp from 'pino-http';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import jwt from 'jsonwebtoken';

const PORT = Number(process.env.PORT || 3000);
const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use(pinoHttp());

// --- Dev: store uploads locally ---
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
const upload = multer({ dest: uploadsDir });

// --- Super simple auth (JWT) ---
const JWT_SECRET = process.env.JWT_SECRET || 'change_me';
const admin = { id: 'admin', email: 'admin@example.com', password: 'admin123', role: 'manager' as const };

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (email === admin.email && password === admin.password) {
    const token = jwt.sign({ id: admin.id, role: admin.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: { id: admin.id, email: admin.email, role: admin.role } });
  }
  return res.status(401).json({ error: 'Invalid credentials' });
});

// --- In-memory data for quick start ---
type Segment = { id: string; projectId: string; startSec: number; endSec: number; text: string; auto: boolean };
type Project = { id: string; name: string; language: string; status: 'new'|'processing'|'done'; latestFile?: string };
const db = { projects: [] as Project[], segments: [] as Segment[] };

app.get('/api/health', (_req,res)=> res.json({ status:'ok' }));

app.post('/api/projects', (req, res) => {
  const { name, language } = req.body || {};
  const id = Math.random().toString(36).slice(2);
  db.projects.push({ id, name, language, status: 'new' });
  res.json(db.projects.find(p=>p.id===id));
});

app.get('/api/projects', (_req,res)=>{
  res.json(db.projects.map(p=>({ ...p, segments_count: db.segments.filter(s=>s.projectId===p.id).length, progress: p.status==='done'?1: (p.status==='processing'?0.5:0) })));
});

app.get('/api/projects/:id', (req,res)=>{
  const p = db.projects.find(p=>p.id===req.params.id);
  if(!p) return res.status(404).json({error:'Not found'});
  const public_url = p.latestFile ? `/uploads/${path.basename(p.latestFile)}` : null;
  res.json({ ...p, latestMedia: p.latestFile ? { storage_key: path.basename(p.latestFile), public_url } : null });
});

app.post('/api/projects/:id/upload', upload.single('file'), (req,res)=>{
  const p = db.projects.find(p=>p.id===req.params.id);
  if(!p) return res.status(404).json({error:'Project not found'});
  p.status = 'processing';
  p.latestFile = req.file!.path;
  // Fake one segment for demo; real pipeline uses GPU worker call
  const id = Math.random().toString(36).slice(2);
  db.segments.push({ id, projectId: p.id, startSec: 0, endSec: 5, text: 'Hello world', auto: true });
  p.status = 'done';
  res.json({ id: path.basename(req.file!.path), storage_key: path.basename(req.file!.path), public_url: `/uploads/${path.basename(req.file!.path)}` });
});

app.get('/api/projects/:id/segments', (req,res)=>{
  res.json(db.segments.filter(s=>s.projectId===req.params.id).sort((a,b)=>a.startSec-b.startSec));
});

app.patch('/api/segments/:segmentId', (req,res)=>{
  const s = db.segments.find(s=>s.id===req.params.segmentId);
  if(!s) return res.status(404).json({error:'Not found'});
  const { start_sec, end_sec, text } = req.body || {};
  if (typeof start_sec === 'number') s.startSec = start_sec;
  if (typeof end_sec === 'number') s.endSec = end_sec;
  if (typeof text === 'string') s.text = text;
  s.auto = false;
  res.json(s);
});

// Export SRT
function ts(sec:number){
  const ms = Math.floor(sec*1000);
  const pad=(n:number,z=2)=>String(n).padStart(z,'0');
  const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),msr=ms%1000;
  return `${pad(h)}:${pad(m)}:${pad(s)},${String(msr).padStart(3,'0')}`;
}
app.get('/api/projects/:id/export.srt', (req,res)=>{
  const segs = db.segments.filter(s=>s.projectId===req.params.id).sort((a,b)=>a.startSec-b.startSec);
  const srt = segs.map((s,i)=>`${i+1}\n${ts(s.startSec)} --> ${ts(s.endSec)}\n${s.text}\n`).join('\n');
  res.setHeader('Content-Type','application/x-subrip');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.id}.srt"`);
  res.send(srt);
});

// Export JSONL
app.get('/api/projects/:id/export.jsonl', (req,res)=>{
  const segs = db.segments.filter(s=>s.projectId===req.params.id).sort((a,b)=>a.startSec-b.startSec);
  res.setHeader('Content-Type','application/x-ndjson');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.id}.jsonl"`);
  res.send(segs.map(s=>JSON.stringify({start:s.startSec,end:s.endSec,text:s.text})).join('\n'));
});

app.use('/uploads', express.static(uploadsDir));

app.listen(PORT, ()=> console.log(`Server http://localhost:${PORT}`));
