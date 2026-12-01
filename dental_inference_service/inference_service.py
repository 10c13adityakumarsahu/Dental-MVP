import io
import json
import logging
import os
import time
import uuid
from typing import Optional

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter
from fastapi import FastAPI, File, UploadFile, HTTPException, Header, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
)
logger = logging.getLogger("dental_inference")

# Determine base directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
METADATA_PATH = os.path.join(BASE_DIR, "model_metadata.json")
MODEL_PATH = os.path.join(BASE_DIR, "dental_model_v2.0.0.onnx")
STATIC_DIR = os.path.join(BASE_DIR, "static")

# Load metadata
with open(METADATA_PATH, "r") as f:
    METADATA = json.load(f)

CLASSES = METADATA["labels"]
MEAN = np.array(METADATA["input_spec"]["normalization"]["mean"], dtype=np.float32)
STD = np.array(METADATA["input_spec"]["normalization"]["std"], dtype=np.float32)
CONF_THRESHOLD = METADATA["thresholds"]["inconclusive_min_confidence"]
SECONDARY_THRESHOLD = METADATA["thresholds"]["secondary_finding_min_confidence"]

# Environment-based API Key configuration (empty/unset means open/local development mode)
CONFIGURED_API_KEY = os.environ.get("DENTAL_API_KEY", "")

# Clinical Information & Guidance Dictionary
CLINICAL_GUIDANCE = {
    "Caries": {
        "title": "Dental Caries (Tooth Decay / Cavity)",
        "urgency": "High",
        "description": "Localized destruction of dental hard tissues by acidic by-products from bacterial fermentation of dietary carbohydrates.",
        "common_signs": "Dark spots, visible pitting, sensitivity to sweets, hot or cold liquids, localized pain.",
        "next_steps": "Schedule an in-person dental consultation for clinical examination and potential bitewing radiographs. Early intervention prevents root infection."
    },
    "Gingivitis": {
        "title": "Gingivitis (Gum Inflammation)",
        "urgency": "Moderate",
        "description": "Non-destructive periodontal inflammation provoked by microbial plaque accumulation along the gingival margin.",
        "common_signs": "Red, swollen, or tender gums; bleeding during brushing or flossing; bad breath (halitosis).",
        "next_steps": "Schedule professional ultrasonic dental scaling. Maintain twice-daily brushing with soft bristles, daily interdental flossing, and antiseptic mouthwash."
    },
    "Ulcers": {
        "title": "Oral Ulcers (Aphthous Stomatitis / Canker Sores)",
        "urgency": "Moderate",
        "description": "Painful superficial mucosal lesions often triggered by mechanical trauma, stress, acidic foods, or immune responses.",
        "common_signs": "Round or oval sores with a white/yellowish center and an inflamed red border; sharp stinging pain while eating.",
        "next_steps": "Rinse with warm salt water, apply topical anesthetic oral gels, avoid acidic and spicy foods. Seek urgent dental evaluation if sore persists beyond 10-14 days."
    },
    "Tooth Discoloration": {
        "title": "Tooth Discoloration (Extrinsic / Intrinsic)",
        "urgency": "Low",
        "description": "Altered enamel or dentin coloration caused by extrinsic factors (coffee, tea, tobacco, chromogenic bacteria) or intrinsic factors (fluorosis, trauma, medication).",
        "common_signs": "Yellow, brown, grayish, or mottled staining across enamel surfaces.",
        "next_steps": "Consult with a dental professional for diagnosis. Professional prophylaxis (cleaning) removes extrinsic stains; cosmetic bleaching or veneers address deeper staining."
    },
    "Hypodontia": {
        "title": "Hypodontia (Congenitally Missing Teeth)",
        "urgency": "Low to Moderate",
        "description": "Developmental absence of one or more permanent or primary teeth, excluding third molars.",
        "common_signs": "Noticeable gaps, spacing irregularities, retained primary baby teeth past normal exfoliation age.",
        "next_steps": "Orthodontic and prosthodontic evaluation with panoramic OPG radiography to assess root architecture, spacing, and long-term restorative options."
    }
}

app = FastAPI(
    title="Dental AI Screening Service",
    description="Production-grade ONNX inference service for oral condition triage.",
    version="2.0.0"
)

# Enable CORS for browser access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ort_session: Optional[ort.InferenceSession] = None

@app.on_event("startup")
def load_model():
    global ort_session
    logger.info("Initializing ONNX Runtime session on: %s", MODEL_PATH)
    # Prefer CPU for predictable low-latency (< 5ms) without GPU bus transfer overhead
    ort_session = ort.InferenceSession(
        MODEL_PATH,
        providers=["CPUExecutionProvider"]
    )
    # Warmup pass
    dummy = np.zeros((1, 3, 128, 128), dtype=np.float32)
    ort_session.run(["logits"], {"input": dummy})
    logger.info("ONNX Runtime session warmed up and ready.")

async def verify_api_key(x_api_key: Optional[str] = Header(None)):
    """Verifies API key if DENTAL_API_KEY environment variable is configured."""
    if CONFIGURED_API_KEY:
        if not x_api_key or x_api_key != CONFIGURED_API_KEY:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid or missing X-API-Key header."
            )
    return x_api_key

def check_image_quality(img: Image.Image) -> dict:
    """SRS FR-QC-01 & FR-QC-03: Quality gate checking lighting, exposure, and edge sharpness."""
    gray = img.convert("L")
    gray_arr = np.asarray(gray, dtype=np.float32)

    mean_brightness = float(np.mean(gray_arr))
    if mean_brightness < 45.0:
        return {
            "accepted": False,
            "reason": "Image is too dark. Move to a well-lit area or use your device's light.",
            "metrics": {"brightness": round(mean_brightness, 1), "sharpness": 0.0}
        }
    if mean_brightness > 225.0:
        return {
            "accepted": False,
            "reason": "Image is overexposed with heavy glare. Reduce direct light or flash reflections.",
            "metrics": {"brightness": round(mean_brightness, 1), "sharpness": 0.0}
        }

    # Edge-sharpness variance check for motion/focus blur
    edges = gray.filter(ImageFilter.FIND_EDGES)
    sharpness_score = float(np.var(np.asarray(edges, dtype=np.float32)))
    if sharpness_score < 120.0:
        return {
            "accepted": False,
            "reason": "Image is blurry or out of focus. Hold steady and tap screen to focus directly on teeth.",
            "metrics": {"brightness": round(mean_brightness, 1), "sharpness": round(sharpness_score, 1)}
        }

    return {
        "accepted": True,
        "reason": None,
        "metrics": {"brightness": round(mean_brightness, 1), "sharpness": round(sharpness_score, 1)}
    }

def preprocess_image(img: Image.Image) -> np.ndarray:
    """Preprocess image to exact PyTorch validation transforms specification."""
    rgb = img.convert("RGB")
    resized = rgb.resize((128, 128), Image.Resampling.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    arr = (arr - MEAN) / STD
    return np.transpose(arr, (2, 0, 1))[np.newaxis, ...]

def softmax(logits: np.ndarray) -> np.ndarray:
    e = np.exp(logits - np.max(logits))
    return e / np.sum(e)

# --- API Endpoints ---

@app.get("/v1/health")
def health():
    return {"status": "ok", "service": "dental-inference", "timestamp": time.time()}

@app.get("/v1/ready")
def ready():
    if ort_session is None:
        raise HTTPException(status_code=503, detail="Model session not initialized.")
    return {
        "status": "ready",
        "model_version": METADATA["model_version"],
        "labels": CLASSES,
        "opset": METADATA["opset_version"],
        "auth_enabled": bool(CONFIGURED_API_KEY)
    }

@app.post("/v1/predict")
async def predict(
    file: UploadFile = File(...),
    _api_key: Optional[str] = Depends(verify_api_key)
):
    start_time = time.perf_counter()
    request_id = str(uuid.uuid4())

    if ort_session is None:
        raise HTTPException(status_code=503, detail="Model runtime not initialized.")

    if file.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(status_code=415, detail="Unsupported image format. Please use JPEG, PNG, or WebP.")

    raw_bytes = await file.read()
    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds maximum payload size of 5 MB.")

    try:
        img = Image.open(io.BytesIO(raw_bytes))
    except Exception as exc:
        logger.warning("[%s] Malformed image payload: %s", request_id, exc)
        raise HTTPException(status_code=400, detail="Malformed or unreadable image file.")

    # 1. Image Quality Validation Gate
    quality = check_image_quality(img)
    if not quality["accepted"]:
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
        logger.info("[%s] Quality gate rejected image: %s (latency: %sms)", request_id, quality["reason"], latency_ms)
        return JSONResponse(
            status_code=422,
            content={
                "request_id": request_id,
                "api_version": "v1",
                "model_version": METADATA["model_version"],
                "quality": quality,
                "findings": [],
                "primary_finding": None,
                "recommendation": "retake_photo",
                "latency_ms": latency_ms
            }
        )

    # 2. Preprocess & Execute ONNX Inference
    tensor = preprocess_image(img)
    inference_start = time.perf_counter()
    logits = ort_session.run(["logits"], {"input": tensor})[0][0]
    pure_inference_ms = round((time.perf_counter() - inference_start) * 1000, 2)
    probs = softmax(logits)

    top_idx = int(np.argmax(probs))
    top_conf = float(probs[top_idx])
    top_label = CLASSES[top_idx]

    # 3. Guardrails & Threshold Validation
    all_probabilities = {CLASSES[i]: round(float(probs[i]), 4) for i in range(len(CLASSES))}

    if top_conf < CONF_THRESHOLD:
        findings = []
        primary_finding = None
        recommendation = "inconclusive_retake"
        guidance = {
            "title": "Inconclusive Scan",
            "urgency": "Low",
            "description": f"The highest detected condition confidence ({round(top_conf * 100, 1)}%) was below our clinical certainty threshold of {int(CONF_THRESHOLD * 100)}%.",
            "next_steps": "Ensure the camera is closely aligned with the teeth and lighting is even, then retake the photo."
        }
    else:
        primary_finding = {
            "label": top_label,
            "confidence": round(top_conf, 4),
            "percentage": round(top_conf * 100, 1)
        }
        findings = [
            {
                "label": CLASSES[i],
                "confidence": round(float(probs[i]), 4),
                "percentage": round(float(probs[i]) * 100, 1)
            }
            for i in np.argsort(probs)[::-1]
            if probs[i] >= SECONDARY_THRESHOLD
        ]
        recommendation = "see_dentist"
        guidance = CLINICAL_GUIDANCE.get(top_label, {})

    total_latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
    logger.info(
        "[%s] Prediction success: %s (%.1f%%) in %sms (ONNX: %sms)",
        request_id, top_label if primary_finding else "Inconclusive",
        top_conf * 100, total_latency_ms, pure_inference_ms
    )

    return {
        "request_id": request_id,
        "api_version": "v1",
        "model_version": METADATA["model_version"],
        "quality": quality,
        "primary_finding": primary_finding,
        "findings": findings,
        "all_probabilities": all_probabilities,
        "clinical_guidance": guidance,
        "recommendation": recommendation,
        "disclaimer": "Screening support only, not a clinical diagnosis. Always consult a licensed dentist.",
        "latency_ms": total_latency_ms,
        "pure_inference_ms": pure_inference_ms
    }

# Mount static frontend directory if present
if os.path.isdir(STATIC_DIR):
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
