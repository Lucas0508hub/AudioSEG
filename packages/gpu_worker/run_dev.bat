@echo off
set PORT=8001
uvicorn main:app --host 127.0.0.1 --port %PORT% --reload
