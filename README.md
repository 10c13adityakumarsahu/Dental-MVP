# Dental AI Screening & Clinical Triage Application

A production-grade, high-performance Dental AI inference service and web application powered by **ONNX Runtime**, **FastAPI**, and modern client-side camera capture.

Designed for sub-10ms clinical triage of oral conditions using a lightweight, optimized vision model.

---

## 🚀 Key Features

* **Sub-5ms Inference**: Runs on CPU via ONNX Runtime vectorization (AVX2/AVX-512) — **zero expensive GPU required**.
* **Dual Camera & Upload Viewfinder**:
  * Live camera stream (`getUserMedia`) with an anatomical dental arch alignment guide.
  * Switch between front and rear lenses (environmental camera for oral close-ups).
  * High-resolution drag & drop fallback for pre-captured dental images.
* **Pre-Inference Quality Gate**:
  * Rejects underexposed (< 45 brightness) or overexposed (> 225 brightness) images.
  * Rejects blurry or motion-degraded photos using edge-variance filtering.
* **Clinical Guidance Engine**:
  * Evaluates 5 conditions: **Caries**, **Gingivitis**, **Oral Ulcers**, **Tooth Discoloration**, and **Hypodontia**.
  * Outputs urgency classification (High, Moderate, Low), condition description, and recommended next steps.
* **Production Defenses**:
  * 5 MB payload ceiling to prevent memory starvation.
  * Optional `X-API-Key` authentication via environment variable `DENTAL_API_KEY`.
  * Complete CORS headers for cross-origin or native app consumption.
  * Built-in `/v1/health` and `/v1/ready` probes for container orchestration.
  * Ready-to-deploy multi-stage `Dockerfile` and `docker-compose.yml`.

---

## 📁 Repository Structure

```
dental_inference_service/
├── run.py                          # 1-command local launcher (auto-opens browser)
├── docker-compose.yml              # Production container orchestration
├── dental_inference_service/
│   ├── dental_model_v2.0.0.onnx    # Locked, versioned ONNX model weights (44.7 MB)
│   ├── model_metadata.json         # Input specs, thresholds, and validation metrics
│   ├── inference_service.py        # Core FastAPI service & ONNX execution engine
│   ├── requirements.txt            # Python dependencies
│   ├── Dockerfile                  # Lightweight multi-stage Docker image
│   ├── .env.example                # Environment variable configuration template
│   ├── test_parity.py              # Reference parity verification suite
│   ├── test_client.py              # End-to-end service test suite
│   └── static/
│       └── index.html              # Responsive Web Application (Camera + UI Dashboard)
```

---

## ⚡ Quickstart: Running Locally

### Option A: Using Python (Instant)

1. Make sure Python 3.10+ is installed.
2. Install the required dependencies:
   ```bash
   pip install -r dental_inference_service/requirements.txt
   ```
3. Run the application:
   ```bash
   python run.py
   ```
4. Open your browser at:
   - **Web App**: [http://localhost:8000](http://localhost:8000)
   - **Interactive API Docs (Swagger UI)**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Option B: Using Docker & Docker Compose (Production Ready)

Run the containerized service with resource limits (2 vCPU, 2 GB RAM):

```bash
docker compose up --build -d
```

View live logs:
```bash
docker compose logs -f
```

To stop the service:
```bash
docker compose down
```

---

## 📡 API Reference

### 1. Health Probe
```http
GET /v1/health
```
**Response (200 OK):**
```json
{
  "status": "ok",
  "service": "dental-inference",
  "timestamp": 1732951800.0
}
```

### 2. Readiness Probe
```http
GET /v1/ready
```
**Response (200 OK):**
```json
{
  "status": "ready",
  "model_version": "2.0.0",
  "labels": ["Caries", "Gingivitis", "Ulcers", "Tooth Discoloration", "Hypodontia"],
  "opset": 17,
  "auth_enabled": false
}
```

### 3. Predict Oral Conditions
```http
POST /v1/predict
Content-Type: multipart/form-data
Header: X-API-Key: <your-key>  (optional)

file: <binary image: JPEG, PNG, or WebP, max 5MB>
```

**Successful Response (200 OK):**
```json
{
  "request_id": "7f8b9a1c-3d2e-4f5a-8b9c-0d1e2f3a4b5c",
  "api_version": "v1",
  "model_version": "2.0.0",
  "quality": {
    "accepted": true,
    "reason": null,
    "metrics": {
      "brightness": 128.4,
      "sharpness": 210.8
    }
  },
  "primary_finding": {
    "label": "Caries",
    "confidence": 0.8842,
    "percentage": 88.4
  },
  "findings": [
    { "label": "Caries", "confidence": 0.8842, "percentage": 88.4 },
    { "label": "Tooth Discoloration", "confidence": 0.2215, "percentage": 22.2 }
  ],
  "all_probabilities": {
    "Caries": 0.8842,
    "Gingivitis": 0.0410,
    "Ulcers": 0.0120,
    "Tooth Discoloration": 0.2215,
    "Hypodontia": 0.0031
  },
  "clinical_guidance": {
    "title": "Dental Caries (Tooth Decay / Cavity)",
    "urgency": "High",
    "description": "Localized destruction of dental hard tissues by acidic by-products...",
    "next_steps": "Schedule an in-person dental consultation for clinical examination..."
  },
  "recommendation": "see_dentist",
  "disclaimer": "Screening support only, not a clinical diagnosis. Always consult a licensed dentist.",
  "latency_ms": 18.25,
  "pure_inference_ms": 4.12
}
```

**Quality Rejection Response (422 Unprocessable Content):**
```json
{
  "request_id": "8a9b0c1d-...",
  "quality": {
    "accepted": false,
    "reason": "Image is blurry or out of focus. Hold steady and tap screen to focus directly on teeth.",
    "metrics": { "brightness": 115.0, "sharpness": 84.2 }
  },
  "findings": [],
  "recommendation": "retake_photo",
  "latency_ms": 7.4
}
```

---

## 🔒 Security & Production Guidelines

1. **HTTPS Enforcement**: Web camera access (`navigator.mediaDevices.getUserMedia`) is strictly forbidden by modern browsers over unencrypted HTTP. When deploying to production (e.g. AWS, GCP, DigitalOcean), place a reverse proxy (Nginx or Cloudflare) with an SSL certificate in front.
2. **API Keys**: Set the `DENTAL_API_KEY` environment variable in production. External API calls will be required to pass the matching `X-API-Key` header.
3. **Data Privacy**: Images are processed directly in RAM and never written to disk by default, adhering to zero-retention health privacy guidelines.
