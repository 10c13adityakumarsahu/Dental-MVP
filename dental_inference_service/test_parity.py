import json
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image

from inference_service import (
    BASE_DIR,
    CLASSES,
    IMG_HEIGHT,
    IMG_WIDTH,
    INPUT_NAME,
    MODEL_PATH,
    OUTPUT_NAME,
    interpret_probabilities,
    preprocess_image,
    softmax,
)


def test_onnx_contract_and_smoke():
    """Verify ONNX artifact loads cleanly, matches 224x224 -> 6-class contract, and is deterministic."""
    assert MODEL_PATH.exists(), f"Missing ONNX model file: {MODEL_PATH}"
    session = ort.InferenceSession(str(MODEL_PATH), providers=["CPUExecutionProvider"])

    in_meta = session.get_inputs()[0]
    out_meta = session.get_outputs()[0]
    assert in_meta.name == INPUT_NAME, f"Input name mismatch: {in_meta.name} != {INPUT_NAME}"
    assert out_meta.name == OUTPUT_NAME, f"Output name mismatch: {out_meta.name} != {OUTPUT_NAME}"
    assert list(in_meta.shape[1:]) == [3, IMG_HEIGHT, IMG_WIDTH], (
        f"Unexpected ONNX input shape: {in_meta.shape}"
    )
    assert out_meta.shape[-1] == len(CLASSES), (
        f"Expected {len(CLASSES)} output classes, got {out_meta.shape[-1]}"
    )

    # Deterministic synthetic RGB image smoke test
    rng = np.random.default_rng(42)
    synthetic = Image.fromarray(rng.integers(0, 255, size=(300, 400, 3), dtype=np.uint8))
    tensor = preprocess_image(synthetic)
    assert tensor.shape == (1, 3, IMG_HEIGHT, IMG_WIDTH), f"Bad tensor shape: {tensor.shape}"
    assert tensor.dtype == np.float32, f"Bad tensor dtype: {tensor.dtype}"

    logits_1 = session.run([OUTPUT_NAME], {INPUT_NAME: tensor})[0][0]
    logits_2 = session.run([OUTPUT_NAME], {INPUT_NAME: tensor})[0][0]
    assert np.allclose(logits_1, logits_2, atol=1e-6), "Non-deterministic ONNX inference!"

    probs = softmax(logits_1)
    assert probs.shape == (len(CLASSES),), f"Unexpected probs shape: {probs.shape}"
    assert abs(float(np.sum(probs)) - 1.0) < 1e-5, f"Softmax sum != 1.0: {np.sum(probs)}"
    print(f"[PASS] ONNX contract & determinism verified ({MODEL_PATH.name}, {IMG_WIDTH}x{IMG_HEIGHT}, {len(CLASSES)} classes).")


def test_asymmetric_healthy_thresholds():
    """Verify v3.0.0 clinical decision guardrails for Healthy vs pathology findings."""
    # 1. Clear Healthy (>= 0.78 and all pathologies < 0.20) -> routine_checkup
    probs_healthy = np.array([0.05, 0.04, 0.01, 0.02, 0.02, 0.86], dtype=np.float32)
    findings, rec = interpret_probabilities(probs_healthy)
    assert rec == "routine_checkup" and findings[0]["label"] == "Healthy"

    # 2. Borderline Healthy with elevated Caries (0.24) -> inconclusive_retake
    probs_borderline = np.array([0.24, 0.02, 0.01, 0.01, 0.01, 0.71], dtype=np.float32)
    findings, rec = interpret_probabilities(probs_borderline)
    assert rec == "inconclusive_retake" and findings == []

    # 3. Clear Caries (>= 0.65) -> see_dentist (Healthy excluded from secondary findings)
    probs_caries = np.array([0.72, 0.02, 0.01, 0.01, 0.01, 0.23], dtype=np.float32)
    findings, rec = interpret_probabilities(probs_caries)
    assert rec == "see_dentist"
    assert [f["label"] for f in findings] == ["Caries"]

    # 4. Low-confidence pathology (< 0.65) -> inconclusive_retake
    probs_low = np.array([0.48, 0.32, 0.05, 0.05, 0.05, 0.05], dtype=np.float32)
    findings, rec = interpret_probabilities(probs_low)
    assert rec == "inconclusive_retake" and findings == []
    print("[PASS] Asymmetric Healthy & pathology recommendation thresholds verified.")


def test_onnx_reference_parity():
    """SRS ML-10: Run exact probability parity check if reference_parity_outputs.json is present."""
    parity_file = BASE_DIR / "reference_parity_outputs.json"
    if not parity_file.exists():
        print("[SKIP] reference_parity_outputs.json not found — skipping reference image parity check.")
        return

    with open(parity_file, "r", encoding="utf-8") as f:
        references = json.load(f)

    session = ort.InferenceSession(str(MODEL_PATH), providers=["CPUExecutionProvider"])
    checked = 0

    for ref in references:
        img_path = BASE_DIR / ref["file"]
        if not img_path.exists():
            continue
        img = Image.open(img_path)
        tensor = preprocess_image(img)
        logits = session.run([OUTPUT_NAME], {INPUT_NAME: tensor})[0][0]
        probs = softmax(logits)

        pred_label = CLASSES[int(np.argmax(probs))]
        assert pred_label == ref["predicted_label"], (
            f"Label mismatch on {ref['file']}: got {pred_label}, expected {ref['predicted_label']}"
        )

        for i, cls_name in enumerate(CLASSES):
            expected_p = ref["probabilities"][cls_name]
            assert abs(float(probs[i]) - expected_p) < 1e-4, (
                f"Probability drift on {ref['file']} ({cls_name}): got {probs[i]}, expected {expected_p}"
            )
        checked += 1

    print(f"[PASS] Reference image parity verified on {checked} images.")


if __name__ == "__main__":
    test_onnx_contract_and_smoke()
    test_asymmetric_healthy_thresholds()
    test_onnx_reference_parity()
    print("All v3.0.0 verification checks passed!")
