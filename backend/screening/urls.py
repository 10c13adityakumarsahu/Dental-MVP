from django.urls import path
from .views import (
    HealthCheckView,
    ReadinessView,
    ModelListView,
    ModelMetadataView,
    PredictView,
    ScanHistoryView,
)

urlpatterns = [
    path('health', HealthCheckView.as_view(), name='health_no_slash'),
    path('health/', HealthCheckView.as_view(), name='health'),
    path('ready', ReadinessView.as_view(), name='ready_no_slash'),
    path('ready/', ReadinessView.as_view(), name='ready'),
    path('models', ModelListView.as_view(), name='models_no_slash'),
    path('models/', ModelListView.as_view(), name='models'),
    path('models/<str:version>', ModelMetadataView.as_view(), name='model_detail_no_slash'),
    path('models/<str:version>/', ModelMetadataView.as_view(), name='model_detail'),
    path('predict', PredictView.as_view(), name='predict_no_slash'),
    path('predict/', PredictView.as_view(), name='predict'),
    path('history', ScanHistoryView.as_view(), name='history_no_slash'),
    path('history/', ScanHistoryView.as_view(), name='history'),
]
