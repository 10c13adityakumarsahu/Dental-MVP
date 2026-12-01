import io
import time
import numpy as np
from PIL import Image, ImageDraw
from fastapi.testclient import TestClient
from inference_service import app, load_model

def create_synthetic_dental_image(dark=False, blurry=False):
    """Creates a synthetic test image with edges and contrast resembling dental structures."""
    if dark:
        return Image.new("RGB", (256, 256), color=(20, 20, 20))

    img = Image.new("RGB", (256, 256), color=(140, 100, 100))
    draw = ImageDraw.Draw(img)

    # Draw simulated white teeth arch
    draw.rectangle([50, 80, 206, 170], fill=(240, 238, 230))
    for x in range(60, 200, 25):
        draw.line([x, 80, x, 170], fill=(90, 80, 80), width=2)
    # Draw simulated gingiva / gums
    draw.rectangle([50, 40, 206, 80], fill=(200, 70, 80))

    if blurry:
        # Uniform color with no edge variance
        img = Image.new("RGB", (256, 256), color=(120, 120, 120))

    return img

def test_full_service_suite():
    print("=== Dental AI Inference Service: End-to-End Test Suite ===")

    # Initialize model session
    load_model()
    client = TestClient(app)

    # 1. Test Health
    t0 = time.time()
    res_health = client.get("/v1/health")
    assert res_health.status_code == 200, f"Health check failed: {res_health.text}"
    print(f"✓ Health Check passed in {(time.time() - t0)*1000:.1f}ms: {res_health.json()}")

    # 2. Test Ready
    res_ready = client.get("/v1/ready")
    assert res_ready.status_code == 200, f"Ready check failed: {res_ready.text}"
    ready_data = res_ready.json()
    print(f"✓ Model Ready passed: version={ready_data['model_version']}, classes={ready_data['labels']}")

    # 3. Test Static Web App Mounting
    res_static = client.get("/")
    assert res_static.status_code == 200, f"Static index.html failed: {res_static.status_code}"
    assert "DentalAI" in res_static.text, "Index.html content mismatch"
    print("✓ Static Frontend (index.html) successfully mounted at root '/'")

    # 4. Test Quality Gate (Dark Image Rejection)
    dark_img = create_synthetic_dental_image(dark=True)
    buf = io.BytesIO()
    dark_img.save(buf, format="JPEG")
    buf.seek(0)

    res_dark = client.post(
        "/v1/predict",
        files={"file": ("dark.jpg", buf, "image/jpeg")}
    )
    assert res_dark.status_code == 422, f"Expected 422, got {res_dark.status_code}: {res_dark.text}"
    dark_data = res_dark.json()
    print(f"✓ Quality Gate correctly rejected dark image: '{dark_data['quality']['reason']}'")

    # 5. Test Quality Gate (Blurry Image Rejection)
    blur_img = create_synthetic_dental_image(blurry=True)
    buf_blur = io.BytesIO()
    blur_img.save(buf_blur, format="JPEG")
    buf_blur.seek(0)

    res_blur = client.post(
        "/v1/predict",
        files={"file": ("blur.jpg", buf_blur, "image/jpeg")}
    )
    assert res_blur.status_code == 422, f"Expected 422, got {res_blur.status_code}: {res_blur.text}"
    blur_data = res_blur.json()
    print(f"✓ Quality Gate correctly rejected blurry image: '{blur_data['quality']['reason']}'")

    # 6. Test Valid Image Prediction
    valid_img = create_synthetic_dental_image(dark=False, blurry=False)
    buf_valid = io.BytesIO()
    valid_img.save(buf_valid, format="JPEG")
    buf_valid.seek(0)

    t_inf = time.time()
    res_pred = client.post(
        "/v1/predict",
        files={"file": ("valid_teeth.jpg", buf_valid, "image/jpeg")}
    )
    total_time_ms = (time.time() - t_inf) * 1000
    assert res_pred.status_code == 200, f"Predict failed: {res_pred.text}"
    pred_data = res_pred.json()

    print(f"✓ Prediction Succeeded in {total_time_ms:.1f}ms total (Server latency: {pred_data['latency_ms']}ms, Pure ONNX: {pred_data['pure_inference_ms']}ms)!")
    print(f"  Primary Finding: {pred_data.get('primary_finding')}")
    print(f"  Probabilities: {pred_data.get('all_probabilities')}")
    print(f"  Clinical Guidance: {pred_data['clinical_guidance'].get('title')}")
    print(f"  Quality metrics: {pred_data['quality']['metrics']}")
    print("=== All 6 End-to-End Tests Passed Successfully! ===")

if __name__ == "__main__":
    test_full_service_suite()
