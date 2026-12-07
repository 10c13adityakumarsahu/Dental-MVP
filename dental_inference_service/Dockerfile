# Multi-stage lightweight CPU inference image
FROM python:3.10-slim

# Prevent Python from writing .pyc files and buffer stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Install minimal OS dependencies for ONNX Runtime (libgomp for OpenMP vectorization)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy model, metadata, application code and web assets
COPY model_metadata.json .
COPY dental_model_v3.0.0.onnx .
COPY inference_service.py .
COPY static/ ./static/

# Non-root security user
RUN useradd -m appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

# Built-in Docker Healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/v1/health || exit 1

# Production server execution (2 workers for 2 vCPU efficiency)
CMD ["uvicorn", "inference_service:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
