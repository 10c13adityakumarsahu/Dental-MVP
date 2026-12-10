import io
import json
import os
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from PIL import Image, ImageFilter

BASE_DIR = Path(__file__).resolve().parent
METADATA_PATH = Path(os.getenv("MODEL_METADATA_PATH", BASE_DIR / "model_metadata.json"))

with open(METADATA_PATH, "r", encoding="utf-8") as f:
    METADATA = json.load(f)

CLASSES: List[str] = METADATA["labels"]
HEALTHY_LABEL = "Healthy"
INPUT_SHAPE: List[int] = METADATA["input_spec"]["shape"]  # [1, 3, 224, 224]
IMG_HEIGHT, IMG_WIDTH = int(INPUT_SHAPE[2]), int(INPUT_SHAPE[3])
INPUT_NAME: str = METADATA["input_spec"].get("name", "input")
OUTPUT_NAME: str = METADATA["output_spec"].get("name", "logits")

MEAN = np.array(METADATA["input_spec"]["normalization"]["mean"], dtype=np.float32)
STD = np.array(METADATA["input_spec"]["normalization"]["std"], dtype=np.float32)

THRESHOLDS = METADATA["thresholds"]
CONF_THRESHOLD = float(THRESHOLDS["inconclusive_min_confidence"])
HEALTHY_CONF_THRESHOLD = float(THRESHOLDS.get("healthy_min_confidence", 0.78))
HEALTHY_MAX_PATHOLOGY_PROB = float(THRESHOLDS.get("healthy_max_pathology_prob", 0.20))
SECONDARY_THRESHOLD = float(THRESHOLDS["secondary_finding_min_confidence"])

DEFAULT_MODEL_FILE = METADATA.get("artifact_filename", "dental_model_v3.0.0.onnx")
MODEL_PATH = Path(os.getenv("MODEL_PATH", BASE_DIR / DEFAULT_MODEL_FILE))

ort_session = None


def load_model() -> None:
    global ort_session
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"ONNX model artifact not found at: {MODEL_PATH}")
    ort_session = ort.InferenceSession(
        str(MODEL_PATH),
        providers=["CUDAExecutionProvider", "CPUExecutionProvider"],
    )
    # Warmup pass
    dummy = np.zeros((1, 3, IMG_HEIGHT, IMG_WIDTH), dtype=np.float32)
    ort_session.run([OUTPUT_NAME], {INPUT_NAME: dummy})


@asynccontextmanager
async def lifespan(_app: FastAPI):
    load_model()
    yield


app = FastAPI(
    title="Dental AI Inference Service",
    version=METADATA["model_version"],
    lifespan=lifespan,
)


def check_image_quality(img: Image.Image) -> Dict:
    """SRS FR-QC-01 & FR-QC-03: Reject blurry, too dark, or overexposed images before inference."""
    gray = img.convert("L")
    gray_arr = np.asarray(gray, dtype=np.float32)

    mean_brightness = float(np.mean(gray_arr))
    if mean_brightness < 45.0:
        return {
            "accepted": False,
            "reason": "Image is too dark. Move to brighter lighting or turn on flash.",
        }
    if mean_brightness > 225.0:
        return {
            "accepted": False,
            "reason": "Image is overexposed. Reduce direct flash glare and retake.",
        }

    edges = gray.filter(ImageFilter.FIND_EDGES)
    sharpness_score = float(np.var(np.asarray(edges, dtype=np.float32)))
    if sharpness_score < 120.0:
        return {
            "accepted": False,
            "reason": "Image is too blurry. Hold steady and tap screen to focus on teeth.",
        }

    return {"accepted": True, "reason": None}


def preprocess_image(img: Image.Image) -> np.ndarray:
    """SRS FR-INF-03: Exact match to v3.0.0 val_transforms (Resize 224x224 -> ImageNet Normalize)."""
    rgb = img.convert("RGB")
    resized = rgb.resize((IMG_WIDTH, IMG_HEIGHT), Image.Resampling.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    arr = (arr - MEAN) / STD
    return np.transpose(arr, (2, 0, 1))[np.newaxis, ...]


def softmax(logits: np.ndarray) -> np.ndarray:
    e = np.exp(logits - np.max(logits))
    return e / np.sum(e)


def interpret_probabilities(probs: np.ndarray) -> Tuple[List[Dict], str]:
    """
    SRS FR-RES-02 & FR-RES-05:
    Apply asymmetric confidence thresholds so borderline pathology cases are never
    falsely reassured as Healthy.
    """
    top_idx = int(np.argmax(probs))
    top_label = CLASSES[top_idx]
    top_conf = float(probs[top_idx])

    if top_label == HEALTHY_LABEL:
        pathology_probs = [
            float(probs[i]) for i, label in enumerate(CLASSES) if label != HEALTHY_LABEL
        ]
        max_pathology_prob = max(pathology_probs) if pathology_probs else 0.0

        if top_conf >= HEALTHY_CONF_THRESHOLD and max_pathology_prob < HEALTHY_MAX_PATHOLOGY_PROB:
            return (
                [{"label": HEALTHY_LABEL, "confidence": round(top_conf, 4), "region": None}],
                "routine_checkup",
            )
        return [], "inconclusive_retake"

    if top_conf < CONF_THRESHOLD:
        return [], "inconclusive_retake"

    # Exclude Healthy from secondary findings when a pathology is detected
    findings = [
        {
            "label": CLASSES[i],
            "confidence": round(float(probs[i]), 4),
            "region": None,
        }
        for i in np.argsort(probs)[::-1]
        if CLASSES[i] != HEALTHY_LABEL and float(probs[i]) >= SECONDARY_THRESHOLD
    ]
    return findings, "see_dentist"


@app.get("/v1/health")
def health():
    return {"status": "ok"}


@app.get("/v1/ready")
def ready():
    if ort_session is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return {"status": "ready", "model_version": METADATA["model_version"]}


@app.get("/v1/models")
def list_models():
    return {
        "models": [
            {
                "model_version": METADATA["model_version"],
                "alias": METADATA.get("alias", "production"),
                "status": "loaded" if ort_session is not None else "not_loaded",
            }
        ]
    }


@app.get("/v1/models/{version}")
def get_model_metadata(version: str):
    if version not in (METADATA["model_version"], METADATA.get("alias", "production")):
        raise HTTPException(status_code=404, detail=f"Model version '{version}' not found")
    return METADATA


@app.post("/v1/predict")
async def predict(file: UploadFile = File(...)):
    start_time = time.perf_counter()
    request_id = str(uuid.uuid4())

    if ort_session is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    if file.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(
            status_code=415,
            detail="Unsupported image type. Use JPEG, PNG, or WebP.",
        )

    raw_bytes = await file.read()
    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds 5 MB limit.")

    try:
        img = Image.open(io.BytesIO(raw_bytes))
        img.load()
    except Exception:
        raise HTTPException(status_code=400, detail="Malformed or unreadable image file.")

    # 1. Run Quality Gate before inference (SRS FR-QC-03)
    quality = check_image_quality(img)
    if not quality["accepted"]:
        return JSONResponse(
            status_code=422,
            content={
                "request_id": request_id,
                "api_version": "v1",
                "model_version": METADATA["model_version"],
                "quality": quality,
                "findings": [],
                "recommendation": "retake_photo",
                "latency_ms": round((time.perf_counter() - start_time) * 1000, 2),
            },
        )

    # 2. Preprocess & Run ONNX Inference
    tensor = preprocess_image(img)
    logits = ort_session.run([OUTPUT_NAME], {INPUT_NAME: tensor})[0][0]
    probs = softmax(logits)

    # 3. Asymmetric Confidence Threshold Guardrail (SRS FR-RES-02 & FR-RES-05)
    findings, recommendation = interpret_probabilities(probs)

    latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
    return {
        "request_id": request_id,
        "api_version": "v1",
        "model_version": METADATA["model_version"],
        "quality": quality,
        "findings": findings,
        "recommendation": recommendation,
        "disclaimer": "Screening support only, not a clinical diagnosis.",
        "latency_ms": latency_ms,
    }
