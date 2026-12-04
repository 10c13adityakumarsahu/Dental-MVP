# Dentiva — Dental AI Screening & Clinical Triage

A full-stack dental optical screening and clinical triage platform powered by **Django REST Framework**, **ONNX Runtime**, and **React + Vite**.

---

## Key Features

- **Chairside Optical Screening**: Evaluates intraoral photographs across five conditions: **Dental Caries**, **Gingivitis**, **Oral Ulcers**, **Tooth Discoloration**, and **Hypodontia**.
- **CPU-Optimized ONNX Inference**: Runs inference on CPU via ONNX Runtime without requiring a dedicated GPU.
- **On-Demand Camera & External USB Support**:
  - Camera remains off in standby until explicitly enabled by the clinician.
  - Supports built-in and external USB/intraoral cameras (`enumerateDevices` selector).
  - Releases the camera hardware immediately upon image capture or mode switch.
  - Drag-and-drop / file upload fallback (`JPEG`, `PNG`, `WebP` up to 5 MB).
- **Pre-Inference Quality Gate**: Filters underexposed, overexposed, or blurry images before inference.
- **Patient Intake & Audit Logs**: Collapsible patient intake workflow and scan history tracking.

---

## Repository Structure

```text
dental_inference_service/
├── backend/                          # Django REST API + ONNX inference service
│   ├── dental_backend/               # Project settings, URLs, WSGI/ASGI
│   ├── screening/                    # Screening app, views, models, ONNX service
│   ├── model_store/                  # ONNX model & metadata
│   ├── manage.py
│   └── requirements.txt
├── frontend/                         # React + Vite landing page & clinical dashboard
│   ├── public/
│   │   ├── _redirects                # Cloudflare Pages SPA fallback
│   │   └── images/                   # Static landing page assets
│   ├── src/
│   │   ├── components/               # Landing, CameraViewfinder, ResultsDashboard, Sidebar, etc.
│   │   └── config.js                 # Reads VITE_API_URL for API requests
│   ├── .env.example
│   └── package.json
├── render.yaml                       # Render Blueprint for backend + ONNX service
└── .gitignore
```

---

## Local Development

### 1. Backend (Django + ONNX)

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. By default, the frontend connects to `http://localhost:8000` when `VITE_API_URL` is not set.

---

## Deployment (Free Render Web Service)

Everything — the **React frontend**, **Django REST API**, and **ONNX dental inference service** — runs together on a single free Render Web Service (`render.yaml`):

1. Push this repository to GitHub (`https://github.com/10c13adityakumarsahu/Dental-MVP.git`).
2. In Render, select **New → Blueprint** and connect the repository.
3. Render automatically runs the `render.yaml` build command:
   - Builds the React frontend (`frontend/dist/`)
   - Installs Python dependencies (`backend/requirements.txt`)
   - Runs `collectstatic` and `migrate`
4. Gunicorn starts with `--workers 1 --threads 2 --timeout 120` (sized for Render's 512 MB free tier) and serves both the React SPA at `/` (via WhiteNoise) and the inference API at `/api/v1/*`.
5. Health check path: `/api/v1/health/`.

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health/` | Service health check |
| `GET` | `/api/v1/ready/` | Model readiness and metadata |
| `POST` | `/api/v1/predict/` | Multipart image upload (`file`) + optional patient metadata |
| `GET` | `/api/v1/history/` | Recent screening audit logs |

---

## Security & Medical Notice

- Never commit `.env` files, `db.sqlite3`, or production `SECRET_KEY` values to version control (excluded via `.gitignore`).
- Dentiva is a clinical decision-support aid intended for use by licensed dental professionals. It does not provide an autonomous diagnosis; final clinical determinations remain the responsibility of the attending clinician.
