import json
import numpy as np
import onnxruntime as ort
from PIL import Image
from inference_service import preprocess_image, softmax, CLASSES

def test_onnx_preprocessing_parity():
    with open("reference_parity_outputs.json", "r") as f:
        references = json.load(f)

    session = ort.InferenceSession("dental_model_v2.0.0.onnx", providers=["CPUExecutionProvider"])

    for ref in references:
        img = Image.open(ref["file"])
        tensor = preprocess_image(img)
        logits = session.run(["logits"], {"input": tensor})[0][0]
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
    print("All 5 reference parity tests passed!")

if __name__ == "__main__":
    test_onnx_preprocessing_parity()
