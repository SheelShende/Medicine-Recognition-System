import ast
import os
import re
import time
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from src.vision import predict_pill_async
from src.fda_client import get_fda_label_async
from src.chatbot import ask_medical_question_async

load_dotenv()

app = FastAPI(title="MedLens Pill Recognition API")

raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
allowed_origins = [
    origin.strip().rstrip("/") for origin in raw_origins.split(",") if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB limit


class ChatRequest(BaseModel):
    drug_name: str
    question: str


@app.get("/")
@app.get("/health")
async def health_check():
    return {"status": "ok"}


@app.post("/scan-pill/")
async def scan_pill(file: UploadFile = File(...)):
    start = time.perf_counter()
    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds 5 MB limit.")

    mime_type = file.content_type or "image/jpeg"
    raw_result = await predict_pill_async(image_bytes, mime_type=mime_type)
    elapsed_ms = (time.perf_counter() - start) * 1000

    is_error = raw_result.startswith("ERROR:")
    clean_drug = "Unknown" if is_error else raw_result

    print(f"[SCAN] Identified: {raw_result} ({elapsed_ms:.0f} ms)")

    return {
        "status": "error" if is_error else "success",
        "identified_drug": clean_drug,
        "drug_name": clean_drug,
        "error": raw_result if is_error else None,
        "latency_ms": round(elapsed_ms, 1),
    }


@app.post("/chat/")
async def chat_about_pill(request: ChatRequest):
    start = time.perf_counter()
    medical_data = await get_fda_label_async(request.drug_name)

    if "error" in medical_data or not medical_data:
        medical_context = (
            "No official FDA record found in the database. You must rely entirely on "
            "your general medical knowledge to answer the user's question."
        )
    else:
        medical_context = medical_data

    ai_response = await ask_medical_question_async(
        drug_name=request.drug_name,
        question=request.question,
        fda_context=medical_context,
    )

    raw_data = ai_response.content if hasattr(ai_response, "content") else str(ai_response)
    final_answer = str(raw_data)

    if isinstance(raw_data, str) and raw_data.strip().startswith("["):
        try:
            parsed = ast.literal_eval(raw_data)
            if isinstance(parsed, list) and len(parsed) > 0 and isinstance(parsed[0], dict):
                final_answer = parsed[0].get("text", final_answer)
        except Exception:
            match = re.search(r"'text':\s*'([^']*)'", raw_data)
            if match:
                final_answer = match.group(1)

    elif isinstance(raw_data, list) and len(raw_data) > 0 and isinstance(raw_data[0], dict):
        final_answer = raw_data[0].get("text", str(raw_data))

    elapsed_ms = (time.perf_counter() - start) * 1000
    print(f"[CHAT] {request.drug_name} answered in {elapsed_ms:.0f} ms")

    return {
        "drug_name": request.drug_name,
        "question": request.question,
        "answer": final_answer,
    }