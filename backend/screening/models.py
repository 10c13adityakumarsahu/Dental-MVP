import uuid
from django.db import models

class ScreeningRecord(models.Model):
    request_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    patient_name = models.CharField(max_length=150, blank=True, default='')
    patient_id = models.CharField(max_length=50, blank=True, default='')
    patient_age = models.IntegerField(null=True, blank=True)
    patient_gender = models.CharField(max_length=20, blank=True, default='')
    chief_complaint = models.TextField(blank=True, default='')
    accepted = models.BooleanField(default=True)
    rejection_reason = models.CharField(max_length=255, blank=True, null=True)
    model_version = models.CharField(max_length=32, blank=True, default='')
    recommendation = models.CharField(max_length=50, blank=True, default='')
    top_condition = models.CharField(max_length=100, blank=True, null=True)
    confidence = models.FloatField(null=True, blank=True)
    urgency = models.CharField(max_length=50, blank=True, null=True)
    findings_json = models.JSONField(default=list, blank=True)
    all_probabilities = models.JSONField(default=dict, blank=True)
    brightness = models.FloatField(null=True, blank=True)
    sharpness = models.FloatField(null=True, blank=True)
    latency_ms = models.FloatField(null=True, blank=True)
    pure_inference_ms = models.FloatField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Screening Record'
        verbose_name_plural = 'Screening Records'

    def __str__(self):
        name = self.patient_name or 'Unspecified'
        status = self.top_condition if self.accepted else f"Rejected ({self.rejection_reason})"
        return f"[{self.created_at.strftime('%Y-%m-%d %H:%M')}] {name} - {status}"
