from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
from faster_whisper import WhisperModel
import torch, tempfile, os

app = FastAPI(title="Nativox GPU Worker")
_model = None
_device = None
_compute = None

def get_model():
    global _model,_device,_compute
    if _model is not None: return _model,_device,_compute
    _device = "cuda" if torch.cuda.is_available() else "cpu"
    _compute = "float16" if _device=="cuda" else "float32"
    name = os.environ.get("WHISPER_MODEL","base")
    _model = WhisperModel(name, device=_device, compute_type=_compute)
    return _model,_device,_compute

@app.get("/health")
def health():
    _,d,c = get_model()
    return {"status":"ok","device":d,"compute_type":c}

@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...), language: str | None = Form(None), beam_size: int = Form(1), word_timestamps: bool = Form(False)):
    model,_,_ = get_model()
    with tempfile.NamedTemporaryFile(delete=False) as tmp:
        tmp.write(await file.read())
        path = tmp.name
    try:
        segs, _ = model.transcribe(path, language=language, beam_size=beam_size, word_timestamps=word_timestamps, vad_filter=True, vad_parameters={"min_silence_duration_ms":2000,"speech_pad_ms":400})
        out = [{"start": float(s.start), "end": float(s.end), "text": s.text} for s in segs]
        return JSONResponse({"segments": out})
    finally:
        try: os.unlink(path)
        except: pass

if __name__=="__main__":
    import uvicorn; uvicorn.run(app, host="127.0.0.1", port=8001)
