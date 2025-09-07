export type Role = 'manager' | 'editor';
export type ProjectStatus = 'new' | 'processing' | 'validating' | 'done';
export type JobStatus = 'queued' | 'running' | 'failed' | 'done';
export interface TranscriptionSegment { start: number; end: number; text: string; }
