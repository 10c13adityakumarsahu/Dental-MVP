import time
import uuid
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from .services.inference_engine import DentalInferenceEngine
from .models import ScreeningRecord
from .serializers import ScreeningRecordSerializer

class HealthCheckView(APIView):
    def get(self, request):
        return Response({
            "status": "ok",
            "api_version": "v1",
            "service": "dental-screening-django",
            "timestamp": time.time()
        })

class ReadinessView(APIView):
    def get(self, request):
        try:
            engine = DentalInferenceEngine.get_instance()
            return Response({
                "status": "ready",
                "api_version": "v1",
                "model_version": engine.model_version,
                "labels": engine.classes,
                "framework": "ONNX Runtime (CPU)",
                "database": "Django ORM"
            })
        except Exception as e:
            return Response(
                {"status": "error", "detail": str(e)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

class ModelListView(APIView):
    def get(self, request):
        try:
            engine = DentalInferenceEngine.get_instance()
            return Response({
                "api_version": "v1",
                "models": [
                    {
                        "model_version": engine.model_version,
                        "alias": engine.metadata.get("alias", "production"),
                        "status": "loaded",
                    }
                ]
            })
        except Exception as e:
            return Response(
                {"models": [{"status": "not_loaded", "detail": str(e)}]},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

class ModelMetadataView(APIView):
    def get(self, request, version):
        try:
            engine = DentalInferenceEngine.get_instance()
            alias = engine.metadata.get("alias", "production")
            if version not in (engine.model_version, alias):
                return Response(
                    {"detail": f"Model version '{version}' not found"},
                    status=status.HTTP_404_NOT_FOUND
                )
            return Response(engine.metadata)
        except Exception as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

class PredictView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if 'file' not in request.FILES:
            return Response(
                {"detail": "No image file provided. Use key 'file'."},
                status=status.HTTP_400_BAD_REQUEST
            )

        uploaded_file = request.FILES['file']

        if uploaded_file.size > 5 * 1024 * 1024:
            return Response(
                {"detail": "Image file exceeds maximum 5 MB limit."},
                status=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE
            )

        if uploaded_file.content_type not in ('image/jpeg', 'image/png', 'image/webp'):
            return Response(
                {"detail": "Unsupported file format. Please upload JPEG, PNG, or WebP."},
                status=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE
            )

        # Extract patient metadata from form
        patient_name = request.POST.get('patient_name', '').strip()
        patient_id = request.POST.get('patient_id', '').strip()
        patient_age_raw = request.POST.get('patient_age', '')
        patient_age = int(patient_age_raw) if patient_age_raw and patient_age_raw.isdigit() else None
        patient_gender = request.POST.get('patient_gender', '').strip()
        chief_complaint = request.POST.get('chief_complaint', '').strip()

        request_id = str(uuid.uuid4())
        raw_bytes = uploaded_file.read()

        engine = DentalInferenceEngine.get_instance()
        result = engine.run_inference(raw_bytes, request_id)

        status_code = result.pop("status_code", 200)

        # Persist audit record in database
        try:
            primary = result.get("primary_finding") or {}
            quality = result.get("quality", {})
            metrics = quality.get("metrics", {})

            ScreeningRecord.objects.create(
                request_id=request_id,
                patient_name=patient_name,
                patient_id=patient_id,
                patient_age=patient_age,
                patient_gender=patient_gender,
                chief_complaint=chief_complaint,
                accepted=quality.get("accepted", False),
                rejection_reason=quality.get("reason"),
                model_version=result.get("model_version", ""),
                recommendation=result.get("recommendation", ""),
                top_condition=primary.get("label"),
                confidence=primary.get("confidence"),
                urgency=result.get("clinical_guidance", {}).get("urgency"),
                findings_json=result.get("findings", []),
                all_probabilities=result.get("all_probabilities", {}),
                brightness=metrics.get("brightness"),
                sharpness=metrics.get("sharpness"),
                latency_ms=result.get("latency_ms"),
                pure_inference_ms=result.get("pure_inference_ms")
            )
        except Exception:
            pass

        return Response(result, status=status_code)

class ScanHistoryView(APIView):
    def get(self, request):
        records = ScreeningRecord.objects.all()[:30]
        serializer = ScreeningRecordSerializer(records, many=True)
        return Response(serializer.data)
