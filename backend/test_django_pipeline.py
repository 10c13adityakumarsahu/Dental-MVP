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
        return Image.new("RGB", (128, 128), color=(15, 15, 15))

    img = Image.new("RGB", (128, 128), color=(140, 100, 100))
    draw = ImageDraw.Draw(img)
    draw.rectangle([25, 45, 103, 85], fill=(240, 240, 240))
    for x in range(35, 95, 15):
        draw.line([x, 45, x, 85], fill=(80, 50, 50), width=2)

    if blurry:
        return Image.new("RGB", (128, 128), color=(120, 120, 120))

    return img

def run_suite():
    print("=" * 60)
    print("🦷 Running Production Django + ONNX Test Suite")
    print("=" * 60)

    client = APIClient()

    # 1. Health Probe
    t0 = time.perf_counter()
    res_h = client.get("/api/v1/health/")
    assert res_h.status_code == 200, f"Health check failed: {res_h.status_code}"
    print(f"✓ GET /api/v1/health/ passed ({(time.perf_counter()-t0)*1000:.1f}ms): {res_h.data}")

    # 2. Readiness Probe
    t1 = time.perf_counter()
    res_r = client.get("/api/v1/ready/")
    assert res_r.status_code == 200, f"Ready check failed: {res_r.status_code}"
    print(f"✓ GET /api/v1/ready/ passed ({(time.perf_counter()-t1)*1000:.1f}ms): Model v{res_r.data['model_version']}")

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

    print(f"✓ Prediction succeeded in {total_ms:.1f}ms (Server reported latency: {res_p.data['latency_ms']}ms, pure ONNX: {res_p.data['pure_inference_ms']}ms)")
    print(f"  Primary condition: {res_p.data.get('primary_finding')}")
    print(f"  Probabilities: {res_p.data.get('all_probabilities')}")
    print(f"  Clinical guidance: {res_p.data['clinical_guidance'].get('title')}")

    # 5. Database Audit Trail
    res_hist = client.get("/api/v1/history/")
    assert res_hist.status_code == 200, f"History failed: {res_hist.status_code}"
    count = len(res_hist.data)
    print(f"✓ Database audit history verified: {count} persistent screening records in Django ORM")

    print("=" * 60)
    print("🎉 ALL PRODUCTION INTEGRATION TESTS PASSED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    run_suite()
