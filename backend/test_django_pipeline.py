"""
Django REST + ONNX Inference Engine - Full Integration Test Suite
"""
import os
import sys
import io
import time
import django

# Setup Django environment
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "dental_backend.settings")
django.setup()

from rest_framework.test import APIClient
from PIL import Image, ImageDraw
from screening.models import ScreeningRecord

def create_synthetic_image(dark=False, blurry=False):
    if dark:
        return Image.new("RGB", (224, 224), color=(15, 15, 15))

    img = Image.new("RGB", (224, 224), color=(140, 100, 100))
    draw = ImageDraw.Draw(img)
    draw.rectangle([44, 78, 180, 148], fill=(240, 240, 240))
    for x in range(60, 168, 25):
        draw.line([x, 78, x, 148], fill=(80, 50, 50), width=2)

    if blurry:
        return Image.new("RGB", (224, 224), color=(120, 120, 120))

    return img

def run_suite():
    print("=" * 60)
    print("🦷 Running Production Django + ONNX Test Suite")
    print("=" * 60)

    client = APIClient()

    # 1. Health Probe
    t0 = time.perf_counter()
    res_h = client.get("/api/v1/health")
    assert res_h.status_code == 200, f"Health check failed: {res_h.status_code}"
    assert res_h.data["api_version"] == "v1", f"Expected api_version v1, got {res_h.data}"
    print(f"✓ GET /api/v1/health passed ({(time.perf_counter()-t0)*1000:.1f}ms): {res_h.data}")

    # 2. Readiness Probe
    t1 = time.perf_counter()
    res_r = client.get("/api/v1/ready")
    assert res_r.status_code == 200, f"Ready check failed: {res_r.status_code}"
    assert res_r.data["api_version"] == "v1", f"Expected api_version v1, got {res_r.data}"
    assert res_r.data["model_version"] == "3.0.0", f"Expected v3.0.0, got {res_r.data['model_version']}"
    assert len(res_r.data["labels"]) == 6 and "Healthy" in res_r.data["labels"], (
        f"Expected 6 classes with Healthy, got {res_r.data['labels']}"
    )
    print(f"✓ GET /api/v1/ready passed ({(time.perf_counter()-t1)*1000:.1f}ms): Model v{res_r.data['model_version']}")

    # 2b. Models List & Metadata Endpoints
    res_models = client.get("/api/v1/models")
    assert res_models.status_code == 200, f"Models list failed: {res_models.status_code}"
    assert res_models.data["api_version"] == "v1"
    assert res_models.data["models"][0]["model_version"] == "3.0.0"
    assert res_models.data["models"][0]["status"] == "loaded"

    res_meta = client.get("/api/v1/models/3.0.0")
    assert res_meta.status_code == 200, f"Model metadata failed: {res_meta.status_code}"
    assert res_meta.data["model_version"] == "3.0.0"
    assert res_meta.data["input_spec"]["shape"] == [1, 3, 224, 224]

    res_prod = client.get("/api/v1/models/production")
    assert res_prod.status_code == 200

    res_missing = client.get("/api/v1/models/9.9.9")
    assert res_missing.status_code == 404, f"Expected 404 for unknown version, got {res_missing.status_code}"
    print("✓ GET /api/v1/models and /api/v1/models/<version> passed")

    # 3. Quality Gate Rejection (Dark photo)
    dark_img = create_synthetic_image(dark=True)
    buf_d = io.BytesIO()
    dark_img.save(buf_d, format="JPEG")
    buf_d.seek(0)
    buf_d.name = "dark_oral.jpg"

    res_d = client.post("/api/v1/predict/", {"file": buf_d}, format="multipart")
    assert res_d.status_code == 422, f"Expected 422, got {res_d.status_code}"
    print(f"✓ Quality Gate correctly rejected dark photo (422): '{res_d.data['quality']['reason']}'")

    # 4. Successful Prediction & Clinical Triage
    valid_img = create_synthetic_image()
    buf_v = io.BytesIO()
    valid_img.save(buf_v, format="JPEG")
    buf_v.seek(0)
    buf_v.name = "valid_oral.jpg"

    t2 = time.perf_counter()
    res_p = client.post("/api/v1/predict/", {"file": buf_v}, format="multipart")
    total_ms = (time.perf_counter() - t2) * 1000
    assert res_p.status_code == 200, f"Predict failed: {res_p.status_code}"
    assert res_p.data["api_version"] == "v1", f"Expected api_version v1, got {res_p.data.get('api_version')}"
    assert res_p.data["model_version"] == "3.0.0", f"Expected v3.0.0, got {res_p.data['model_version']}"
    assert res_p.data["recommendation"] in ("see_dentist", "inconclusive_retake", "routine_checkup"), (
        f"Unexpected recommendation: {res_p.data['recommendation']}"
    )

    print(f"✓ Prediction succeeded in {total_ms:.1f}ms (Server reported latency: {res_p.data['latency_ms']}ms, pure ONNX: {res_p.data['pure_inference_ms']}ms)")
    print(f"  Recommendation: {res_p.data['recommendation']}")
    print(f"  Primary condition: {res_p.data.get('primary_finding')}")
    print(f"  Probabilities: {res_p.data.get('all_probabilities')}")
    print(f"  Clinical guidance: {res_p.data['clinical_guidance'].get('title')}")

    # 5. Database Audit Trail
    res_hist = client.get("/api/v1/history/")
    assert res_hist.status_code == 200, f"History failed: {res_hist.status_code}"
    count = len(res_hist.data)
    latest = res_hist.data[0]
    assert latest["model_version"] == "3.0.0", f"Expected saved model_version 3.0.0, got {latest.get('model_version')}"
    assert latest["recommendation"] in ("see_dentist", "inconclusive_retake", "routine_checkup")
    print(f"✓ Database audit history verified: {count} persistent screening records in Django ORM (model_version={latest['model_version']})")

    print("=" * 60)
    print("🎉 ALL PRODUCTION INTEGRATION TESTS PASSED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    run_suite()
