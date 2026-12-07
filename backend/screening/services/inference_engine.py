import io
import json
import logging
import os
import time
import uuid
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter
from django.conf import settings

logger = logging.getLogger("screening.inference")

CLINICAL_GUIDANCE = {
    "Caries": {
        "title": "Dental Caries (Tooth Decay / Cavity)",
        "urgency": "High",
        "description": "Localized demineralization of enamel and dentin caused by acidogenic biofilm bacteria metabolizing dietary sugars.",
        "common_signs": "Dark pits, enamel breakdown, sensitivity to temperature or sugar, sharp intermittent discomfort.",
        "next_steps": "Schedule an in-person dental consultation for visual-tactile examination and bitewing radiographs to prevent pulpitis."
    },
    "Gingivitis": {
        "title": "Gingivitis (Periodontal Inflammation)",
        "urgency": "Moderate",
        "description": "Reversible microbial-induced inflammation confined to the gingival soft tissue margin without loss of attachment.",
        "common_signs": "Erythematous (red), edematous (swollen) gingiva; bleeding on brushing or probing; halitosis.",
        "next_steps": "Undergo professional dental prophylaxis (ultrasonic scaling). Implement twice-daily soft brushing and interdental flossing."
    },
    "Ulcers": {
        "title": "Oral Ulcers (Aphthous Stomatitis / Canker Sores)",
        "urgency": "Moderate",
        "description": "Superficial painful mucosal ulcerations often provoked by minor physical trauma, stress, spicy foods, or nutritional deficiencies.",
        "common_signs": "Crateriform ulcer with necrotic fibrinous base surrounded by an erythematous halo; intense stinging pain.",
        "next_steps": "Apply topical protective or anesthetic oral gels. Avoid acidic/spicy foods. Consult dentist if lesion persists beyond 10-14 days."
    },
    "Tooth Discoloration": {
        "title": "Tooth Discoloration (Extrinsic / Intrinsic)",
        "urgency": "Low",
        "description": "Chromogenic staining across enamel surfaces from tannins, chromogens, tobacco, or intrinsic enamel hypo-mineralization.",
        "common_signs": "Yellow, brown, grayish, or mottled streaks across visible tooth surfaces.",
        "next_steps": "Consult with a dental professional for diagnosis. Professional prophylaxis removes extrinsic stains; cosmetic whitening treats deeper discoloration."
    },
    "Hypodontia": {
        "title": "Hypodontia (Congenitally Missing Teeth)",
        "urgency": "Low to Moderate",
        "description": "Developmental agenesis of one or more teeth, leading to diastemas (gaps) and occlusal shifts.",
        "common_signs": "Unaccounted gaps in the dental arch, over-retention of primary teeth past chronological exfoliation.",
        "next_steps": "Orthodontic and prosthodontic evaluation with panoramic OPG radiography to assess arch symmetry and future restorative options."
    },
    "Healthy": {
        "title": "Healthy Oral Screening",
        "urgency": "Healthy",
        "description": "No obvious signs of the 5 screened conditions detected. Continue routine brushing and regular dental checkups.",
        "common_signs": "Intact enamel surfaces and healthy gingival margins without visible lesions or inflammation.",
        "next_steps": "Continue twice-daily brushing, flossing, and routine dental checkups."
    }
}

HEALTHY_LABEL = "Healthy"

class DentalInferenceEngine:
    _instance = None
    _session = None
    _metadata = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def __init__(self):
        metadata_path = str(settings.METADATA_PATH)
        model_path = str(settings.MODEL_PATH)

        logger.info("Initializing Dental Inference Engine with model: %s", model_path)
        with open(metadata_path, "r") as f:
            self._metadata = json.load(f)

        self.classes = self._metadata["labels"]
        input_shape = self._metadata["input_spec"]["shape"]
        self.img_height, self.img_width = int(input_shape[2]), int(input_shape[3])
        self.input_name = self._metadata["input_spec"].get("name", "input")
        self.output_name = self._metadata["output_spec"].get("name", "logits")
        self.mean = np.array(self._metadata["input_spec"]["normalization"]["mean"], dtype=np.float32)
        self.std = np.array(self._metadata["input_spec"]["normalization"]["std"], dtype=np.float32)
        thresholds = self._metadata["thresholds"]
        self.conf_threshold = float(thresholds["inconclusive_min_confidence"])
        self.healthy_conf_threshold = float(thresholds.get("healthy_min_confidence", 0.78))
        self.healthy_max_pathology_prob = float(thresholds.get("healthy_max_pathology_prob", 0.20))
        self.secondary_threshold = float(thresholds["secondary_finding_min_confidence"])

        # Initialize ONNX Runtime with CPU vectorization for sub-5ms latency
        self._session = ort.InferenceSession(model_path, providers=["CPUExecutionProvider"])

        # Warmup pass
        dummy = np.zeros((1, 3, self.img_height, self.img_width), dtype=np.float32)
        self._session.run([self.output_name], {self.input_name: dummy})
        logger.info("ONNX Runtime session initialized & warmed up successfully.")

    @property
    def model_version(self):
        return self._metadata["model_version"]

    @property
    def metadata(self):
        return self._metadata

    def check_image_quality(self, img: Image.Image) -> dict:
        """Evaluates exposure, brightness, and edge sharpness variance."""
        gray = img.convert("L")
        gray_arr = np.asarray(gray, dtype=np.float32)

        mean_brightness = float(np.mean(gray_arr))
        if mean_brightness < 45.0:
            return {
                "accepted": False,
                "reason": "Image is too dark. Increase ambient lighting or use your device light.",
                "metrics": {"brightness": round(mean_brightness, 1), "sharpness": 0.0}
            }
        if mean_brightness > 225.0:
            return {
                "accepted": False,
                "reason": "Image has heavy direct glare/overexposure. Reposition to avoid reflection.",
                "metrics": {"brightness": round(mean_brightness, 1), "sharpness": 0.0}
            }

        edges = gray.filter(ImageFilter.FIND_EDGES)
        sharpness_score = float(np.var(np.asarray(edges, dtype=np.float32)))
        if sharpness_score < 120.0:
            return {
                "accepted": False,
                "reason": "Image is blurry or unfocused. Hold device steady and tap teeth to focus.",
                "metrics": {"brightness": round(mean_brightness, 1), "sharpness": round(sharpness_score, 1)}
            }

        return {
            "accepted": True,
            "reason": None,
            "metrics": {"brightness": round(mean_brightness, 1), "sharpness": round(sharpness_score, 1)}
        }

    def preprocess_image(self, img: Image.Image) -> np.ndarray:
        """Preprocesses image to exact (1, 3, H, W) normalized tensor."""
        rgb = img.convert("RGB")
        resized = rgb.resize((self.img_width, self.img_height), Image.Resampling.BILINEAR)
        arr = np.asarray(resized, dtype=np.float32) / 255.0
        arr = (arr - self.mean) / self.std
        return np.transpose(arr, (2, 0, 1))[np.newaxis, ...]

    def softmax(self, logits: np.ndarray) -> np.ndarray:
        e = np.exp(logits - np.max(logits))
        return e / np.sum(e)

    def run_inference(self, raw_bytes: bytes, request_id: str) -> dict:
        """Executes full clinical triage pipeline from raw bytes."""
        t_start = time.perf_counter()

        try:
            img = Image.open(io.BytesIO(raw_bytes))
        except Exception as e:
            logger.warning("[%s] Malformed image upload: %s", request_id, e)
            return {
                "error": "Malformed or unreadable image file.",
                "status_code": 400
            }

        # 1. Quality Gate Check
        quality = self.check_image_quality(img)
        if not quality["accepted"]:
            latency_ms = round((time.perf_counter() - t_start) * 1000, 2)
            return {
                "request_id": request_id,
                "api_version": "v1",
                "model_version": self.model_version,
                "quality": quality,
                "findings": [],
                "primary_finding": None,
                "recommendation": "retake_photo",
                "latency_ms": latency_ms,
                "status_code": 422
            }

        # 2. Preprocess & Execute ONNX
        tensor = self.preprocess_image(img)
        t_inf_start = time.perf_counter()
        logits = self._session.run([self.output_name], {self.input_name: tensor})[0][0]
        pure_inf_ms = round((time.perf_counter() - t_inf_start) * 1000, 2)
        probs = self.softmax(logits)

        top_idx = int(np.argmax(probs))
        top_conf = float(probs[top_idx])
        top_label = self.classes[top_idx]

        all_probs = {self.classes[i]: round(float(probs[i]), 4) for i in range(len(self.classes))}

        # 3. Asymmetric Healthy & Clinical Confidence Floor Check
        if top_label == HEALTHY_LABEL:
            pathology_probs = [
                float(probs[i]) for i, label in enumerate(self.classes) if label != HEALTHY_LABEL
            ]
            max_pathology_prob = max(pathology_probs) if pathology_probs else 0.0
            if top_conf >= self.healthy_conf_threshold and max_pathology_prob < self.healthy_max_pathology_prob:
                primary_finding = {
                    "label": HEALTHY_LABEL,
                    "confidence": round(top_conf, 4),
                    "percentage": round(top_conf * 100, 1),
                }
                findings = [
                    {
                        "label": HEALTHY_LABEL,
                        "confidence": round(top_conf, 4),
                        "percentage": round(top_conf * 100, 1),
                        "region": None,
                    }
                ]
                recommendation = "routine_checkup"
                guidance = CLINICAL_GUIDANCE.get(HEALTHY_LABEL, {})
            else:
                findings = []
                primary_finding = None
                recommendation = "inconclusive_retake"
                guidance = {
                    "title": "Inconclusive Scan",
                    "urgency": "Low",
                    "description": f"Healthy confidence ({round(top_conf * 100, 1)}%) or pathology signal did not meet safe reassurance thresholds.",
                    "next_steps": "Retake photo with teeth centered in the viewfinder and even illumination.",
                }
        elif top_conf < self.conf_threshold:
            findings = []
            primary_finding = None
            recommendation = "inconclusive_retake"
            guidance = {
                "title": "Inconclusive Scan",
                "urgency": "Low",
                "description": f"Maximum detected confidence ({round(top_conf * 100, 1)}%) was below clinical threshold ({int(self.conf_threshold * 100)}%).",
                "next_steps": "Retake photo with teeth centered in the viewfinder and even illumination."
            }
        else:
            primary_finding = {
                "label": top_label,
                "confidence": round(top_conf, 4),
                "percentage": round(top_conf * 100, 1)
            }
            findings = [
                {
                    "label": self.classes[i],
                    "confidence": round(float(probs[i]), 4),
                    "percentage": round(float(probs[i]) * 100, 1),
                    "region": None,
                }
                for i in np.argsort(probs)[::-1]
                if self.classes[i] != HEALTHY_LABEL and float(probs[i]) >= self.secondary_threshold
            ]
            recommendation = "see_dentist"
            guidance = CLINICAL_GUIDANCE.get(top_label, {})

        total_latency_ms = round((time.perf_counter() - t_start) * 1000, 2)

        return {
            "request_id": request_id,
            "api_version": "v1",
            "model_version": self.model_version,
            "quality": quality,
            "primary_finding": primary_finding,
            "findings": findings,
            "all_probabilities": all_probs,
            "clinical_guidance": guidance,
            "recommendation": recommendation,
            "disclaimer": "Screening support only, not a clinical diagnosis. Always consult a licensed dentist.",
            "latency_ms": total_latency_ms,
            "pure_inference_ms": pure_inf_ms,
            "status_code": 200
        }
