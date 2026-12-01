from django.urls import path
from .views import HealthCheckView, ReadinessView, PredictView, ScanHistoryView

urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='health'),
    path('ready/', ReadinessView.as_view(), name='ready'),
    path('predict/', PredictView.as_view(), name='predict'),
    path('history/', ScanHistoryView.as_view(), name='history'),
]
